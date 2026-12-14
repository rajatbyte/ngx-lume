import {
  ApplicationRef,
  ComponentRef,
  computed,
  createComponent,
  EnvironmentInjector,
  inject,
  Injectable,
  OnDestroy,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { CoachmarkComponent } from '../component/coachmark.component';
import {
  COACHMARK_CONFIG,
  CoachmarkConfig,
  DEFAULT_COACHMARK_CONFIG,
  mergeCoachmarkConfig,
  ResolvedCoachmarkConfig,
} from '../config/coachmark.config';

/** One coachmark: where it points and what it says. */
export interface CoachmarkStep {
  /** Element to point at. */
  element: HTMLElement | null;
  header?: string;
  body?: string;
  /** Icon class(es) for this step; added after `iconBaseClass`. */
  iconClass?: string;
}

export type OpenSource = MouseEvent | HTMLElement;

/** Kept for backward compatibility; the text now comes from `defaultHeader` / `defaultBody` config. */
export const DEFAULT_POPOVER: CoachmarkStep = {
  element: null,
  header: DEFAULT_COACHMARK_CONFIG.defaultHeader,
  body: DEFAULT_COACHMARK_CONFIG.defaultBody,
};

@Injectable({ providedIn: 'root' })
export class CoachmarkService implements OnDestroy {
  private readonly appRef = inject(ApplicationRef);
  private readonly envInjector = inject(EnvironmentInjector);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private overlayRef: ComponentRef<CoachmarkComponent> | null = null;
  private timers: ReturnType<typeof setTimeout>[] = [];
  private frame: number | null = null;
  private anchor: HTMLElement | null = null;
  private previousFocus: HTMLElement | null = null;
  private listening = false;

  private readonly _config = signal<ResolvedCoachmarkConfig>(
    mergeCoachmarkConfig(DEFAULT_COACHMARK_CONFIG, inject(COACHMARK_CONFIG, { optional: true })),
  );
  /** Current configuration (defaults + `provideCoachmark` + `configure`). */
  readonly config = this._config.asReadonly();

  // ---- state (read by the overlay component) ----
  readonly steps = signal<CoachmarkStep[]>([]);
  readonly currentIndex = signal(0);
  readonly currentPopover = signal<CoachmarkStep>(DEFAULT_POPOVER);
  readonly overlayVisible = signal(false);
  readonly showPopover = signal(false);
  readonly animateIn = signal(false);
  readonly animateOut = signal(false);
  readonly x = signal(0);
  readonly y = signal(0);
  readonly textPositionX = signal<'left' | 'right' | 'center'>('center');
  readonly textPositionY = signal<'top' | 'bottom'>('top');

  /** True while a tour (more than one step) is running. */
  readonly inTour = computed(() => this.steps().length > 1);
  /** True when the current coachmark is the last (or only) one. */
  readonly isLastStep = computed(() => this.currentIndex() >= this.steps().length - 1);

  /** Change options at runtime. Merged into the current configuration. */
  configure(patch: CoachmarkConfig) {
    this._config.update(c => mergeCoachmarkConfig(c, patch));
  }

  /** Mount the overlay. Called automatically; safe to call more than once. */
  init() {
    if (this.overlayRef || !this.isBrowser) return;

    const host = this.resolveHost();
    const ref = createComponent(CoachmarkComponent, { environmentInjector: this.envInjector });
    this.appRef.attachView(ref.hostView);
    host.appendChild(ref.location.nativeElement);
    this.overlayRef = ref;
  }

  /** Remove the overlay from the page. `init()` (or the next open) mounts it again. */
  destroy() {
    this.clearTimers();
    this.stopListening();
    if (this.overlayRef) {
      this.appRef.detachView(this.overlayRef.hostView);
      this.overlayRef.destroy();
      this.overlayRef = null;
    }
    this.resetState();
  }

  ngOnDestroy() {
    this.destroy();
  }

  /** Run a guided tour over the given steps. */
  startTour(steps: CoachmarkStep[]) {
    const usable = steps.filter(s => !!s);
    if (!usable.length) return;
    this.clearTimers();
    this.steps.set(usable);
    this.currentIndex.set(0);
    this.currentPopover.set(usable[0]);
    this.showStep(usable[0]);
  }

  /** Go to the next step, or close after the last one. */
  next() {
    const steps = this.steps();
    if (!steps.length || this.isLastStep()) {
      this.close();
      return;
    }
    this.clearTimers();
    this.animateOut.set(true);
    this.animateIn.set(false);

    this.later(() => {
      const index = this.currentIndex() + 1;
      this.currentIndex.set(index);
      this.currentPopover.set(steps[index]);
      this.showPopover.set(false);
      this.animateOut.set(false);
      this.later(() => this.showStep(steps[index]), this._config().stepDelayMs);
    }, this._config().animationOutMs);
  }

  skip() {
    this.close();
  }

  close() {
    if (!this.overlayVisible()) {
      this.steps.set([]);
      this.currentIndex.set(0);
      this.resetState();
      return;
    }
    this.clearTimers();
    this.animateOut.set(true);
    this.animateIn.set(false);
    this.stopListening();

    this.later(() => {
      this.steps.set([]);
      this.currentIndex.set(0);
      this.resetState();
      this.restoreFocus();
      this._config().onClose?.();
    }, this._config().animationOutMs);
  }

  /** Set the text shown by the next `open()`. */
  setPopover(popover: CoachmarkStep) {
    this.currentPopover.set(popover);
  }

  /** Open the coachmark at a click position or centred on an element. */
  open(source: OpenSource) {
    if (!this.isBrowser) return;
    this.init();

    if (!this.overlayVisible()) {
      const active = this.document.activeElement;
      this.previousFocus = active instanceof HTMLElement ? active : null;
    }

    if (source instanceof MouseEvent) {
      this.anchor = (source.currentTarget ?? source.target) as HTMLElement | null;
      this.place(source.clientX, source.clientY);
    } else {
      this.anchor = source;
      this.placeOnAnchor();
    }

    this.overlayVisible.set(true);
    this.animateIn.set(false);
    this.startListening();

    const win = this.document.defaultView;
    const show = () => {
      this.animateIn.set(true);
      this.showPopover.set(true);
    };
    if (win?.requestAnimationFrame) win.requestAnimationFrame(show);
    else show();
  }

  /** Text for the main button: Next, or Done on the last step. */
  primaryLabel(): string {
    const { labels } = this._config();
    return this.isLastStep() ? labels.done : labels.next;
  }

  progressText(): string {
    const total = this.steps().length;
    return this._config()
      .labels.progress.replace('{current}', String(this.currentIndex() + 1))
      .replace('{total}', String(total));
  }

  resolvedDir(): 'ltr' | 'rtl' {
    const dir = this._config().dir;
    if (dir !== 'auto') return dir;
    const docDir = this.document.documentElement?.getAttribute('dir') || this.document.dir;
    return docDir === 'rtl' ? 'rtl' : 'ltr';
  }

  // ---- internals ----

  private showStep(step: CoachmarkStep) {
    const el = step.element;
    if (!el) {
      this.next();
      return;
    }
    this._config().onStepChange?.(this.currentIndex(), step);
    if (this._config().scrollIntoView && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' as ScrollBehavior });
    }
    this.open(el);
  }

  private placeOnAnchor() {
    if (!this.anchor) return;
    const rect = this.anchor.getBoundingClientRect();
    this.place(rect.left + rect.width / 2, rect.top + rect.height / 2);
  }

  private place(clientX: number, clientY: number) {
    const win = this.document.defaultView;
    const midX = (win?.innerWidth ?? 0) / 2;
    const midY = (win?.innerHeight ?? 0) / 2;

    this.textPositionY.set(clientY > midY ? 'top' : 'bottom');
    if (clientX < midX * 0.75) this.textPositionX.set('right');
    else if (clientX > midX * 1.25) this.textPositionX.set('left');
    else this.textPositionX.set('center');

    this.x.set(clientX);
    this.y.set(clientY);
  }

  private readonly onViewportChange = () => {
    const win = this.document.defaultView;
    if (!win || this.frame !== null) return;
    this.frame = win.requestAnimationFrame(() => {
      this.frame = null;
      this.placeOnAnchor();
    });
  };

  private readonly onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && this._config().closeOnEscape && this.overlayVisible()) {
      event.preventDefault();
      this.close();
    }
  };

  private startListening() {
    const win = this.document.defaultView;
    if (this.listening || !win) return;
    this.listening = true;
    win.addEventListener('resize', this.onViewportChange, { passive: true });
    win.addEventListener('orientationchange', this.onViewportChange, { passive: true });
    win.addEventListener('scroll', this.onViewportChange, { passive: true, capture: true });
    this.document.addEventListener('keydown', this.onKeydown);
  }

  private stopListening() {
    const win = this.document.defaultView;
    if (!this.listening || !win) return;
    this.listening = false;
    win.removeEventListener('resize', this.onViewportChange);
    win.removeEventListener('orientationchange', this.onViewportChange);
    win.removeEventListener('scroll', this.onViewportChange, { capture: true });
    this.document.removeEventListener('keydown', this.onKeydown);
    if (this.frame !== null) {
      win.cancelAnimationFrame(this.frame);
      this.frame = null;
    }
  }

  private resolveHost(): HTMLElement {
    const host = this._config().host;
    let el: HTMLElement | null = null;
    if (typeof host === 'string') el = this.document.querySelector<HTMLElement>(host);
    else if (typeof host === 'function') el = host();
    else if (host) el = host;
    return el ?? this.document.querySelector<HTMLElement>('ion-app') ?? this.document.body;
  }

  private restoreFocus() {
    const el = this.previousFocus;
    this.previousFocus = null;
    if (el && this.document.contains(el)) el.focus({ preventScroll: true });
  }

  private resetState() {
    this.overlayVisible.set(false);
    this.showPopover.set(false);
    this.animateIn.set(false);
    this.animateOut.set(false);
    this.currentPopover.set(DEFAULT_POPOVER);
    this.anchor = null;
  }

  private later(fn: () => void, ms: number) {
    const id = setTimeout(() => {
      this.timers = this.timers.filter(t => t !== id);
      fn();
    }, ms);
    this.timers.push(id);
  }

  private clearTimers() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
  }
}

import {
  ComponentRef,
  computed,
  createComponent,
  EnvironmentInjector,
  inject,
  Injectable,
  OnDestroy,
  PLATFORM_ID,
  Renderer2,
  RendererFactory2,
  signal,
} from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { SpotlightStylesComponent } from '../component/spotlight-styles.component';
import {
  DEFAULT_SPOTLIGHT_CONFIG,
  mergeSpotlightConfig,
  ResolvedSpotlightConfig,
  SPOTLIGHT_CONFIG,
  SpotlightConfig,
} from '../config/spotlight.config';

export interface SpotlightEntry {
  readonly order: number;
  readonly type: 'circle' | 'box';
  readonly element: HTMLElement;
  /** Optional tour group; `start(group)` only visits entries of that group. */
  readonly group?: string;
}

@Injectable({
  providedIn: 'root',
})
export class SpotlightService implements OnDestroy {
  private readonly renderer: Renderer2 = inject(RendererFactory2).createRenderer(null, null);
  private readonly envInjector = inject(EnvironmentInjector);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly document = inject(DOCUMENT);

  private entries: SpotlightEntry[] = [];
  private tourEntries: SpotlightEntry[] = [];
  private standaloneLit: SpotlightEntry | null = null;
  private stylesRef: ComponentRef<SpotlightStylesComponent> | null = null;
  private timers = new Map<HTMLElement, ReturnType<typeof setTimeout>>();
  private advancing = false;
  private outsideListening = false;
  private armTimer: ReturnType<typeof setTimeout> | null = null;

  private readonly _config = signal<ResolvedSpotlightConfig>(
    mergeSpotlightConfig(DEFAULT_SPOTLIGHT_CONFIG, inject(SPOTLIGHT_CONFIG, { optional: true })),
  );
  /** Current configuration (defaults + `provideSpotlight` + `configure`). */
  readonly config = this._config.asReadonly();

  private readonly _active = signal(false);
  private readonly _index = signal(0);
  private readonly _total = signal(0);
  /** True while a tour is running. */
  readonly active = this._active.asReadonly();
  /** Position in the running tour (0-based). */
  readonly currentIndex = this._index.asReadonly();
  /** Number of steps in the running tour. */
  readonly total = this._total.asReadonly();
  readonly isLastStep = computed(() => this._index() >= this._total() - 1);

  /** Change options at runtime. Merged into the current configuration. */
  configure(patch: SpotlightConfig) {
    this._config.update(c => mergeSpotlightConfig(c, patch));
  }

  /** Add the spotlight styles to the page. Called automatically; safe to call more than once. */
  init() {
    this.insertGlobalCSS();
  }

  insertGlobalCSS() {
    if (this.stylesRef || !this.isBrowser) return;
    this.stylesRef = createComponent(SpotlightStylesComponent, { environmentInjector: this.envInjector });
  }

  removeSpotlightCSS(): void {
    this.stylesRef?.destroy();
    this.stylesRef = null;
  }

  register(entry: SpotlightEntry) {
    if (this.entries.some(e => e.element === entry.element)) return;
    this.entries.push(entry);
  }

  unregister(entry: SpotlightEntry) {
    if (this.standaloneLit?.element === entry.element) {
      this.clearNow(entry.element);
      this.standaloneLit = null;
      if (!this._active()) this.stopOutsideClicks();
    }
    this.entries = this.entries.filter(e => e.element !== entry.element);

    if (this._active()) {
      const current = this.tourEntries[this._index()];
      const wasCurrent = current?.element === entry.element;
      const removedAt = this.tourEntries.findIndex(e => e.element === entry.element);
      if (removedAt === -1) return;
      this.tourEntries.splice(removedAt, 1);
      this._total.set(this.tourEntries.length);
      if (wasCurrent) {
        this.clearNow(entry.element);
        if (removedAt < this.tourEntries.length) this.show(this.tourEntries[removedAt]);
        else this.finish();
      } else if (removedAt < this._index()) {
        this._index.update(i => i - 1);
      }
    }
  }

  isActive(): boolean {
    return this._active();
  }

  isLit(entry: SpotlightEntry): boolean {
    if (this._active()) {
      return this.tourEntries[this._index()]?.element === entry.element;
    }
    return this.standaloneLit?.element === entry.element;
  }

  toggleStandalone(entry: SpotlightEntry) {
    if (this._active()) return;
    if (this.isLit(entry)) {
      this.hide(entry);
      this.standaloneLit = null;
      this.stopOutsideClicks();
    } else {
      if (this.standaloneLit) this.hide(this.standaloneLit);
      this.show(entry);
      this.standaloneLit = entry;
      this.startOutsideClicks();
    }
  }

  /** Remove a single (non-tour) highlight, if one is shown. */
  clear() {
    if (!this.standaloneLit) return;
    this.hide(this.standaloneLit);
    this.standaloneLit = null;
    this.stopOutsideClicks();
  }

  /** Called by the directive when its element is clicked. */
  handleClick(entry: SpotlightEntry) {
    const cfg = this._config();
    if (this._active()) {
      if (cfg.advanceOnClick && this.isLit(entry)) void this.next();
    } else if (cfg.toggleOnClick) {
      this.toggleStandalone(entry);
    }
  }

  /**
   * Start a tour, lowest `spotOrder` first.
   * @param group Only visit elements with this `spotGroup`. Omit to visit every element.
   */
  start(group?: string) {
    this.init();
    const entries = group === undefined ? this.entries : this.entries.filter(e => e.group === group);
    if (!entries.length) return;
    if (this._active()) this.stop();
    if (this.standaloneLit) {
      this.clearNow(this.standaloneLit.element);
      this.standaloneLit = null;
    }

    this.tourEntries = [...entries].sort((a, b) => a.order - b.order);
    this._total.set(this.tourEntries.length);
    this._index.set(0);
    this._active.set(true);
    this.show(this.tourEntries[0]);
    this.startOutsideClicks();
  }

  /** Move to the next element, or end the tour after the last one. */
  async next() {
    if (!this._active() || this.advancing) return;
    const current = this.tourEntries[this._index()];
    if (!current) return;

    this.advancing = true;
    const index = this._index() + 1;
    this._index.set(index);
    try {
      await this.hide(current);
    } finally {
      this.advancing = false;
    }
    if (!this._active()) return;

    if (index < this.tourEntries.length) {
      this.show(this.tourEntries[index]);
    } else {
      this.finish();
    }
  }

  /** End the tour now and remove the highlight. */
  stop() {
    if (!this._active()) return;
    const current = this.tourEntries[this._index()];
    if (current) this.clearNow(current.element);
    this.finish();
  }

  finish() {
    const wasActive = this._active();
    this.advancing = false;
    if (!this.standaloneLit) this.stopOutsideClicks();
    this._active.set(false);
    this._index.set(0);
    this._total.set(0);
    this.tourEntries = [];
    if (wasActive) this._config().onTourEnd?.();
  }

  ngOnDestroy() {
    this.stopOutsideClicks();
    this.finish();
    this.timers.forEach(clearTimeout);
    this.timers.clear();
    this.removeSpotlightCSS();
  }

  /** Click anywhere outside the highlighted element: next step in a tour, close a single highlight. */
  private readonly onDocumentClick = (event: MouseEvent) => {
    const target = event.target as Node | null;
    const cfg = this._config();
    if (this._active()) {
      const current = this.tourEntries[this._index()];
      if (!current || (target && current.element.contains(target))) return;
      if (cfg.advanceOnOutsideClick) void this.next();
    } else if (this.standaloneLit) {
      if (target && this.standaloneLit.element.contains(target)) return;
      // A click on another spotlight element is handled by its directive (it moves the highlight).
      if (target && this.entries.some(e => e.element.contains(target)) && cfg.toggleOnClick) return;
      if (cfg.closeOnOutsideClick) this.clear();
    }
  };

  private startOutsideClicks() {
    if (!this.isBrowser || this.outsideListening || this.armTimer) return;
    // Wait for the click that started the highlight to finish, so it doesn't count as "outside".
    this.armTimer = setTimeout(() => {
      this.armTimer = null;
      if (!this._active() && !this.standaloneLit) return;
      this.document.addEventListener('click', this.onDocumentClick, true);
      this.outsideListening = true;
    });
  }

  private stopOutsideClicks() {
    if (this.armTimer) {
      clearTimeout(this.armTimer);
      this.armTimer = null;
    }
    if (!this.outsideListening) return;
    this.document.removeEventListener('click', this.onDocumentClick, true);
    this.outsideListening = false;
  }

  private show(entry: SpotlightEntry) {
    const el = entry.element;
    this.cancelTimer(el);
    this.renderer.addClass(el, 'spotlight-target');
    this.renderer.removeClass(el, 'animate-out');
    this.renderer.addClass(el, 'animate-in');
    if (entry.type === 'box') this.renderer.addClass(el, 'box');
    else this.renderer.removeClass(el, 'box');
  }

  private hide(entry: SpotlightEntry): Promise<void> {
    const el = entry.element;
    this.renderer.removeClass(el, 'animate-in');
    this.renderer.addClass(el, 'animate-out');

    return new Promise(resolve => {
      this.cancelTimer(el);
      const id = setTimeout(() => {
        this.timers.delete(el);
        this.clearNow(el);
        resolve();
      }, this._config().animationOutMs);
      this.timers.set(el, id);
    });
  }

  private clearNow(el: HTMLElement) {
    this.cancelTimer(el);
    for (const cls of ['animate-in', 'animate-out', 'spotlight-target', 'box']) {
      this.renderer.removeClass(el, cls);
    }
  }

  private cancelTimer(el: HTMLElement) {
    const id = this.timers.get(el);
    if (id !== undefined) {
      clearTimeout(id);
      this.timers.delete(el);
    }
  }
}

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { CoachmarkService } from '../service/coachmark.service';

let nextId = 0;

@Component({
  selector: 'lume-coachmark',
  templateUrl: './coachmark.component.html',
  styleUrl: './coachmark.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoachmarkComponent {
  readonly coachmarkService = inject(CoachmarkService);
  protected readonly svc = this.coachmarkService;
  protected readonly id = `lume-coachmark-${nextId++}`;

  private readonly dialog = viewChild<ElementRef<HTMLElement>>('dialog');
  private readonly primary = viewChild<ElementRef<HTMLButtonElement>>('primary');

  protected readonly config = this.coachmarkService.config;

  protected readonly iconClasses = computed(() => {
    const cfg = this.config();
    const icon = this.coachmarkService.currentPopover().iconClass || cfg.defaultIconClass;
    return icon ? [cfg.iconBaseClass, icon].filter(Boolean).join(' ') : '';
  });

  protected readonly header = computed(
    () => this.coachmarkService.currentPopover().header ?? '',
  );
  protected readonly body = computed(() => this.coachmarkService.currentPopover().body ?? '');

  constructor() {
    // Move focus into the popover when it appears, for keyboard and screen-reader users.
    effect(() => {
      if (!this.coachmarkService.showPopover()) return;
      const button = this.primary();
      if (button) setTimeout(() => button.nativeElement.focus({ preventScroll: true }));
    });
  }

  protected onBackdropClick(event: MouseEvent) {
    if (!this.config().closeOnBackdropClick) return;
    const dialog = this.dialog()?.nativeElement;
    if (dialog && dialog.contains(event.target as Node)) return;
    this.coachmarkService.close();
  }

  /** Keep Tab inside the popover while it is open. */
  protected onDialogKeydown(event: KeyboardEvent) {
    if (event.key !== 'Tab') return;
    const dialog = this.dialog()?.nativeElement;
    if (!dialog) return;
    const focusable = Array.from(dialog.querySelectorAll<HTMLElement>('button:not([disabled])'));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

import { Directive, ElementRef, HostListener, inject, input } from '@angular/core';
import { CoachmarkService, CoachmarkStep } from '../service/coachmark.service';

/**
 * Opens a coachmark at the clicked element.
 *
 * ```html
 * <button lumeCoachmark header="New" body="Your wishlist got a new look" iconClass="my-icon">…</button>
 * ```
 */
@Directive({
  selector: '[lumeCoachmark]',
})
export class CoachmarkDirective {
  readonly header = input<string>();
  readonly body = input<string>();
  readonly iconClass = input<string>();

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly service = inject(CoachmarkService);

  constructor() {
    this.service.init();
  }

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent) {
    this.service.setPopover(this.getStep());
    this.service.open(event);
  }

  getStep(): CoachmarkStep {
    const config = this.service.config();
    const hasText = !!(this.header() || this.body());
    return {
      element: this.el.nativeElement,
      header: hasText ? this.header() : config.defaultHeader,
      body: hasText ? this.body() : config.defaultBody,
      iconClass: this.iconClass(),
    };
  }
}

import { Directive, ElementRef, HostListener, inject, input, OnDestroy, OnInit } from '@angular/core';
import { SpotlightEntry, SpotlightService } from '../service/spotlight.service';

/**
 * Marks an element that can be spotlighted.
 *
 * ```html
 * <button lumeSpotlight [spotOrder]="1" spotlightType="circle">…</button>
 * ```
 */
@Directive({
  selector: '[lumeSpotlight]',
})
export class SpotlightDirective implements OnInit, OnDestroy {
  /** Position in the tour; lower goes first. */
  readonly spotOrder = input(0);
  /** Highlight shape. Defaults to the configured `defaultType` (`'box'`). */
  readonly spotlightType = input<'circle' | 'box' | undefined>(undefined);
  /** Tour group. `start('onboarding')` visits only elements with `spotGroup="onboarding"`. */
  readonly spotGroup = input<string | undefined>(undefined);

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly spotlight = inject(SpotlightService);

  readonly entry: SpotlightEntry;

  constructor() {
    const directive = this;
    this.entry = {
      get order() {
        return directive.spotOrder();
      },
      get type() {
        return directive.spotlightType() ?? directive.spotlight.config().defaultType;
      },
      get group() {
        return directive.spotGroup();
      },
      element: this.elementRef.nativeElement,
    };
    this.spotlight.init();
  }

  ngOnInit() {
    this.spotlight.register(this.entry);
  }

  ngOnDestroy() {
    this.spotlight.unregister(this.entry);
  }

  @HostListener('click')
  onClick() {
    this.spotlight.handleClick(this.entry);
  }
}

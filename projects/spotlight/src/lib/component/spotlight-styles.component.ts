import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * Carries the global spotlight styles. It is created once (never shown) so Angular adds the
 * styles to <head> the normal way, which also respects CSP nonces (`CSP_NONCE` / `ngCspNonce`).
 *
 * The highlight is one ring drawn just outside the element, plus two halo bands drawn as
 * box-shadows outside the ring. Nothing is painted over the element itself, so its own
 * background and content stay visible whatever their colour.
 *
 * Theming — set any of these on :root, or on a single element to style just that one:
 *   --lume-color-rgb                     main colour as "r, g, b"          (default: 90, 140, 255)
 *   --lume-spotlight-inset               ring width, as a negative length  (default: -1rem)
 *   --lume-spotlight-halo-inset          total highlight size, negative    (default: -4rem)
 *   --lume-spotlight-halo-width          width of the outer halo band      (default: 2rem)
 *   --lume-spotlight-radius              corner radius of the box ring     (default: 24px)
 *   --lume-spotlight-bg                  circle 1: the ring                (default: #fff)
 *   --lume-spotlight-halo-color          circle 2: inner halo band         (default: main colour at 60%)
 *   --lume-spotlight-halo-border-color   outer halo band                   (default: main colour at 40%)
 *   --lume-spotlight-z-index             stacking of the lit element       (default: 1001)
 */
@Component({
  selector: 'lume-spotlight-styles',
  template: '',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .spotlight-target {
      --_rgb: var(--lume-color-rgb, 90, 140, 255);
      --_ring: calc(var(--lume-spotlight-inset, -1rem) * -1);
      --_total: calc(var(--lume-spotlight-halo-inset, -4rem) * -1);
      --_outer: var(--lume-spotlight-halo-width, 2rem);
      position: relative;
      z-index: var(--lume-spotlight-z-index, 1001);
      display: inline-block;
    }

    .spotlight-target::before {
      content: '';
      position: absolute;
      inset: calc(var(--_ring) * -1);
      box-sizing: border-box;
      border: var(--_ring) solid var(--lume-spotlight-bg, #fff);
      border-radius: 50%;
      background: transparent;
      box-shadow:
        0 0 0 calc(var(--_total) - var(--_ring) - var(--_outer)) var(--lume-spotlight-halo-color, rgba(var(--_rgb), 0.6)),
        0 0 0 calc(var(--_total) - var(--_ring)) var(--lume-spotlight-halo-border-color, rgba(var(--_rgb), 0.4));
      z-index: -1;
      pointer-events: none;
    }

    .spotlight-target.box::before {
      border-radius: var(--lume-spotlight-radius, 24px);
    }

    .spotlight-target.animate-in::before {
      animation: lume-spotlight-grow 600ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    .spotlight-target.animate-out::before {
      animation: lume-spotlight-shrink 300ms ease-in forwards;
    }

    @keyframes lume-spotlight-grow {
      0% { transform: scale(0); }
      80% { transform: scale(1.05); }
      100% { transform: scale(1); }
    }

    @keyframes lume-spotlight-shrink {
      0% { transform: scale(1); }
      25% { transform: scale(1.2); }
      50% { transform: scale(0.7); }
      100% { transform: scale(0.1); opacity: 0; }
    }

    @media (prefers-reduced-motion: reduce) {
      .spotlight-target.animate-in::before,
      .spotlight-target.animate-out::before {
        animation-duration: 1ms;
      }
    }
  `,
})
export class SpotlightStylesComponent {}

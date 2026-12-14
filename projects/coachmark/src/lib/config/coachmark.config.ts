import { EnvironmentProviders, InjectionToken, makeEnvironmentProviders } from '@angular/core';

/** Button and screen-reader text used by the coachmark. */
export interface CoachmarkLabels {
  /** Skip button. Default `'Skip'`. */
  skip: string;
  /** Next button. Default `'Next'`. */
  next: string;
  /** Button on the last step, or on a single coachmark. Default `'Done'`. */
  done: string;
  /** Progress text; `{current}` and `{total}` are replaced. Default `'{current} of {total}'`. */
  progress: string;
}

/** Global options for `@ngxlume/coachmark`. Every field is optional. */
export interface CoachmarkConfig {
  /**
   * Where the overlay is mounted: a CSS selector, an element, or a function returning one.
   * Default: `<ion-app>` when present (Ionic), otherwise `<body>`.
   */
  host?: string | HTMLElement | (() => HTMLElement | null);
  /** Button texts. Partial objects are merged with the defaults. */
  labels?: Partial<CoachmarkLabels>;
  /** Text shown when a `lumeCoachmark` element has no header/body. */
  defaultHeader?: string;
  defaultBody?: string;
  /**
   * CSS class(es) always added to the centre icon, e.g. an icon-font base class (`'my-icons'`).
   * Leave empty to use the built-in SVG icon when no `iconClass` is given.
   */
  iconBaseClass?: string;
  /** Icon class used when a step has no `iconClass`. Empty → built-in SVG info icon. */
  defaultIconClass?: string;
  /** Show the Skip button during a tour. Default `true`. */
  showSkip?: boolean;
  /** Show "1 of 3" progress during a tour. Default `false`. */
  showProgress?: boolean;
  /** Close when the dimmed area is clicked. Default `false`. */
  closeOnBackdropClick?: boolean;
  /** Close when Escape is pressed. Default `true`. */
  closeOnEscape?: boolean;
  /** Text direction of the popover. `'auto'` follows `<html dir>`. Default `'auto'`. */
  dir?: 'ltr' | 'rtl' | 'auto';
  /** Scroll each tour step's element into view before showing it. Default `false`. */
  scrollIntoView?: boolean;
  /** z-index of the overlay. Default `10000`. */
  zIndex?: number;
  /** Length of the closing animation in ms (keep in step with your CSS). Default `350`. */
  animationOutMs?: number;
  /** Pause between tour steps in ms. Default `300`. */
  stepDelayMs?: number;
  /** Called when the coachmark closes (finished, skipped or Escape). */
  onClose?: () => void;
  /** Called when a tour step is shown, with its 0-based index. */
  onStepChange?: (index: number, step: { header?: string; body?: string }) => void;
}

export type ResolvedCoachmarkConfig = Required<
  Omit<CoachmarkConfig, 'host' | 'labels' | 'onClose' | 'onStepChange'>
> &
  Pick<CoachmarkConfig, 'host' | 'onClose' | 'onStepChange'> & {
    labels: CoachmarkLabels;
  };

export const DEFAULT_COACHMARK_CONFIG: ResolvedCoachmarkConfig = {
  host: undefined,
  labels: { skip: 'Skip', next: 'Next', done: 'Done', progress: '{current} of {total}' },
  defaultHeader: 'Welcome to the coachmark',
  defaultBody: 'This is a coachmark to help you understand the features of the app',
  iconBaseClass: '',
  defaultIconClass: '',
  showSkip: true,
  showProgress: false,
  closeOnBackdropClick: false,
  closeOnEscape: true,
  dir: 'auto',
  scrollIntoView: false,
  zIndex: 10000,
  animationOutMs: 350,
  stepDelayMs: 300,
  onClose: undefined,
  onStepChange: undefined,
};

export const COACHMARK_CONFIG = new InjectionToken<CoachmarkConfig>('COACHMARK_CONFIG');

/**
 * Configure `@ngxlume/coachmark` for the app.
 *
 * ```ts
 * bootstrapApplication(App, { providers: [provideCoachmark({ dir: 'rtl', showProgress: true })] });
 * ```
 */
export function provideCoachmark(config: CoachmarkConfig = {}): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: COACHMARK_CONFIG, useValue: config }]);
}

export function mergeCoachmarkConfig(
  base: ResolvedCoachmarkConfig,
  patch: CoachmarkConfig | null | undefined,
): ResolvedCoachmarkConfig {
  if (!patch) return base;
  const defined = Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined));
  return { ...base, ...defined, labels: { ...base.labels, ...(patch.labels ?? {}) } };
}

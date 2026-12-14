import { EnvironmentProviders, InjectionToken, makeEnvironmentProviders } from '@angular/core';

/** Global options for `@ngxlume/spotlight`. Every field is optional. */
export interface SpotlightConfig {
  /** Shape used when a `lumeSpotlight` element has no `spotlightType`. Default `'box'`. */
  defaultType?: 'circle' | 'box';
  /** During a tour, clicking the highlighted element moves to the next one. Default `true`. */
  advanceOnClick?: boolean;
  /** With no tour running, clicking an element toggles its highlight. Default `true`. */
  toggleOnClick?: boolean;
  /** During a tour, clicking anywhere outside the highlighted element moves to the next one. Default `true`. */
  advanceOnOutsideClick?: boolean;
  /** With a single highlight (no tour), clicking anywhere outside it removes the highlight. Default `true`. */
  closeOnOutsideClick?: boolean;
  /** Length of the hide animation in ms (keep in step with your CSS). Default `400`. */
  animationOutMs?: number;
  /** Called when a tour ends, whether it finished or was stopped. */
  onTourEnd?: () => void;
}

export type ResolvedSpotlightConfig = Required<Omit<SpotlightConfig, 'onTourEnd'>> &
  Pick<SpotlightConfig, 'onTourEnd'>;

export const DEFAULT_SPOTLIGHT_CONFIG: ResolvedSpotlightConfig = {
  defaultType: 'box',
  advanceOnClick: true,
  toggleOnClick: true,
  advanceOnOutsideClick: true,
  closeOnOutsideClick: true,
  animationOutMs: 400,
  onTourEnd: undefined,
};

export const SPOTLIGHT_CONFIG = new InjectionToken<SpotlightConfig>('SPOTLIGHT_CONFIG');

/**
 * Configure `@ngxlume/spotlight` for the app.
 *
 * ```ts
 * bootstrapApplication(App, { providers: [provideSpotlight({ defaultType: 'circle' })] });
 * ```
 */
export function provideSpotlight(config: SpotlightConfig = {}): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: SPOTLIGHT_CONFIG, useValue: config }]);
}

export function mergeSpotlightConfig(
  base: ResolvedSpotlightConfig,
  patch: SpotlightConfig | null | undefined,
): ResolvedSpotlightConfig {
  if (!patch) return base;
  const defined = Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined));
  return { ...base, ...defined };
}

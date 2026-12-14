import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideCoachmark } from '@ngxlume/coachmark';
import { provideSpotlight } from '@ngxlume/spotlight';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    // Starting options. The demo's settings panel changes them at runtime with configure().
    provideCoachmark({ showProgress: true }),
    provideSpotlight({ defaultType: 'box' }),
  ],
};

# Changelog

## 1.0.1 — 2026-12-16

### Changed
- npm package homepage now points to the live demo: https://rajatbyte.github.io/ngx-lume/
- Package READMEs link to the live demo and the full documentation.

## 1.0.0 — 2026-12-14

First version as standalone, installable libraries (previously an in-app plugin).

### Added
- `provideCoachmark()` / `provideSpotlight()` app-wide configuration, plus runtime `configure()` on both services.
- Coachmark options: `host`, `labels` (skip / next / done / progress), `defaultHeader`, `defaultBody`, `iconBaseClass`, `defaultIconClass`, `showSkip`, `showProgress`, `closeOnBackdropClick`, `closeOnEscape`, `dir`, `scrollIntoView`, `zIndex`, `animationOutMs`, `stepDelayMs`, `onClose`, `onStepChange`.
- Spotlight options: `defaultType`, `advanceOnClick`, `toggleOnClick`, `advanceOnOutsideClick`, `closeOnOutsideClick`, `animationOutMs`, `onTourEnd`; new `stop()`, `clear()` and `active` / `currentIndex` / `total` signals.
- Spotlight responds to clicks outside the highlight: a single highlight closes, a tour moves to the next step.
- Spotlight tour groups: `spotGroup` input and `start(group)`.
- CSS variables for theming both libraries (`--lume-color-rgb`, `--lume-coachmark-*`, `--lume-spotlight-*`), including separate colours for text, buttons, each circle, the ring and the backdrop.
- Built-in SVG icon, styled buttons, Done button on the last step, optional progress text.
- Accessibility: dialog roles, focus handling, Tab trap, Escape to close, reduced motion.
- RTL support.
- Repositions the coachmark on resize, rotation and scroll.
- Docs-style demo app: live examples with their code, three ready-made themes (Indigo, Jade, Noir) and a colour editor.
- `DOCUMENTATION.md` with guides, full option and CSS variable reference, themes and troubleshooting.
- Unit tests for both libraries.

### Changed
- Selectors: `appCoachmark` → `lumeCoachmark`, `appSpotlight` → `lumeSpotlight`, `app-coachmark` → `lume-coachmark` (mounted automatically).
- Overlay mounts in `<ion-app>` when present, otherwise `<body>` (no longer requires Ionic).
- Service state is now signals (`currentIndex()`, `overlayVisible()`, …) so it works without zone.js.
- `spotlight.start()` works with a single element.
- Spotlight styles are added through Angular (CSP nonce aware) instead of a hand-made `<style>` tag.
- Supports Angular `>=20.0.0 <22.0.0`.

### Removed
- Dependency on Ionic components and app-specific styles (`ion-button`, a hard-coded icon font, app typography classes).
- Unused `markOrder` input.

### Fixed
- Coachmark failed to appear outside Ionic apps.
- `CoachmarkService` was not exported.
- Coloured ring size used an undefined `--inner-width` variable.
- Rapid Next clicks could skip or repeat steps.
- Spotlight halo blocked clicks on nearby elements.
- Spotlight painted over the element's own background, hiding light content on dark elements; the highlight is now drawn entirely outside the element.
- Spotlight highlight could get stuck when its element was removed during a tour.

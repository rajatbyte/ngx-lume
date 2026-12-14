# ngxlume Roadmap

Goal: `@ngxlume/coachmark` and `@ngxlume/spotlight` as standalone libraries that any Angular 20+ app can install and configure.

_Status (14 Dec 2026): **1.0.0 published** — `@ngxlume/coachmark` and `@ngxlume/spotlight` on npm, GitHub release v1.0.0, releases via npm Trusted Publishing._

See [README.md](README.md) for usage, [CHANGELOG.md](CHANGELOG.md) for changes and [PUBLISHING.md](PUBLISHING.md) for releasing.

## Done (1.0.0)

- [x] `CoachmarkService` exported.
- [x] Overlay mounts in `<ion-app>` if present, else `<body>`; `host` option to choose.
- [x] Peer range `>=20.0.0 <22.0.0`, verified in an Angular 20.3 app.
- [x] No app-specific code: icon classes are configurable, with a built-in SVG icon; own typography and button styles.
- [x] Configuration: `provideCoachmark()`, `provideSpotlight()`, runtime `configure()`, CSS variables.
- [x] Signals for state (works zoneless); modern control flow, `inject()`, signal inputs.
- [x] Timers tracked and cleared; overlay can be destroyed; repositions on resize, rotation and scroll.
- [x] Spotlight styles go through Angular (CSP nonce aware); SSR-safe.
- [x] Configurable button text, Done on last step, progress text, RTL.
- [x] Accessibility: dialog roles, focus in/out, Tab trap, Escape, reduced motion.
- [x] Unit tests (coachmark 21, spotlight 11).
- [x] Docs-style demo: example cards with code tabs, three themes, colour editor.
- [x] DOCUMENTATION.md.
- [x] Colour variables for text, buttons, both circles, ring and backdrop.
- [x] READMEs, CHANGELOG, LICENSE, contributing and publishing docs, CI and release workflows.

## Release setup

- [x] GitHub repository URL in both `projects/*/package.json` (`repository`, `homepage`, `bugs`).
- [x] npm organisation `ngxlume` created.
- [x] Published 1.0.0; npm Trusted Publishing set up for both packages, bypass tokens disallowed.
- [x] Commit, push, tag `v1.0.0`.

- [x] Live demo on GitHub Pages (`.github/workflows/pages.yml`): https://rajatbyte.github.io/ngx-lume/

## Ideas for later

- Custom icon via `ng-template` (beyond icon classes).
- Spotlight option to dim the rest of the page during a tour.
- Keyboard navigation for spotlight tours.
- Coverage report in CI (`@vitest/coverage-v8`).

## Running the demo

```bash
npm install
npm run demo   # http://localhost:4200 — compiles the libraries from source, edits reload live
```

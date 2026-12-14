# ngxlume

[![npm: @ngxlume/coachmark](https://img.shields.io/npm/v/@ngxlume/coachmark?label=%40ngxlume%2Fcoachmark)](https://www.npmjs.com/package/@ngxlume/coachmark)
[![npm: @ngxlume/spotlight](https://img.shields.io/npm/v/@ngxlume/spotlight?label=%40ngxlume%2Fspotlight)](https://www.npmjs.com/package/@ngxlume/spotlight)
[![Angular 20 | 21](https://img.shields.io/badge/Angular-20%20%7C%2021-dd0031)](https://angular.dev)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

Lightweight onboarding for Angular: **coachmarks** and **spotlights**, with no dependencies.

**[Live demo →](https://rajatbyte.github.io/ngx-lume/)**

| Package | What it does |
|---|---|
| [`@ngxlume/coachmark`](projects/coachmark/README.md) | A circular overlay that points at an element with a header, body and buttons. Open it on click or run a guided tour. |
| [`@ngxlume/spotlight`](projects/spotlight/README.md) | Highlights elements in place with an animated halo. Toggle one, or run an ordered tour. |

## Features

- Angular 20 and 21, standalone, works with zone.js or zoneless
- With or without Ionic
- App-wide config (`provideCoachmark` / `provideSpotlight`) plus runtime `configure()`
- Every colour and size is a CSS variable; three ready-made themes in the docs
- Accessible: dialog semantics, focus handling, Escape, reduced motion
- Right-to-left support and configurable button text
- SSR-safe and CSP-friendly

## Install

```bash
npm install @ngxlume/coachmark @ngxlume/spotlight
```

## Quick start

```ts
import { Component, inject } from '@angular/core';
import { CoachmarkDirective } from '@ngxlume/coachmark';
import { SpotlightDirective, SpotlightService } from '@ngxlume/spotlight';

@Component({
  selector: 'app-home',
  imports: [CoachmarkDirective, SpotlightDirective],
  template: `
    <button lumeCoachmark header="New" body="Your wishlist got a new look">Wishlist</button>

    <button lumeSpotlight [spotOrder]="1" spotlightType="circle">Home</button>
    <div lumeSpotlight [spotOrder]="2">Offers</div>
    <button (click)="spotlight.start()">Show me around</button>
  `,
})
export class Home {
  protected spotlight = inject(SpotlightService);
}
```

```css
/* styles.css — optional brand colour */
:root { --lume-color-rgb: 79, 70, 229; }
```

## Documentation

The full guide — configuration options, CSS variables, themes, API, accessibility, RTL, Ionic/SSR notes and troubleshooting — is in **[DOCUMENTATION.md](DOCUMENTATION.md)**.

## Demo

Try every feature, theme and option at **https://rajatbyte.github.io/ngx-lume/**, or run it locally:

```bash
git clone https://github.com/rajatbyte/ngx-lume.git && cd ngx-lume
npm install
npm run demo        # http://localhost:4200
```

The demo shows every feature as a live example with its code, three themes and a colour editor.

## Development

| Command | What it does |
|---|---|
| `npm run demo` | Serve the demo; libraries are compiled from source with live reload |
| `npm test` | Unit tests for both libraries (Vitest) |
| `npm run build:libs` | Build both packages into `dist/` |
| `npm run build:demo` | Production build of the demo |
| `npm run pack:libs` | Pack both packages as `.tgz` to try in another app |
| `npm run release:check` | Tests, builds and an npm publish dry run |

```
ngxlume/
├── projects/
│   ├── coachmark/   @ngxlume/coachmark
│   ├── spotlight/   @ngxlume/spotlight
│   └── demo/        demo app
├── DOCUMENTATION.md
├── CHANGELOG.md
├── CONTRIBUTING.md
├── PUBLISHING.md
└── SECURITY.md
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Releases follow [PUBLISHING.md](PUBLISHING.md); changes are listed in [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE)

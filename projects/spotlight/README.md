# @ngxlume/spotlight

Highlights elements on the page with an animated halo, for Angular 20+. Click an element to toggle its highlight, or run an ordered tour. Works with or without Ionic and zone.js.

**[Live demo](https://rajatbyte.github.io/ngx-lume/)** · [Documentation](https://github.com/rajatbyte/ngx-lume/blob/main/DOCUMENTATION.md)

## Requirements

| | Supported |
|---|---|
| Angular | **20.x and 21.x** (`@angular/core` and `@angular/common` `>=20.0.0 <22.0.0`) |
| Change detection | zone.js **or** zoneless (state is held in signals) |
| Components | Standalone (import the directives directly; no NgModule needed) |
| Ionic | Optional. If `<ion-app>` exists the overlay mounts inside it; otherwise on `<body>` |
| Other dependencies | None (only `tslib`) |
| Browsers | Evergreen browsers supported by Angular 20+ |

## Install

```bash
npm install @ngxlume/spotlight
```

## Usage

```ts
import { Component, inject } from '@angular/core';
import { SpotlightDirective, SpotlightService } from '@ngxlume/spotlight';

@Component({
  selector: 'app-home',
  imports: [SpotlightDirective],
  template: `
    <button lumeSpotlight [spotOrder]="1" spotlightType="circle">Home</button>
    <div lumeSpotlight [spotOrder]="2">Offers</div>
    <button (click)="tour()">Show me around</button>
  `,
})
export class Home {
  private spotlight = inject(SpotlightService);
  tour() {
    this.spotlight.start(); // lowest spotOrder first; click the lit element to go on
  }
}
```

## Spotlight options — `provideSpotlight(config)`

| Option | Type | Default | Description |
|---|---|---|---|
| `defaultType` | `'circle' \| 'box'` | `'box'` | Shape when an element has no `spotlightType`. |
| `advanceOnClick` | `boolean` | `true` | During a tour, clicking the lit element moves to the next one. |
| `toggleOnClick` | `boolean` | `true` | With no tour running, clicking an element toggles its highlight. |
| `advanceOnOutsideClick` | `boolean` | `true` | During a tour, clicking anywhere outside the lit element moves to the next one. |
| `closeOnOutsideClick` | `boolean` | `true` | With a single highlight (no tour), clicking anywhere outside it removes it. |
| `animationOutMs` | `number` | `400` | Hide animation length. |
| `onTourEnd` | `() => void` | — | Called when a tour finishes or is stopped. |

```ts
// app.config.ts
import { provideSpotlight } from '@ngxlume/spotlight';
export const appConfig = { providers: [provideSpotlight({ defaultType: 'circle' })] };
```

Change options at runtime with `inject(SpotlightService).configure({ ... })`.

## CSS variables

### Shared

All colour variables accept any CSS colour: `#hex` (including `#rrggbbaa`), `rgb()`, `rgba()`, `hsl()` or a named colour. `--lume-color-rgb` is the exception: it takes plain numbers, `r, g, b`.

| Variable | Default | Used by |
|---|---|---|
| `--lume-color-rgb` | `90, 140, 255` | Both. Main colour as `r, g, b` (no `rgb()`). Coachmark falls back to Ionic's `--ion-color-primary-rgb` before the default. |

### Spotlight

| Variable | Default | Description |
|---|---|---|
| `--lume-spotlight-inset` | `-1rem` | Width of the ring around the element (negative length) |
| `--lume-spotlight-halo-inset` | `-4rem` | Total size of the highlight from the element's edge (negative length) |
| `--lume-spotlight-halo-width` | `2rem` | Width of the outer halo band |
| `--lume-spotlight-radius` | `24px` | Corner radius of the ring for `box`; the halo follows it |
| `--lume-spotlight-bg` | `#fff` | Circle 1: the ring hugging the element |
| `--lume-spotlight-halo-color` | main colour at 60% | Circle 2: inner halo band |
| `--lume-spotlight-halo-border-color` | main colour at 40% | Outer halo band |
| `--lume-spotlight-z-index` | `1001` | Stacking of the lit element |

```html
<!-- One element in its own colour -->
<div lumeSpotlight [spotOrder]="3" style="--lume-color-rgb: 225, 29, 72">Sale</div>
```

## API

**Directive `[lumeSpotlight]`**

| Input | Type | Default | Description |
|---|---|---|---|
| `spotOrder` | `number` | `0` | Tour order; lower goes first. |
| `spotlightType` | `'circle' \| 'box'` | `defaultType` | Highlight shape. |
| `spotGroup` | `string` | — | Tour group; `start('name')` visits only that group. |

**`SpotlightService`** (`providedIn: 'root'`)

| Member | Description |
|---|---|
| `start(group?)` | Start a tour by `spotOrder`: over all `lumeSpotlight` elements, or only those with `spotGroup` = `group`. |
| `next()` | Move to the next element, or end the tour. |
| `stop()` | End the tour now. |
| `clear()` | Remove a single (non-tour) highlight. |
| `configure(patch)` | Change options at runtime. |
| `active`, `currentIndex`, `total`, `isLastStep` | Tour state as signals. |
| `isActive()` | Same as `active()`. |
| `insertGlobalCSS()` / `removeSpotlightCSS()` | Add / remove the spotlight styles (added automatically). |

## Documentation

Full guide, themes and troubleshooting: [DOCUMENTATION.md](https://github.com/rajatbyte/ngx-lume/blob/main/DOCUMENTATION.md). Live demo: https://rajatbyte.github.io/ngx-lume/

## License

MIT

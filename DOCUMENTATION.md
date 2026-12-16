# ngxlume documentation

Version 1.0.1 · Angular 20 and 21 · MIT · [Live demo](https://rajatbyte.github.io/ngx-lume/)

ngxlume is two small, independent Angular libraries for in-app onboarding:

- **`@ngxlume/coachmark`** draws a circular overlay that points at an element and shows a short header, body and buttons. Use it on click, or run a guided tour.
- **`@ngxlume/spotlight`** highlights elements in place with an animated halo. Click to toggle one, or run an ordered tour.

## Contents

1. [Requirements](#1-requirements)
2. [Installation](#2-installation)
3. [Getting started](#3-getting-started)
4. [Coachmark guide](#4-coachmark-guide)
5. [Spotlight guide](#5-spotlight-guide)
6. [Configuration](#6-configuration)
7. [Theming](#7-theming)
8. [API reference](#8-api-reference)
9. [Accessibility](#9-accessibility)
10. [Right-to-left and translations](#10-right-to-left-and-translations)
11. [Ionic, SSR and CSP](#11-ionic-ssr-and-csp)
12. [Upgrading from the `appCoachmark` / `appSpotlight` version](#12-upgrading-from-the-appcoachmark--appspotlight-version)
13. [Troubleshooting](#13-troubleshooting)

---

## 1. Requirements

| | Supported |
|---|---|
| Angular | 20.x and 21.x (`@angular/core` and `@angular/common` `>=20.0.0 <22.0.0`) |
| Change detection | zone.js or zoneless — state is held in signals |
| Components | Standalone; import the directives directly, no NgModule |
| Ionic | Optional. The overlay mounts inside `<ion-app>` when present |
| Runtime dependencies | None besides `tslib` |
| Browsers | Evergreen browsers supported by Angular |

## 2. Installation

```bash
npm install @ngxlume/coachmark      # coachmark only
npm install @ngxlume/spotlight      # spotlight only
npm install @ngxlume/coachmark @ngxlume/spotlight
```

No styles need to be imported; each library adds its own.

## 3. Getting started

### 3.1 Configure (optional)

Every option has a default, so this step can be skipped.

```ts
// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideCoachmark } from '@ngxlume/coachmark';
import { provideSpotlight } from '@ngxlume/spotlight';

export const appConfig: ApplicationConfig = {
  providers: [
    provideCoachmark({ showProgress: true }),
    provideSpotlight({ defaultType: 'circle' }),
  ],
};
```

### 3.2 Add a coachmark

```ts
import { Component } from '@angular/core';
import { CoachmarkDirective } from '@ngxlume/coachmark';

@Component({
  selector: 'app-home',
  imports: [CoachmarkDirective],
  template: `<button lumeCoachmark header="New" body="Your wishlist got a new look">Wishlist</button>`,
})
export class Home {}
```

### 3.3 Add a spotlight tour

```ts
import { Component, inject } from '@angular/core';
import { SpotlightDirective, SpotlightService } from '@ngxlume/spotlight';

@Component({
  selector: 'app-home',
  imports: [SpotlightDirective],
  template: `
    <button lumeSpotlight [spotOrder]="1" spotlightType="circle">Home</button>
    <div lumeSpotlight [spotOrder]="2">Offers</div>
    <button (click)="spotlight.start()">Show me around</button>
  `,
})
export class Home {
  protected spotlight = inject(SpotlightService);
}
```

### 3.4 Set your colour (optional)

```css
/* styles.css */
:root {
  --lume-color-rgb: 79, 70, 229; /* r, g, b */
}
```

## 4. Coachmark guide

### 4.1 On click

Put `lumeCoachmark` on any clickable element. The coachmark opens where the user clicked, and the text is placed on whichever side has room.

```html
<button lumeCoachmark header="Favourites" body="Tap the heart to save anything." iconClass="my-icon-heart">
  Favourites
</button>
```

Without `header` and `body`, the configured `defaultHeader` / `defaultBody` are shown.

### 4.2 Guided tour

```ts
private coachmark = inject(CoachmarkService);

startTour() {
  this.coachmark.startTour([
    { element: document.getElementById('nav-home'), header: 'Home', body: 'Your overview lives here.' },
    { element: document.getElementById('nav-cart'), header: 'Cart', body: 'Items you add appear here.' },
  ]);
}
```

- **Next** moves on; the last step shows **Done**.
- **Skip** ends the tour (hidden on the last step; can be turned off with `showSkip: false`).
- Steps whose `element` is `null` are skipped, so a tour still works if part of the page isn't rendered.
- With `@ViewChild` you can pass `this.cartButton.nativeElement` instead of `getElementById`.

### 4.3 Opening from code

```ts
this.coachmark.setPopover({ element: el, header: 'Saved', body: 'Find it under Favourites.' });
this.coachmark.open(el);           // centred on the element
// or: this.coachmark.open(mouseEvent) to open at a click position
```

### 4.4 Reacting to events

```ts
provideCoachmark({
  onStepChange: (index, step) => analytics.track('tour_step', { index }),
  onClose: () => localStorage.setItem('tourSeen', '1'),
});
```

State is also available as signals: `overlayVisible()`, `currentIndex()`, `steps()`, `inTour()`, `isLastStep()`.

## 5. Spotlight guide

### 5.1 Tour

Mark elements with `lumeSpotlight` and a `spotOrder`, then call `start()`. The lowest order goes first; clicking the lit element — or anywhere else on the page — moves to the next. `stop()` ends it at any time. Use `advanceOnClick` / `advanceOnOutsideClick` to choose which clicks count.

```html
<div lumeSpotlight [spotOrder]="1">Balance</div>
<button lumeSpotlight [spotOrder]="2" spotlightType="circle">+</button>
```

Elements that are added or removed while the page runs are tracked automatically. If the lit element is removed, the tour moves to the next one.

### 5.2 Several tours on one page

`start()` visits every `lumeSpotlight` element on the page. To keep tours apart, give elements a `spotGroup` and start that group:

```html
<div lumeSpotlight spotGroup="dashboard" [spotOrder]="1">Balance</div>
<div lumeSpotlight spotGroup="dashboard" [spotOrder]="2">Offers</div>
<div lumeSpotlight spotGroup="settings" [spotOrder]="1">Theme</div>
```

```ts
this.spotlight.start('dashboard'); // Balance → Offers
```

### 5.3 Toggle

With no tour running, clicking a `lumeSpotlight` element toggles its highlight; only one is lit at a time. Clicking anywhere else clears it. Turn these off with `toggleOnClick: false` / `closeOnOutsideClick: false`, and clear it from code with `clear()`.

### 5.4 Shapes

`spotlightType="circle"` suits icons and round buttons; `"box"` (the default) suits cards and text. Change the default with `defaultType`.

### 5.5 Styling one element

Spotlight variables can be set on a single element:

```html
<div lumeSpotlight [spotOrder]="3" style="--lume-color-rgb: 225, 29, 72">Sale</div>
```

## 6. Configuration

Options are combined in this order, later winning:

1. Built-in defaults.
2. App-wide: `provideCoachmark({...})` / `provideSpotlight({...})` in `app.config.ts`.
3. Runtime: `inject(CoachmarkService).configure({...})` / `inject(SpotlightService).configure({...})`.

Look and feel (colours, sizes, fonts) is set with CSS variables — see [Theming](#7-theming).

### 6.1 Coachmark options

| Option | Type | Default | Description |
|---|---|---|---|
| `host` | `string \| HTMLElement \| () => HTMLElement \| null` | `<ion-app>` if present, else `<body>` | Where the overlay is mounted. A CSS selector, element, or function. |
| `labels.skip` | `string` | `'Skip'` | Skip button text. |
| `labels.next` | `string` | `'Next'` | Next button text. |
| `labels.done` | `string` | `'Done'` | Button text on the last step and on a single coachmark. |
| `labels.progress` | `string` | `'{current} of {total}'` | Progress text. `{current}` and `{total}` are replaced. |
| `defaultHeader` | `string` | `'Welcome to the coachmark'` | Header used when a `lumeCoachmark` has no `header`/`body`. |
| `defaultBody` | `string` | `'This is a coachmark to help you…'` | Body used in the same case. |
| `iconBaseClass` | `string` | `''` | Class(es) always added to the centre icon, e.g. an icon-font base class. |
| `defaultIconClass` | `string` | `''` | Icon class when a step has none. If both icon options are empty, a built-in SVG "info" icon is shown. |
| `showSkip` | `boolean` | `true` | Show Skip during a tour (hidden on the last step). |
| `showProgress` | `boolean` | `false` | Show "1 of 3" during a tour. |
| `closeOnBackdropClick` | `boolean` | `false` | Close when the dimmed area is clicked. |
| `closeOnEscape` | `boolean` | `true` | Close on the Escape key. |
| `dir` | `'ltr' \| 'rtl' \| 'auto'` | `'auto'` | Text direction. `auto` follows `<html dir>`. |
| `scrollIntoView` | `boolean` | `false` | Scroll each tour step's element into view first. |
| `zIndex` | `number` | `10000` | z-index of the overlay. |
| `animationOutMs` | `number` | `350` | Closing animation length; keep in step with your CSS if you change animations. |
| `stepDelayMs` | `number` | `300` | Pause between tour steps. |
| `onClose` | `() => void` | — | Called when the coachmark closes (finished, skipped or Escape). |
| `onStepChange` | `(index, step) => void` | — | Called when a tour step is shown. |

### 6.2 Spotlight options

| Option | Type | Default | Description |
|---|---|---|---|
| `defaultType` | `'circle' \| 'box'` | `'box'` | Shape when an element has no `spotlightType`. |
| `advanceOnClick` | `boolean` | `true` | During a tour, clicking the lit element moves to the next one. |
| `toggleOnClick` | `boolean` | `true` | With no tour running, clicking an element toggles its highlight. |
| `advanceOnOutsideClick` | `boolean` | `true` | During a tour, clicking anywhere outside the lit element moves to the next one. |
| `closeOnOutsideClick` | `boolean` | `true` | With a single highlight (no tour), clicking anywhere outside it removes it. |
| `animationOutMs` | `number` | `400` | Hide animation length. |
| `onTourEnd` | `() => void` | — | Called when a tour finishes or is stopped. |

### 6.3 Changing options at runtime

```ts
const coachmark = inject(CoachmarkService);

// e.g. when the user switches language
coachmark.configure({ dir: 'rtl', labels: { skip: 'Not now', next: 'Continue', done: 'Got it' } });
```

`configure()` merges into the current options; `labels` are merged key by key.

## 7. Theming

All styling is done with CSS custom properties. Set them on `:root` for the whole app (the coachmark overlay is attached to `<body>` or `<ion-app>`, so variables set on a component won't reach it).

All colour variables accept any CSS colour — `#hex` (including `#rrggbbaa`), `rgb()`, `rgba()`, `hsl()` or a named colour. `--lume-color-rgb` is the exception: it takes plain numbers, `r, g, b`, so the libraries can derive transparent shades from it.

### 7.1 Main colour

All colour variables accept any CSS colour: `#hex` (including `#rrggbbaa`), `rgb()`, `rgba()`, `hsl()` or a named colour. `--lume-color-rgb` is the exception: it takes plain numbers, `r, g, b`.

| Variable | Default | Used by |
|---|---|---|
| `--lume-color-rgb` | `90, 140, 255` | Both. Main colour as `r, g, b` (no `rgb()`). Coachmark falls back to Ionic's `--ion-color-primary-rgb` before the default. |

### 7.2 Coachmark variables

| Variable | Default | Description |
|---|---|---|
| `--lume-coachmark-dim` | `rgba(0, 0, 0, 0.3)` | Dimmed page |
| `--lume-coachmark-backdrop` | `rgba(0, 0, 0, 0.45)` | Expanding dark circle |
| `--lume-coachmark-text-color` | `#fff` | Popover text |
| `--lume-coachmark-font-size` | `14px` | Popover text size |
| `--lume-coachmark-font-family` | inherited | Popover font |
| `--lume-coachmark-ring-size` | `0` (off) | Diameter of a coloured ring around the target, e.g. `400px` |
| `--lume-coachmark-soft-size` | `100px` | Blurred circle around the target |
| `--lume-coachmark-icon-size` | `50px` | White icon circle |
| `--lume-coachmark-icon-color` | `#1a1a1a` | Icon colour |
| `--lume-coachmark-icon-bg` | `#fff` | Circle 1: inner circle behind the icon |
| `--lume-coachmark-soft-color` | main colour at 50% | Circle 2: blurred circle around the icon |
| `--lume-coachmark-ring-color` | main colour at 90% | Coloured ring (when `--lume-coachmark-ring-size` is set) |
| `--lume-coachmark-button-bg` | `#fff` | Next / Done button background |
| `--lume-coachmark-button-color` | main colour | Next / Done button text |
| `--lume-coachmark-button-outline-color` | `#fff` | Skip button text and border |
| `--lume-coachmark-button-radius` | `6px` | Button corners |

### 7.3 Spotlight variables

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

The spotlight is drawn entirely outside the element — a ring, then two halo bands — so the element's own background and content always stay visible, light or dark.

### 7.4 Ready-made themes

The demo app ships three palettes. Copy one into `styles.css`:

**Indigo**

```css
/* Indigo */
:root {
  --lume-color-rgb: 79, 70, 229;
  --lume-coachmark-text-color: #ffffff;
  --lume-coachmark-button-bg: #ffffff;
  --lume-coachmark-button-color: #4338ca;
  --lume-coachmark-button-outline-color: #e0e7ff;
  --lume-coachmark-icon-bg: #ffffff;
  --lume-coachmark-icon-color: #312e81;
  --lume-coachmark-soft-color: #6366f180;
  --lume-coachmark-ring-color: #4f46e5e6;
  --lume-coachmark-backdrop: #1e1b4bb3;
  --lume-coachmark-dim: #0f172a33;
  --lume-spotlight-bg: #ffffff;
  --lume-spotlight-halo-color: #6366f199;
  --lume-spotlight-halo-border-color: #a5b4fc66;
}
```

**Jade**

```css
/* Jade */
:root {
  --lume-color-rgb: 15, 118, 110;
  --lume-coachmark-text-color: #f0fdfa;
  --lume-coachmark-button-bg: #f0fdfa;
  --lume-coachmark-button-color: #0f766e;
  --lume-coachmark-button-outline-color: #99f6e4;
  --lume-coachmark-icon-bg: #ffffff;
  --lume-coachmark-icon-color: #134e4a;
  --lume-coachmark-soft-color: #14b8a680;
  --lume-coachmark-ring-color: #0f766ee6;
  --lume-coachmark-backdrop: #042f2eb3;
  --lume-coachmark-dim: #0f172a33;
  --lume-spotlight-bg: #ffffff;
  --lume-spotlight-halo-color: #14b8a699;
  --lume-spotlight-halo-border-color: #5eead466;
}
```

**Noir**

```css
/* Noir */
:root {
  --lume-color-rgb: 200, 164, 92;
  --lume-coachmark-text-color: #faf7f0;
  --lume-coachmark-button-bg: #c8a45c;
  --lume-coachmark-button-color: #111111;
  --lume-coachmark-button-outline-color: #faf7f0;
  --lume-coachmark-icon-bg: #111111;
  --lume-coachmark-icon-color: #c8a45c;
  --lume-coachmark-soft-color: #c8a45c66;
  --lume-coachmark-ring-color: #111111e6;
  --lume-coachmark-backdrop: #0a0a0acc;
  --lume-coachmark-dim: #00000040;
  --lume-spotlight-bg: #fffdf7;
  --lume-spotlight-halo-color: #c8a45c99;
  --lume-spotlight-halo-border-color: #c8a45c33;
}
```

## 8. API reference

### 8.1 `@ngxlume/coachmark`

**Directive `[lumeCoachmark]`** — opens a coachmark on click.

| Input | Type | Description |
|---|---|---|
| `header` | `string` | Title text |
| `body` | `string` | Body text |
| `iconClass` | `string` | Icon class for this coachmark (added after `iconBaseClass`) |

**`CoachmarkService`** (`providedIn: 'root'`)

| Member | Description |
|---|---|
| `startTour(steps: CoachmarkStep[])` | Run a tour. Steps with a missing element are skipped. |
| `next()` | Next step, or close after the last. |
| `skip()` / `close()` | Close now. |
| `open(source: MouseEvent \| HTMLElement)` | Open at a click position or centred on an element. Use `setPopover()` first to set the text. |
| `setPopover(step)` | Set the text for the next `open()`. |
| `configure(patch)` | Change options at runtime. |
| `init()` / `destroy()` | Mount / remove the overlay. `init()` runs automatically. |
| `config` | Signal with the current options. |
| `overlayVisible`, `currentIndex`, `steps`, `currentPopover`, `inTour`, `isLastStep` | Read-only state as signals. |

```ts
interface CoachmarkStep {
  element: HTMLElement | null;
  header?: string;
  body?: string;
  iconClass?: string;
}
```

**Configuration exports:** `provideCoachmark(config)`, `CoachmarkConfig`, `CoachmarkLabels`, `COACHMARK_CONFIG` (injection token), `DEFAULT_COACHMARK_CONFIG`.

### 8.2 `@ngxlume/spotlight`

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

```ts
interface SpotlightEntry {
  readonly order: number;
  readonly type: 'circle' | 'box';
  readonly element: HTMLElement;
  readonly group?: string;
}
```

**Configuration exports:** `provideSpotlight(config)`, `SpotlightConfig`, `SPOTLIGHT_CONFIG` (injection token), `DEFAULT_SPOTLIGHT_CONFIG`.

## 9. Accessibility

- The coachmark popover is a `role="dialog"` with `aria-modal="true"`, labelled by its header and described by its body.
- When it opens, focus moves to the main button; Tab and Shift+Tab stay inside the popover; Escape closes it (`closeOnEscape`); focus returns to the previously focused element afterwards.
- Progress text is announced politely to screen readers.
- Animations are shortened when the user has *reduce motion* switched on, in both libraries.
- Choose colours with enough contrast between `--lume-coachmark-text-color` and the backdrop.

## 10. Right-to-left and translations

```ts
provideCoachmark({
  dir: 'auto', // follows <html dir>; or force 'ltr' / 'rtl'
  labels: { skip: '…', next: '…', done: '…', progress: '{current} / {total}' },
});
```

Header and body text come from your own code, so translate them as you do the rest of your app. Update `labels` and `dir` at runtime with `configure()` when the language changes.

## 11. Ionic, SSR and CSP

- **Ionic:** the overlay mounts inside `<ion-app>` so it stacks above Ionic content, and the coachmark falls back to `--ion-color-primary-rgb` for its main colour. Use the `host` option to mount somewhere else.
- **SSR:** both libraries do nothing on the server and set up in the browser after hydration.
- **CSP:** styles are added through Angular's own style handling, so `CSP_NONCE` / `ngCspNonce` is respected. No inline styles are injected by hand.

## 12. Upgrading from the `appCoachmark` / `appSpotlight` version

If your app used the earlier in-app version of these directives:

1. Install the packages: `npm install @ngxlume/coachmark @ngxlume/spotlight`.
2. Rename in templates:
   - `appCoachmark` → `lumeCoachmark`
   - `appSpotlight` → `lumeSpotlight`
   - `<app-coachmark>` → remove (the overlay mounts itself)
3. Change the imports to `@ngxlume/coachmark` and `@ngxlume/spotlight`.
4. If you used an icon font, pass its classes:
   ```ts
   provideCoachmark({ iconBaseClass: 'my-icons', defaultIconClass: 'my-icon-info' })
   ```
   Colours keep working as before: the coachmark still uses `--ion-color-primary-rgb`, and the spotlight keeps its default blue unless you set `--lume-color-rgb`.
5. Delete the old in-app copy.

Behaviour changes to be aware of:

| Before | Now |
|---|---|
| Ionic `ion-button` Skip/Next | Plain styled buttons (theme with CSS variables) |
| A single coachmark showed Skip + Next | Shows one **Done** button |
| Last tour step showed Skip + Next | Shows **Done** only |
| Service fields were plain properties (`currentIndex`, `overlayVisible`, …) | They are signals: read them as `currentIndex()` |
| `spotlight.start()` needed 2+ elements | Works with 1 |
| `markOrder` input on `appCoachmark` (unused) | Removed |
| Spotlight halo blocked clicks on nearby elements | Halo ignores clicks |

## 13. Troubleshooting

| Problem | Fix |
|---|---|
| Coachmark doesn't appear | Make sure the element is clickable and the directive is imported in the component's `imports`. Check `host` if you set it. |
| Coachmark sits behind other content | Raise `zIndex` (default `10000`). |
| Colours don't change | Set the variables on `:root`, not on a component. For the main colour, use `r, g, b` numbers, not `#hex`. |
| Ring isn't visible | Set `--lume-coachmark-ring-size`, e.g. `400px`; it's off by default. |
| Neighbouring halos overlap | Leave more space between elements, or shrink the highlight with `--lume-spotlight-halo-inset` (e.g. `-3rem`). |
| Spotlight tour does nothing | `start()` needs at least one `lumeSpotlight` element on the page. |
| `NG2003` / "not exported" errors | Import from the package root: `@ngxlume/coachmark` / `@ngxlume/spotlight`. |

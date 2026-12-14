# @ngxlume/coachmark

A circular coachmark overlay for Angular 20+ that points at an element with a header, body and buttons. Open it on click, or run a step-by-step tour. Works with or without Ionic and zone.js.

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
npm install @ngxlume/coachmark
```

## Usage

```ts
// app.config.ts (optional — everything has a default)
import { provideCoachmark } from '@ngxlume/coachmark';

export const appConfig = { providers: [provideCoachmark({ showProgress: true })] };
```

```ts
import { Component, inject } from '@angular/core';
import { CoachmarkDirective, CoachmarkService } from '@ngxlume/coachmark';

@Component({
  selector: 'app-home',
  imports: [CoachmarkDirective],
  template: `
    <button id="cart" lumeCoachmark header="Your cart" body="Items you add appear here.">Cart</button>
    <button (click)="tour()">Show me around</button>
  `,
})
export class Home {
  private coachmark = inject(CoachmarkService);

  tour() {
    this.coachmark.startTour([
      { element: document.getElementById('cart'), header: 'Your cart', body: 'Items you add appear here.' },
    ]);
  }
}
```

## Coachmark options — `provideCoachmark(config)`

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

Example — right-to-left, custom button text, with an icon font:

```ts
provideCoachmark({
  dir: 'rtl',
  labels: { skip: 'Not now', next: 'Continue', done: 'Got it' },
  iconBaseClass: 'my-icons',          // added to every icon
  defaultIconClass: 'my-icon-info',   // used when a step has no iconClass
  showProgress: true,
});
```

Change options at runtime with `inject(CoachmarkService).configure({ ... })`.

## CSS variables

### Shared

All colour variables accept any CSS colour: `#hex` (including `#rrggbbaa`), `rgb()`, `rgba()`, `hsl()` or a named colour. `--lume-color-rgb` is the exception: it takes plain numbers, `r, g, b`.

| Variable | Default | Used by |
|---|---|---|
| `--lume-color-rgb` | `90, 140, 255` | Both. Main colour as `r, g, b` (no `rgb()`). Coachmark falls back to Ionic's `--ion-color-primary-rgb` before the default. |

### Coachmark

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

## API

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

## Accessibility and RTL

The popover is a `role="dialog"` with `aria-modal`. Focus moves to the main button when it opens and returns on close; Tab stays inside; Escape closes it; animations are shortened under *reduce motion*. For RTL set `dir: 'rtl'` (or `<html dir="rtl">`) and translate `labels`.


## Documentation

Full guide, themes and troubleshooting: [DOCUMENTATION.md](https://github.com/rajatbyte/ngx-lume/blob/main/DOCUMENTATION.md). Live demo: https://rajatbyte.github.io/ngx-lume/

## License

MIT

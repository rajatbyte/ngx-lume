import { Component, computed, effect, inject, signal } from '@angular/core';
import { CoachmarkConfig, CoachmarkDirective, CoachmarkService } from '@ngxlume/coachmark';
import { SpotlightConfig, SpotlightDirective, SpotlightService } from '@ngxlume/spotlight';
import { CodeFile, ExampleCard } from './example-card';
import { COLOR_FIELDS, ColorField, hexToRgbTriplet, normalizeHex, THEMES } from './themes';

const IMPORTS_COACHMARK = `import { Component } from '@angular/core';
import { CoachmarkDirective } from '@ngxlume/coachmark';

@Component({
  selector: 'app-example',
  imports: [CoachmarkDirective],
  templateUrl: './example.html',
})
export class Example {}`;

@Component({
  selector: 'app-root',
  imports: [CoachmarkDirective, SpotlightDirective, ExampleCard],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly coachmark = inject(CoachmarkService);
  private readonly spotlight = inject(SpotlightService);

  protected readonly version = '1.0.1';
  protected readonly install = 'npm install @ngxlume/coachmark @ngxlume/spotlight';
  protected readonly installCopied = signal(false);

  protected readonly nav = [
    { group: 'Coachmark', items: [
      { id: 'coachmark-basic', label: 'On click' },
      { id: 'coachmark-tour', label: 'Guided tour' },
      { id: 'coachmark-options', label: 'Options' },
    ] },
    { group: 'Spotlight', items: [
      { id: 'spotlight-tour', label: 'Tour' },
      { id: 'spotlight-toggle', label: 'Toggle & options' },
    ] },
    { group: 'Styling', items: [{ id: 'theming', label: 'Themes & colours' }] },
  ];

  // ---------------- themes & colours ----------------
  protected readonly themes = THEMES;
  protected readonly coachmarkFields = COLOR_FIELDS.filter(f => f.group === 'coachmark');
  protected readonly spotlightFields = COLOR_FIELDS.filter(f => f.group === 'spotlight');
  protected readonly themeId = signal(THEMES[0].id);
  protected readonly theme = computed(() => THEMES.find(t => t.id === this.themeId()) ?? THEMES[0]);
  /** Colours changed by hand, on top of the theme. */
  protected readonly overrides = signal<Record<string, string>>({});
  /** Text typed in each hex box (may be invalid while typing). */
  protected readonly drafts = signal<Record<string, string>>({});
  protected readonly colors = computed(() => ({ ...this.theme().vars, ...this.overrides() }));
  protected readonly customizing = signal(false);
  protected readonly overrideCount = computed(() => Object.keys(this.overrides()).length);

  // ---------------- options ----------------
  protected readonly dir = signal<'auto' | 'ltr' | 'rtl'>('auto');
  protected readonly showProgress = signal(true);
  protected readonly showSkip = signal(true);
  protected readonly closeOnBackdropClick = signal(false);
  protected readonly closeOnEscape = signal(true);
  protected readonly useIconFont = signal(false);
  protected readonly ringSize = signal(0);
  protected readonly toggleOnClick = signal(true);
  protected readonly advanceOnClick = signal(true);
  protected readonly advanceOnOutsideClick = signal(true);
  protected readonly closeOnOutsideClick = signal(true);

  protected readonly spotlightActive = this.spotlight.active;
  protected readonly lastEvent = signal('');

  protected readonly coachmarkConfig = computed<CoachmarkConfig>(() => ({
    dir: this.dir(),
    showProgress: this.showProgress(),
    showSkip: this.showSkip(),
    closeOnBackdropClick: this.closeOnBackdropClick(),
    closeOnEscape: this.closeOnEscape(),
    iconBaseClass: this.useIconFont() ? 'demo-icon' : '',
    defaultIconClass: this.useIconFont() ? 'demo-icon-star' : '',
  }));

  protected readonly spotlightConfig = computed<SpotlightConfig>(() => ({
    toggleOnClick: this.toggleOnClick(),
    advanceOnClick: this.advanceOnClick(),
    advanceOnOutsideClick: this.advanceOnOutsideClick(),
    closeOnOutsideClick: this.closeOnOutsideClick(),
  }));

  // ---------------- code shown in the cards ----------------
  protected readonly basicFiles: CodeFile[] = [
    {
      label: 'HTML',
      code: `<button lumeCoachmark
        header="Your wishlist got a new look"
        body="Save items and find them faster.">
  Wishlist
</button>

<!-- No text: uses defaultHeader / defaultBody from the config -->
<button lumeCoachmark>Help</button>

<!-- Per-coachmark icon class -->
<button lumeCoachmark header="Favourites" body="Tap the heart to save." iconClass="my-icon-heart">
  Favourites
</button>`,
    },
    { label: 'TS', code: IMPORTS_COACHMARK },
  ];

  protected readonly tourFiles: CodeFile[] = [
    {
      label: 'HTML',
      code: `<nav class="app-bar">
  <button id="nav-home">Home</button>
  <button id="nav-search">Search</button>
  <button id="nav-cart">Cart</button>
  <button id="nav-profile">Profile</button>
</nav>

<button (click)="startTour()">Start tour</button>`,
    },
    {
      label: 'TS',
      code: `import { Component, inject } from '@angular/core';
import { CoachmarkService } from '@ngxlume/coachmark';

@Component({ selector: 'app-example', templateUrl: './example.html' })
export class Example {
  private coachmark = inject(CoachmarkService);

  startTour() {
    this.coachmark.startTour([
      { element: document.getElementById('nav-home'), header: 'Home', body: 'Your overview lives here.' },
      { element: document.getElementById('nav-search'), header: 'Search', body: 'Find anything in a few letters.' },
      { element: document.getElementById('nav-cart'), header: 'Cart', body: 'Items you add appear here.' },
      { element: document.getElementById('nav-profile'), header: 'Profile', body: 'Settings and preferences.' },
    ]);
  }
}`,
    },
  ];

  protected readonly optionsFiles = computed<CodeFile[]>(() => {
    const c = this.coachmarkConfig();
    const lines: string[] = [];
    if (c.dir !== 'auto') lines.push(`dir: '${c.dir}',`);
    if (c.showProgress) lines.push('showProgress: true,');
    if (!c.showSkip) lines.push('showSkip: false,');
    if (c.closeOnBackdropClick) lines.push('closeOnBackdropClick: true,');
    if (!c.closeOnEscape) lines.push('closeOnEscape: false,');
    if (this.useIconFont()) lines.push(`iconBaseClass: 'my-icons',`, `defaultIconClass: 'my-icon-star',`);
    lines.push(`labels: { skip: 'Skip', next: 'Next', done: 'Done' },`);
    const files: CodeFile[] = [
      {
        label: 'app.config.ts',
        code: `import { ApplicationConfig } from '@angular/core';
import { provideCoachmark } from '@ngxlume/coachmark';

export const appConfig: ApplicationConfig = {
  providers: [
    provideCoachmark({
${lines.map(l => '      ' + l).join('\n')}
    }),
  ],
};`,
      },
    ];
    if (this.ringSize()) {
      files.push({ label: 'styles.css', code: `:root {\n  --lume-coachmark-ring-size: ${this.ringSize()}px;\n}` });
    }
    files.push({
      label: 'Runtime',
      code: `// Change options while the app runs, e.g. when the user switches language
inject(CoachmarkService).configure({ dir: 'rtl' });`,
    });
    return files;
  });

  protected readonly spotlightTourFiles: CodeFile[] = [
    {
      label: 'HTML',
      code: `<!-- spotGroup keeps this tour separate from other spotlights on the page -->
<div lumeSpotlight spotGroup="dashboard" [spotOrder]="1">Balance card</div>
<button lumeSpotlight spotGroup="dashboard" [spotOrder]="2" spotlightType="circle">+</button>
<div lumeSpotlight spotGroup="dashboard" [spotOrder]="3">Offers</div>

<button (click)="spotlight.start('dashboard')">Start tour</button>
<button (click)="spotlight.stop()">Stop</button>`,
    },
    {
      label: 'TS',
      code: `import { Component, inject } from '@angular/core';
import { SpotlightDirective, SpotlightService } from '@ngxlume/spotlight';

@Component({
  selector: 'app-example',
  imports: [SpotlightDirective],
  templateUrl: './example.html',
})
export class Example {
  protected spotlight = inject(SpotlightService);
  // spotlight.active(), spotlight.currentIndex() and spotlight.total() are signals
}`,
    },
  ];

  protected readonly spotlightToggleFiles = computed<CodeFile[]>(() => {
    const c = this.spotlightConfig();
    const lines = [];
    if (!c.toggleOnClick) lines.push('toggleOnClick: false,');
    if (!c.advanceOnClick) lines.push('advanceOnClick: false,');
    if (!c.advanceOnOutsideClick) lines.push('advanceOnOutsideClick: false,');
    if (!c.closeOnOutsideClick) lines.push('closeOnOutsideClick: false,');
    lines.push(`defaultType: 'box',`);
    return [
      {
        label: 'HTML',
        code: `<!-- Click to highlight; click again to clear -->
<button lumeSpotlight spotlightType="circle">A</button>
<div lumeSpotlight>Box B</div>`,
      },
      {
        label: 'app.config.ts',
        code: `import { provideSpotlight } from '@ngxlume/spotlight';

providers: [
  provideSpotlight({
${lines.map(l => '    ' + l).join('\n')}
    onTourEnd: () => console.log('tour ended'),
  }),
]`,
      },
    ];
  });

  protected readonly themeFiles = computed<CodeFile[]>(() => {
    const colors = this.colors();
    const css = [
      `:root {`,
      `  /* ${this.theme().name}${Object.keys(this.overrides()).length ? ' (customised)' : ''} */`,
      `  --lume-color-rgb: ${hexToRgbTriplet(this.theme().primary)};`,
      ...COLOR_FIELDS.map(f => `  ${f.cssVar}: ${colors[f.cssVar]};`),
      `}`,
    ];
    return [{ label: 'styles.css', code: css.join('\n') }];
  });

  constructor() {
    this.coachmark.init();
    this.coachmark.configure({
      onClose: () => this.lastEvent.set('Coachmark closed'),
      onStepChange: i => this.lastEvent.set(`Coachmark step ${i + 1}`),
    });
    this.spotlight.configure({ onTourEnd: () => this.lastEvent.set('Spotlight tour ended') });

    effect(() => this.coachmark.configure(this.coachmarkConfig()));
    effect(() => this.spotlight.configure(this.spotlightConfig()));

    // Theme → CSS variables on :root (the overlay is mounted on <body>).
    effect(() => {
      const root = document.documentElement.style;
      const theme = this.theme();
      root.setProperty('--lume-color-rgb', hexToRgbTriplet(theme.primary));
      root.setProperty('--demo-accent', theme.primary);
      const colors = this.colors();
      for (const f of COLOR_FIELDS) root.setProperty(f.cssVar, colors[f.cssVar]);
      if (this.ringSize()) root.setProperty('--lume-coachmark-ring-size', `${this.ringSize()}px`);
      else root.removeProperty('--lume-coachmark-ring-size');
    });
  }

  // ---------------- actions ----------------

  protected selectTheme(id: string) {
    this.themeId.set(id);
    this.overrides.set({});
    this.drafts.set({});
  }

  protected copyInstall() {
    navigator.clipboard?.writeText(this.install).then(() => {
      this.installCopied.set(true);
      setTimeout(() => this.installCopied.set(false), 1500);
    });
  }

  protected startCoachmarkTour() {
    this.coachmark.startTour([
      { element: document.getElementById('nav-home'), header: 'Home', body: 'Your overview lives here.' },
      { element: document.getElementById('nav-search'), header: 'Search', body: 'Find anything in a few letters.' },
      { element: document.getElementById('nav-cart'), header: 'Cart', body: 'Items you add appear here.', iconClass: this.useIconFont() ? 'demo-icon-heart' : undefined },
      { element: document.getElementById('nav-profile'), header: 'Profile', body: 'Settings and preferences.' },
    ]);
  }

  protected tryOptions() {
    this.coachmark.startTour([
      { element: document.getElementById('opt-a'), header: 'First', body: 'Try Escape, the backdrop, or Skip.' },
      { element: document.getElementById('opt-b'), header: 'Second', body: 'Progress and direction follow your settings.' },
      { element: document.getElementById('opt-c'), header: 'Last', body: 'The last step shows Done.' },
    ]);
  }

  protected startSpotlight() {
    this.spotlight.start('dashboard');
  }

  protected stopSpotlight() {
    this.spotlight.stop();
  }

  // ---------------- colour editing ----------------

  protected value(field: ColorField): string {
    return this.colors()[field.cssVar];
  }

  protected draft(field: ColorField): string {
    return this.drafts()[field.cssVar] ?? this.value(field);
  }

  protected invalid(field: ColorField): boolean {
    const d = this.drafts()[field.cssVar];
    return d !== undefined && d.trim() !== '' && normalizeHex(d) === null;
  }

  protected changed(field: ColorField): boolean {
    return field.cssVar in this.overrides();
  }

  protected onPick(field: ColorField, hex: string) {
    const current = this.value(field);
    const alpha = current.length === 9 ? current.slice(7) : '';
    this.setOverride(field, hex + alpha);
    this.drafts.update(({ [field.cssVar]: _, ...rest }) => rest);
  }

  protected onType(field: ColorField, text: string) {
    this.drafts.update(d => ({ ...d, [field.cssVar]: text }));
    if (!text.trim()) return;
    const hex = normalizeHex(text);
    if (hex) this.setOverride(field, hex);
  }

  protected onBlur(field: ColorField) {
    // Drop the draft so the box shows the colour actually in use.
    this.drafts.update(({ [field.cssVar]: _, ...rest }) => rest);
  }

  protected resetField(field: ColorField) {
    this.overrides.update(({ [field.cssVar]: _, ...rest }) => rest);
    this.drafts.update(({ [field.cssVar]: _, ...rest }) => rest);
  }

  protected resetColors() {
    this.overrides.set({});
    this.drafts.set({});
  }

  private setOverride(field: ColorField, hex: string) {
    this.overrides.update(o => ({ ...o, [field.cssVar]: hex }));
  }
}

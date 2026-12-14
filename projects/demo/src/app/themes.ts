export interface ColorField {
  group: 'coachmark' | 'spotlight';
  label: string;
  hint: string;
  cssVar: string;
}

export interface DemoTheme {
  id: string;
  name: string;
  description: string;
  /** Main colour; becomes --lume-color-rgb. */
  primary: string;
  /** A full palette: every colour variable has a value. */
  vars: Record<string, string>;
}

export const COLOR_FIELDS: ColorField[] = [
  { group: 'coachmark', label: 'Text', hint: 'Header and body', cssVar: '--lume-coachmark-text-color' },
  { group: 'coachmark', label: 'Button', hint: 'Next / Done background', cssVar: '--lume-coachmark-button-bg' },
  { group: 'coachmark', label: 'Button text', hint: 'Next / Done label', cssVar: '--lume-coachmark-button-color' },
  { group: 'coachmark', label: 'Skip button', hint: 'Label and border', cssVar: '--lume-coachmark-button-outline-color' },
  { group: 'coachmark', label: 'Circle 1', hint: 'Behind the icon', cssVar: '--lume-coachmark-icon-bg' },
  { group: 'coachmark', label: 'Icon', hint: 'Icon colour', cssVar: '--lume-coachmark-icon-color' },
  { group: 'coachmark', label: 'Circle 2', hint: 'Soft blurred circle', cssVar: '--lume-coachmark-soft-color' },
  { group: 'coachmark', label: 'Ring', hint: 'When ring size is on', cssVar: '--lume-coachmark-ring-color' },
  { group: 'coachmark', label: 'Backdrop', hint: 'Expanding circle', cssVar: '--lume-coachmark-backdrop' },
  { group: 'coachmark', label: 'Page dim', hint: 'Whole-page tint', cssVar: '--lume-coachmark-dim' },
  { group: 'spotlight', label: 'Circle 1', hint: 'Behind the element', cssVar: '--lume-spotlight-bg' },
  { group: 'spotlight', label: 'Circle 2', hint: 'Halo fill', cssVar: '--lume-spotlight-halo-color' },
  { group: 'spotlight', label: 'Halo edge', hint: 'Halo outer ring', cssVar: '--lume-spotlight-halo-border-color' },
];

export const THEMES: DemoTheme[] = [
  {
    id: 'indigo',
    name: 'Indigo',
    description: 'Calm and modern. A safe default for most products.',
    primary: '#4f46e5',
    vars: {
      '--lume-coachmark-text-color': '#ffffff',
      '--lume-coachmark-button-bg': '#ffffff',
      '--lume-coachmark-button-color': '#4338ca',
      '--lume-coachmark-button-outline-color': '#e0e7ff',
      '--lume-coachmark-icon-bg': '#ffffff',
      '--lume-coachmark-icon-color': '#312e81',
      '--lume-coachmark-soft-color': '#6366f180',
      '--lume-coachmark-ring-color': '#4f46e5e6',
      '--lume-coachmark-backdrop': '#1e1b4bb3',
      '--lume-coachmark-dim': '#0f172a33',
      '--lume-spotlight-bg': '#ffffff',
      '--lume-spotlight-halo-color': '#6366f199',
      '--lume-spotlight-halo-border-color': '#a5b4fc66',
    },
  },
  {
    id: 'jade',
    name: 'Jade',
    description: 'Deep teal and mint. Fresh, trustworthy, finance-friendly.',
    primary: '#0f766e',
    vars: {
      '--lume-coachmark-text-color': '#f0fdfa',
      '--lume-coachmark-button-bg': '#f0fdfa',
      '--lume-coachmark-button-color': '#0f766e',
      '--lume-coachmark-button-outline-color': '#99f6e4',
      '--lume-coachmark-icon-bg': '#ffffff',
      '--lume-coachmark-icon-color': '#134e4a',
      '--lume-coachmark-soft-color': '#14b8a680',
      '--lume-coachmark-ring-color': '#0f766ee6',
      '--lume-coachmark-backdrop': '#042f2eb3',
      '--lume-coachmark-dim': '#0f172a33',
      '--lume-spotlight-bg': '#ffffff',
      '--lume-spotlight-halo-color': '#14b8a699',
      '--lume-spotlight-halo-border-color': '#5eead466',
    },
  },
  {
    id: 'noir',
    name: 'Noir',
    description: 'Onyx with champagne gold. Premium and high-contrast.',
    primary: '#c8a45c',
    vars: {
      '--lume-coachmark-text-color': '#faf7f0',
      '--lume-coachmark-button-bg': '#c8a45c',
      '--lume-coachmark-button-color': '#111111',
      '--lume-coachmark-button-outline-color': '#faf7f0',
      '--lume-coachmark-icon-bg': '#111111',
      '--lume-coachmark-icon-color': '#c8a45c',
      '--lume-coachmark-soft-color': '#c8a45c66',
      '--lume-coachmark-ring-color': '#111111e6',
      '--lume-coachmark-backdrop': '#0a0a0acc',
      '--lume-coachmark-dim': '#00000040',
      '--lume-spotlight-bg': '#fffdf7',
      '--lume-spotlight-halo-color': '#c8a45c99',
      '--lume-spotlight-halo-border-color': '#c8a45c33',
    },
  },
];

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/** '#abc' / 'abc' / '#aabbccdd' → '#aabbcc' / '#aabbccdd' (lower case); null if not hex. */
export function normalizeHex(value: string): string | null {
  const v = value.trim();
  if (!HEX.test(v)) return null;
  let h = v.replace('#', '').toLowerCase();
  if (h.length <= 4) h = [...h].map(c => c + c).join('');
  return '#' + h;
}

export function hexToRgbTriplet(hex: string): string {
  const n = parseInt(hex.slice(1, 7), 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

/** Lit une variable CSS sur :root (suit le mode sombre). */
export function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function parseHex(color: string): [number, number, number] | null {
  const hex = color.replace('#', '');
  const full =
    hex.length === 3
      ? hex
          .split('')
          .map((c) => c + c)
          .join('')
      : hex;
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
}

/** Mélange deux couleurs hexadécimales : `weight` = part de `a` (0 à 1). */
export function mix(a: string, b: string, weight: number): string {
  const ca = parseHex(a);
  const cb = parseHex(b);
  if (!ca || !cb) return a;
  const channels = ca.map((v, i) => Math.round(v * weight + (cb[i] ?? 0) * (1 - weight)));
  return `#${channels.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function prefersDark(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface MapPalette {
  dark: boolean;
  paper: string;
  sheet: string;
  ink: string;
  muted: string;
  rule: string;
  line: string;
  parcours: string;
  water: string;
  waterLine: string;
  waterLabel: string;
  green: string;
  urban: string;
  building: string;
  road: string;
  roadMinor: string;
  roadCasing: string;
  boundary: string;
}

/** Palette du fond de carte, dérivée des tokens CSS au moment de l'appel. */
export function readPalette(): MapPalette {
  const paper = cssVar('--paper');
  const sheet = cssVar('--sheet');
  const ink = cssVar('--ink');
  const muted = cssVar('--muted');
  const rule = cssVar('--rule');
  const hydro = cssVar('--hydro');
  return {
    dark: prefersDark(),
    paper,
    sheet,
    ink,
    muted,
    rule,
    line: cssVar('--line'),
    parcours: cssVar('--c-parcours'),
    water: mix(hydro, paper, 0.16),
    waterLine: mix(hydro, paper, 0.3),
    waterLabel: mix(hydro, muted, 0.5),
    green: mix(cssVar('--c-savoirs'), paper, 0.07),
    urban: mix(ink, paper, 0.03),
    building: mix(ink, paper, 0.07),
    road: sheet,
    roadMinor: mix(rule, paper, 0.6),
    roadCasing: rule,
    boundary: mix(muted, paper, 0.45),
  };
}

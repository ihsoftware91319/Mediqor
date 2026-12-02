// Theme presets and helpers. The active theme is stored in Settings (key "theme")
// and turned into CSS variables that the whole public site uses.

export type ThemeSettings = {
  preset: string;
  customDark: string;
  customAccent: string;
  fonts: string;
  radius: 'sharp' | 'rounded' | 'soft';
  buttons: 'rounded' | 'pill' | 'square';
  heroLayout: 'dashboard' | 'form' | 'image';
  heroTone: 'dark' | 'light';
  showTopbar: boolean;
};

export const defaultTheme: ThemeSettings = {
  preset: 'navy-teal',
  customDark: '#0b2545',
  customAccent: '#14b8a6',
  fonts: 'modern',
  radius: 'rounded',
  buttons: 'rounded',
  heroLayout: 'dashboard',
  heroTone: 'dark',
  showTopbar: true,
};

type Palette = { name: string; description: string; d950: string; d900: string; d800: string; d700: string; a600: string; a500: string; a400: string; a50: string; ink: string };

export const presets: Record<string, Palette> = {
  'navy-teal': { name: 'Navy & Teal', description: 'Trust and health. The classic healthcare look.', d950: '#061a33', d900: '#0b2545', d800: '#13315c', d700: '#1d4477', a600: '#0d9488', a500: '#14b8a6', a400: '#2dd4bf', a50: '#ecfdf9', ink: '#061a33' },
  'corporate-blue': { name: 'Corporate Blue', description: 'Crisp, corporate and finance-focused.', d950: '#081530', d900: '#0d2350', d800: '#14336f', d700: '#1d4590', a600: '#1d4ed8', a500: '#2563eb', a400: '#60a5fa', a50: '#eff6ff', ink: '#ffffff' },
  'emerald-gold': { name: 'Emerald & Gold', description: 'Distinctive, premium and calm.', d950: '#03241c', d900: '#053b2e', d800: '#08513f', d700: '#0b6650', a600: '#b8860b', a500: '#d4a52c', a400: '#f0c75e', a50: '#fdf7e6', ink: '#03241c' },
  'indigo-cyan': { name: 'Indigo & Cyan', description: 'Modern and tech-forward.', d950: '#14123a', d900: '#1e1b4b', d800: '#2e2a74', d700: '#3c3796', a600: '#0891b2', a500: '#06b6d4', a400: '#22d3ee', a50: '#ecfeff', ink: '#14123a' },
  'midnight-sky': { name: 'Midnight & Sky', description: 'Clean, light and approachable.', d950: '#070d1c', d900: '#0e1830', d800: '#182647', d700: '#23365f', a600: '#0284c7', a500: '#0ea5e9', a400: '#38bdf8', a50: '#f0f9ff', ink: '#070d1c' },
  'charcoal-coral': { name: 'Charcoal & Coral', description: 'Warm, confident and memorable.', d950: '#0b0f17', d900: '#141a24', d800: '#232b38', d700: '#343e4e', a600: '#dc4a32', a500: '#f2674e', a400: '#ff8c74', a50: '#fff1ed', ink: '#0b0f17' },
  'burgundy-sand': { name: 'Burgundy & Sand', description: 'Established, classic and trustworthy.', d950: '#22060f', d900: '#3b0b1c', d800: '#55122a', d700: '#6e1a38', a600: '#b07d3c', a500: '#c9975a', a400: '#e0b886', a50: '#fbf4ea', ink: '#22060f' },
};

export const fontPairs: Record<string, { name: string; display: string; body: string; sample: string }> = {
  modern: { name: 'Modern', display: "'Plus Jakarta Sans'", body: "'Inter Variable', 'Inter'", sample: 'Plus Jakarta Sans + Inter' },
  classic: { name: 'Classic', display: "'Source Serif 4 Variable', Georgia", body: "'Inter Variable', 'Inter'", sample: 'Source Serif + Inter' },
  geometric: { name: 'Geometric', display: "'Manrope Variable'", body: "'Manrope Variable'", sample: 'Manrope' },
  friendly: { name: 'Friendly', display: "'DM Sans Variable'", body: "'DM Sans Variable'", sample: 'DM Sans' },
  corporate: { name: 'Corporate', display: "'IBM Plex Sans'", body: "'IBM Plex Sans'", sample: 'IBM Plex Sans' },
};

const radii = { sharp: ['4px', '6px', '10px'], rounded: ['8px', '14px', '22px'], soft: ['12px', '20px', '30px'] };
const btnRadii = { square: '6px', rounded: '10px', pill: '999px' };

const isHex = (s: string) => /^#[0-9a-f]{6}$/i.test(s);

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function hex([r, g, b]: number[]) {
  return '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
}
/** Mix color a with color b; t = share of b (0..1). */
export function mix(a: string, b: string, t: number) {
  const A = rgb(a), B = rgb(b);
  return hex(A.map((v, i) => v + (B[i] - v) * t));
}
function luminance(c: string) {
  const [r, g, b] = rgb(c).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

export function resolvePalette(t: ThemeSettings): Palette {
  if (t.preset !== 'custom') return presets[t.preset] || presets['navy-teal'];
  const d = isHex(t.customDark) ? t.customDark : '#0b2545';
  const a = isHex(t.customAccent) ? t.customAccent : '#14b8a6';
  return {
    name: 'Custom', description: '',
    d950: mix(d, '#000000', 0.35), d900: d, d800: mix(d, '#ffffff', 0.1), d700: mix(d, '#ffffff', 0.2),
    a600: mix(a, '#000000', 0.15), a500: a, a400: mix(a, '#ffffff', 0.3), a50: mix(a, '#ffffff', 0.92),
    ink: contrast(a, '#ffffff') >= contrast(a, mix(d, '#000000', 0.35)) ? '#ffffff' : mix(d, '#000000', 0.35),
  };
}

/** CSS custom properties for the public site. */
export function themeCss(t: ThemeSettings): string {
  const p = resolvePalette(t);
  const f = fontPairs[t.fonts] || fontPairs.modern;
  const r = radii[t.radius] || radii.rounded;
  // Accent used for text/icons on white must be dark enough to read.
  const accentText = contrast(p.a600, '#ffffff') >= 3 ? p.a600 : mix(p.a600, '#000000', 0.3);
  const vars: Record<string, string> = {
    '--navy-950': p.d950, '--navy-900': p.d900, '--navy-800': p.d800, '--navy-700': p.d700,
    '--teal-600': accentText, '--teal-500': p.a500, '--teal-400': p.a400, '--teal-50': p.a50,
    '--blue-50': mix(p.d700, '#ffffff', 0.92),
    '--accent-ink': p.ink,
    '--on-dark': mix(p.d900, '#ffffff', 0.82),
    '--on-dark-2': mix(p.d900, '#ffffff', 0.72),
    '--on-dark-3': mix(p.d900, '#ffffff', 0.58),
    '--font': `${f.body}, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`,
    '--font-display': `${f.display}, ${f.body}, system-ui, sans-serif`,
    '--radius-sm': r[0], '--radius': r[1], '--radius-lg': r[2],
    '--btn-radius': btnRadii[t.buttons] || btnRadii.rounded,
  };
  return `:root{${Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(';')}}`;
}

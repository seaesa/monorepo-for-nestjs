/**
 * THE design tokens of the product — web and mobile both read from here.
 * Style: shadcn "vega" (neutral base). Colors are oklch, as shadcn ships them.
 *
 * After editing: `pnpm --filter @repo/theme build` (turbo does it before dev/build).
 * Every key becomes a Tailwind color: `primaryForeground` → `bg-primary-foreground`.
 * For ReUI, a state's `…Foreground` is its text on its own pale tint (`success-light`), not on the solid.
 */

const light = {
  background: 'oklch(1 0 0)',
  foreground: 'oklch(0.145 0 0)',
  card: 'oklch(1 0 0)',
  cardForeground: 'oklch(0.145 0 0)',
  popover: 'oklch(1 0 0)',
  popoverForeground: 'oklch(0.145 0 0)',
  primary: 'oklch(0.205 0 0)',
  primaryForeground: 'oklch(0.985 0 0)',
  secondary: 'oklch(0.97 0 0)',
  secondaryForeground: 'oklch(0.205 0 0)',
  muted: 'oklch(0.97 0 0)',
  mutedForeground: 'oklch(0.556 0 0)',
  accent: 'oklch(0.97 0 0)',
  accentForeground: 'oklch(0.205 0 0)',
  destructive: 'oklch(0.577 0.245 27.325)',
  destructiveForeground: 'oklch(0.577 0.245 27.325)',
  border: 'oklch(0.922 0 0)',
  input: 'oklch(0.922 0 0)',
  ring: 'oklch(0.708 0 0)',
  chart1: 'oklch(0.87 0 0)',
  chart2: 'oklch(0.556 0 0)',
  chart3: 'oklch(0.439 0 0)',
  chart4: 'oklch(0.371 0 0)',
  chart5: 'oklch(0.269 0 0)',
  sidebar: 'oklch(0.985 0 0)',
  sidebarForeground: 'oklch(0.145 0 0)',
  sidebarPrimary: 'oklch(0.205 0 0)',
  sidebarPrimaryForeground: 'oklch(0.985 0 0)',
  sidebarAccent: 'oklch(0.97 0 0)',
  sidebarAccentForeground: 'oklch(0.205 0 0)',
  sidebarBorder: 'oklch(0.922 0 0)',
  sidebarRing: 'oklch(0.708 0 0)',
  success: 'oklch(0.56 0.15 150)',
  successForeground: 'oklch(0.56 0.15 150)',
  warning: 'oklch(0.6 0.15 60)',
  warningForeground: 'oklch(0.6 0.15 60)',
  info: 'oklch(0.55 0.18 255)',
  infoForeground: 'oklch(0.55 0.18 255)',
  invert: 'oklch(0.205 0 0)',
  invertForeground: 'oklch(0.985 0 0)',
};

export type ColorToken = keyof typeof light;

const dark: Record<ColorToken, string> = {
  background: 'oklch(0.145 0 0)',
  foreground: 'oklch(0.985 0 0)',
  card: 'oklch(0.205 0 0)',
  cardForeground: 'oklch(0.985 0 0)',
  popover: 'oklch(0.205 0 0)',
  popoverForeground: 'oklch(0.985 0 0)',
  primary: 'oklch(0.922 0 0)',
  primaryForeground: 'oklch(0.205 0 0)',
  secondary: 'oklch(0.269 0 0)',
  secondaryForeground: 'oklch(0.985 0 0)',
  muted: 'oklch(0.269 0 0)',
  mutedForeground: 'oklch(0.708 0 0)',
  accent: 'oklch(0.269 0 0)',
  accentForeground: 'oklch(0.985 0 0)',
  destructive: 'oklch(0.704 0.191 22.216)',
  destructiveForeground: 'oklch(0.704 0.191 22.216)',
  border: 'oklch(1 0 0 / 10%)',
  input: 'oklch(1 0 0 / 15%)',
  ring: 'oklch(0.556 0 0)',
  chart1: 'oklch(0.87 0 0)',
  chart2: 'oklch(0.556 0 0)',
  chart3: 'oklch(0.439 0 0)',
  chart4: 'oklch(0.371 0 0)',
  chart5: 'oklch(0.269 0 0)',
  sidebar: 'oklch(0.205 0 0)',
  sidebarForeground: 'oklch(0.985 0 0)',
  sidebarPrimary: 'oklch(0.488 0.243 264.376)',
  sidebarPrimaryForeground: 'oklch(0.985 0 0)',
  sidebarAccent: 'oklch(0.269 0 0)',
  sidebarAccentForeground: 'oklch(0.985 0 0)',
  sidebarBorder: 'oklch(1 0 0 / 10%)',
  sidebarRing: 'oklch(0.556 0 0)',
  success: 'oklch(0.74 0.16 150)',
  successForeground: 'oklch(0.74 0.16 150)',
  warning: 'oklch(0.8 0.15 75)',
  warningForeground: 'oklch(0.8 0.15 75)',
  info: 'oklch(0.72 0.14 250)',
  infoForeground: 'oklch(0.72 0.14 250)',
  invert: 'oklch(0.371 0 0)',
  invertForeground: 'oklch(0.985 0 0)',
};

export const colors = { light, dark: dark as typeof light } as const;

export type ColorScheme = keyof typeof colors;

/** Base radius; the scale (`rounded-sm` … `rounded-4xl`) is derived from it identically on both platforms. */
export const radius = '0.625rem';

export const radiusScale = {
  sm: 0.6,
  md: 0.8,
  lg: 1,
  xl: 1.4,
  '2xl': 1.8,
  '3xl': 2.2,
  '4xl': 2.6,
} as const;

/**
 * Font families. Web loads them with next/font (app/layout.tsx); mobile registers every weight
 * under this exact name with expo-font (src/hooks/use-app-fonts.ts).
 */
export const fonts = {
  sans: 'Be Vietnam Pro',
  mono: 'Geist Mono',
} as const;

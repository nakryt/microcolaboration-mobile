/**
 * Single source of truth for all colors in the app.
 * All components must import from here — no hardcoded hex values anywhere else.
 */

// ─── Base palette (Tailwind-aligned) ─────────────────────────────────────────
const palette = {
  // Grays
  white: '#ffffff',
  black: '#000000',
  gray100: '#f3f4f6',
  gray400: '#9ca3af',
  gray500: '#6b7280',
  gray700: '#374151',
  nearBlack: '#0f0f0f',

  // Blues
  blue400: '#60a5fa',  // dark-mode primary
  blue500: '#3b82f6',  // light-mode primary

  // Indigo
  indigo500: '#6366f1',

  // Purple (upgrade / premium)
  purple300: '#c084fc',  // dark-mode purple accent
  purple600: '#9333ea',  // light-mode purple accent

  // Brand-specific
  googleBlue: '#4285F4',
  linkBlue: '#0a7ea4',

  // Dark UI
  darkBorder: '#1f1f1f',
  gray900: '#1f2937',
} as const;

// ─── Semantic tokens ──────────────────────────────────────────────────────────

/** Icon colors that adapt to color scheme */
export const iconColors = {
  /** Blue icon — light mode */
  primaryLight: palette.blue500,
  /** Blue icon — dark mode */
  primaryDark: palette.blue400,
  /** Muted gray icon (same in both modes) */
  muted: palette.gray400,
  /** Spinner / loading indicator */
  spinner: palette.gray500,
} as const;

/** Placeholder text color for all TextInput components */
export const placeholderColor = palette.gray400;

/** Shadow color for card elevation */
export const shadowColor = palette.black;

/** Tab bar colors */
export const tabColors = {
  active: palette.indigo500,
  inactiveDark: palette.gray500,
  inactiveLight: palette.gray400,
  backgroundDark: palette.nearBlack,
  backgroundLight: palette.white,
  borderDark: palette.darkBorder,
  borderLight: palette.gray100,
} as const;

/** Button icon/text colors */
export const buttonColors = {
  secondaryText: palette.gray700,
  primaryText: palette.white,
} as const;

/** Brand / external service colors */
export const brandColors = {
  google: palette.googleBlue,
  link: palette.linkBlue,
  primary: palette.indigo500,
} as const;

/** Upgrade / premium gating colors */
export const upgradeColors = {
  /** Lock icon — light mode */
  iconLight: palette.purple600,
  /** Lock icon — dark mode */
  iconDark: palette.purple300,
} as const;

/** Chart colors */
export const chartColors = {
  lineIncoming: palette.indigo500,
  lineOutgoing: palette.blue500,
  axisLight: palette.gray400,
  axisDark: palette.gray500,
  gridLight: palette.gray100,
  gridDark: palette.gray900,
} as const;

// TableBridge design system: dark surfaces + neon green accent (carried over from R1 wireframes).
// Contrast targets WCAG 2.1 AA (4.5:1 for body text). Verify with a checker before the report.

export const colors = {
  bg: '#0B0F0C',
  surface: '#151B17',
  surfaceRaised: '#1E2621',
  border: '#2C3730',
  text: '#F2F5F3',
  textMuted: '#A9B5AD',
  accent: '#B8F33A', // primary action, text on it must be `onAccent`
  onAccent: '#0B0F0C',
  accentSoft: '#22301A',
  warning: '#FFB547',
  danger: '#FF6B6B',
  dangerSoft: '#3A1E1E',
  info: '#6FC3FF',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 12, lg: 18, pill: 999 } as const;

export const font = {
  // Sizes kept large for one-handed use and low-literacy readability.
  title: 26,
  heading: 20,
  body: 16,
  small: 14,
  tiny: 12,
} as const;

/** Minimum touch target (dp/px), per WCAG 2.5.5 / platform guidance. */
export const TOUCH_MIN = 48;

/** Logical phone viewport used by the web PhoneFrame. */
export const PHONE = { width: 390, height: 844 } as const;

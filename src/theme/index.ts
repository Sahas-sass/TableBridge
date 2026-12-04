// TableBridge design system: white screens, deep green for structure and actions, lime only on green.
// Lime on white is too faint to read, so anything tappable on white is deep green.
// Contrast targets WCAG 2.1 AA (4.5:1 for text). Verify with a checker before the report.

export const colors = {
  bg: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceRaised: '#F2F7F4',
  border: '#DFE9E3',
  text: '#10231B',
  textMuted: '#52645B',
  accent: '#0B5A43', // deep green: actions and highlights on white
  accentDeep: '#063B2D', // end of the header gradient
  onAccent: '#FFFFFF',
  onAccentMuted: '#CBE5D9',
  accentSoft: '#E4F5EC', // mint: icon circles, highlighted cards
  lime: '#A9F04B', // main action on green only, text on it must be `text`
  stage: '#A9DFCE', // page behind the demo phones
  warning: '#8A5200',
  danger: '#B3261E',
  dangerSoft: '#FDEDEB',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 10, md: 16, lg: 26, pill: 999 } as const;

export const fontFamily = 'Figtree';

export const font = {
  // Sizes kept large for one-handed use and low-literacy readability.
  display: 34,
  title: 26,
  heading: 20,
  body: 16,
  small: 14,
  tiny: 12,
} as const;

/** Minimum touch target (dp/px), per WCAG 2.5.5 / platform guidance. */
export const TOUCH_MIN = 48;

/** Logical phone viewport used by the demo phones (src/demo/DemoStage.tsx). */
export const PHONE = { width: 390, height: 844 } as const;

/** Header style shared by every navigation stack. */
export const stackOptions = {
  headerStyle: { backgroundColor: colors.bg },
  headerTintColor: colors.text,
  headerTitleStyle: { fontFamily, fontWeight: '700' },
  contentStyle: { backgroundColor: colors.bg },
  headerShadowVisible: false,
} as const;

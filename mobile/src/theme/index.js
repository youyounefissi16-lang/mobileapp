export const colors = {
  background: '#f7f5fb',
  surface: '#ffffff',
  surfaceAlt: '#f1ecf8',
  text: '#08060d',
  muted: '#6b6375',
  border: '#e5e4e7',
  accent: '#aa3bff',
  accentDark: '#7c1fd1',
  accentSoft: '#f3e8ff',
  success: '#15803d',
  successSoft: '#dcfce7',
  warning: '#b45309',
  warningSoft: '#fef3c7',
  danger: '#dc2626',
  dangerSoft: '#fee2e2',
  star: '#f59e0b',
  white: '#ffffff',
  black: '#000000',
  overlay: 'rgba(8, 6, 13, 0.45)',
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
}

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 26,
  pill: 999,
}

export const shadow = {
  card: {
    shadowColor: '#3b0764',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  floating: {
    shadowColor: '#3b0764',
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
}

export const typography = {
  title: { fontSize: 26, fontWeight: '800', color: colors.text, letterSpacing: -0.5 },
  h2: { fontSize: 20, fontWeight: '800', color: colors.text, letterSpacing: -0.3 },
  h3: { fontSize: 16, fontWeight: '700', color: colors.text },
  body: { fontSize: 15, color: colors.text, lineHeight: 22 },
  small: { fontSize: 13, color: colors.muted, lineHeight: 19 },
  tiny: { fontSize: 11, color: colors.muted, fontWeight: '700', letterSpacing: 0.6 },
}

export const CATEGORY_META = {
  electronics: { emoji: '🎧', gradient: ['#e0e7ff', '#ede9fe'] },
  fashion: { emoji: '👕', gradient: ['#e2e8f0', '#f1f5f9'] },
  home: { emoji: '🏠', gradient: ['#fef9c3', '#fefce8'] },
  sports: { emoji: '⚽', gradient: ['#dcfce7', '#f0fdf4'] },
  beauty: { emoji: '💄', gradient: ['#fae8ff', '#f5d0fe'] },
  books: { emoji: '📚', gradient: ['#ede9fe', '#f5f3ff'] },
}

export const DEFAULT_CATEGORY_META = {
  emoji: '📦',
  gradient: ['#ece9f3', '#f7f5fb'],
}

export const CATEGORY_CHOICES = [
  'electronics',
  'fashion',
  'home',
  'sports',
  'beauty',
  'books',
]

export const theme = { colors, spacing, radius, shadow, typography }
export default theme

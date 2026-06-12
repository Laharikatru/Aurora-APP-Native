export const Colors = {
  // Core palette
  background: '#0A0A14',
  surface: '#12121F',
  surfaceElevated: '#1A1A2E',
  card: '#16162A',
  cardBorder: '#252540',

  // Brand
  primary: '#7B6EF6',
  primaryLight: '#9B8FF8',
  primaryDark: '#5B4ED6',
  primaryGlow: 'rgba(123, 110, 246, 0.15)',

  // Accents
  accentCyan: '#4ECDC4',
  accentCyanGlow: 'rgba(78, 205, 196, 0.15)',
  accentAmber: '#FFB347',
  accentAmberGlow: 'rgba(255, 179, 71, 0.15)',
  accentRose: '#FF6B9D',
  accentRoseGlow: 'rgba(255, 107, 157, 0.15)',
  accentGreen: '#4CAF7D',
  accentGreenGlow: 'rgba(76, 175, 125, 0.15)',

  // Text
  textPrimary: '#F0EFF8',
  textSecondary: '#9896B0',
  textMuted: '#5C5A75',
  textInverse: '#0A0A14',

  // Semantic
  success: '#4CAF7D',
  warning: '#FFB347',
  error: '#FF6B6B',
  info: '#4ECDC4',

  // Gradients (used as array)
  gradientPrimary: ['#7B6EF6', '#4ECDC4'],
  gradientAurora: ['#7B6EF6', '#FF6B9D', '#4ECDC4'],
  gradientSleep: ['#2D1B69', '#1a1a3e'],
  gradientHydration: ['#1a3a4a', '#0D2137'],
  gradientWarm: ['#3D2314', '#1a1a14'],

  // Misc
  overlay: 'rgba(10, 10, 20, 0.85)',
  white: '#FFFFFF',
  transparent: 'transparent',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  full: 9999,
};

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 30,
  display: 38,
};

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};

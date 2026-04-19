// ============================================
// AutoApply — Design System & Theme
// ============================================

export const Colors = {
  // Background
  background: '#0A0E1A',
  surface: '#141B2D',
  surfaceLight: '#1E2740',
  surfaceElevated: '#253352',

  // Primary
  primary: '#6C63FF',
  primaryLight: '#8B83FF',
  primaryDark: '#4F46E5',
  primaryMuted: 'rgba(108, 99, 255, 0.15)',

  // Secondary / Accent
  secondary: '#00D9FF',
  secondaryLight: '#67E8F9',
  secondaryMuted: 'rgba(0, 217, 255, 0.15)',

  // Status
  success: '#00E676',
  successMuted: 'rgba(0, 230, 118, 0.15)',
  warning: '#FFB74D',
  warningMuted: 'rgba(255, 183, 77, 0.15)',
  danger: '#FF5252',
  dangerMuted: 'rgba(255, 82, 82, 0.15)',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#8892B0',
  textMuted: '#5A6380',
  textInverse: '#0A0E1A',

  // Border
  border: '#253352',
  borderLight: '#1E2740',

  // Gradient endpoints
  gradientStart: '#6C63FF',
  gradientEnd: '#00D9FF',

  // Overlay
  overlay: 'rgba(10, 14, 26, 0.7)',
  glassBg: 'rgba(20, 27, 45, 0.85)',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 48,
  '5xl': 64,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const Typography = {
  fontFamily: 'Inter',
  sizes: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    hero: 48,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.7,
  },
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  glow: {
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
};

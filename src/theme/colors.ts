export const lightColors = {
  background: '#F5F7FA',
  authBackground: '#E0F2FE',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF2F6',
  primary: '#0F172A',
  heroBanner: '#0F172A',
  accent: '#0D9488',
  accentSoft: '#CCFBF1',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  warning: '#D97706',
  success: '#16A34A',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  textInverse: '#FFFFFF',
  border: '#CBD5E1',
  borderLight: '#E2E8F0',
  shadow: '#0F172A',
  overlay: 'rgba(15, 23, 42, 0.25)',
} as const;

export const darkColors = {
  background: '#0B1120',
  authBackground: '#0F172A',
  surface: '#162033',
  surfaceAlt: '#1E293B',
  primary: '#F8FAFC',
  heroBanner: '#0F172A',
  accent: '#14B8A6',
  accentSoft: '#134E4A',
  danger: '#F87171',
  dangerSoft: '#450A0A',
  warning: '#FBBF24',
  success: '#4ADE80',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  textInverse: '#FFFFFF',
  border: '#334155',
  borderLight: '#1E293B',
  shadow: '#000000',
  overlay: 'rgba(0, 0, 0, 0.55)',
} as const;

export type ThemeColors = {
  [K in keyof typeof lightColors]: string;
};

export type ThemeMode = 'light' | 'dark';

export const colors = lightColors;

export type ColorToken = keyof typeof lightColors;

export const colors = {
  background: '#F5F7FA',
  authBackground: '#E0F2FE',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF2F6',
  primary: '#0F172A',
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

export type ColorToken = keyof typeof colors;


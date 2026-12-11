export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

/** Minimum accessible touch target size (48 dp / >= 44 pt) */
export const touchTarget = 48;

/** Responsive layout breakpoints and max widths across phone & tablet screens */
export const layout = {
  tabletBreakpoint: 700,
  authMaxWidth: 480,
  contentMaxWidth: 720,
} as const;


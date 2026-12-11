import { colors } from './colors';
import { layout, radii, spacing, touchTarget } from './spacing';
import { typography } from './typography';

export { colors, layout, radii, spacing, touchTarget, typography };

export const theme = {
  colors,
  spacing,
  radii,
  touchTarget,
  layout,
  typography,
} as const;


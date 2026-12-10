import { colors } from './colors';
import { radii, spacing, touchTarget } from './spacing';
import { typography } from './typography';

export { colors, radii, spacing, touchTarget, typography };

export const theme = {
  colors,
  spacing,
  radii,
  touchTarget,
  typography,
} as const;


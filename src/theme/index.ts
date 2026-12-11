import {
  colors,
  darkColors,
  lightColors,
  ThemeColors,
  ThemeMode,
} from './colors';
import { layout, radii, spacing, touchTarget } from './spacing';
import { ThemeProvider, useTheme } from './ThemeContext';
import { typography } from './typography';

export {
  colors,
  darkColors,
  layout,
  lightColors,
  radii,
  spacing,
  ThemeProvider,
  touchTarget,
  typography,
  useTheme,
};
export type { ThemeColors, ThemeMode };

export const theme = {
  colors,
  spacing,
  radii,
  touchTarget,
  layout,
  typography,
} as const;

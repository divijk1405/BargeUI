// Public entry point for bargeui.
// Component exports are added per-commit as each component lands.

// Components
export {
  Button,
  type ButtonProps,
  type ButtonVariant,
  type ButtonSize,
  ButtonGroup,
  type ButtonGroupProps,
} from './components/Button';

// Theme
export { ThemeProvider, type ThemeProviderProps } from './theme/ThemeProvider';
export { useTheme } from './theme/useTheme';
export { type Theme, type ThemeContextValue } from './theme/ThemeContext';

// Hooks
export { useId } from './hooks/useId';

// Utils
export { cn, type ClassValue } from './utils/cn';

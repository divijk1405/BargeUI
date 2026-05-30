import { useContext } from 'react';
import { ThemeContext, type ThemeContextValue } from './ThemeContext';

/**
 * Access the active theme and controls.
 *
 * @throws If called outside of a `<ThemeProvider>`.
 * @returns `{ theme, setTheme, toggleTheme }`.
 */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (context === null) {
    throw new Error('useTheme must be used within a <ThemeProvider>.');
  }
  return context;
}

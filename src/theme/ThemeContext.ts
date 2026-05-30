import { createContext } from 'react';

/** The two supported color themes. */
export type Theme = 'light' | 'dark';

export interface ThemeContextValue {
  /** The currently active theme. */
  theme: Theme;
  /** Set the theme explicitly. */
  setTheme: (theme: Theme) => void;
  /** Flip between light and dark. */
  toggleTheme: () => void;
}

/**
 * Null when consumed outside a `<ThemeProvider>`. `useTheme` turns that into a
 * descriptive error rather than silently handing back a default.
 */
export const ThemeContext = createContext<ThemeContextValue | null>(null);

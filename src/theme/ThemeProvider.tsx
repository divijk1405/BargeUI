import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { ThemeContext, type Theme, type ThemeContextValue } from './ThemeContext';
import '../tokens/tokens.css';

export interface ThemeProviderProps {
  children: ReactNode;
  /**
   * Initial theme in uncontrolled mode.
   * @default 'light'
   */
  defaultTheme?: Theme;
  /**
   * Controlled theme. When provided, the provider renders this value and does
   * not manage internal state or persistence — drive it via `onThemeChange`.
   */
  theme?: Theme;
  /** Invoked with the next theme whenever a change is requested. */
  onThemeChange?: (theme: Theme) => void;
  /**
   * Where `data-theme` is applied. `'wrapper'` (default) renders a `<div>` that
   * scopes the tokens; `'root'` sets it on `document.documentElement` for
   * app-wide theming and renders no extra element.
   * @default 'wrapper'
   */
  scope?: 'wrapper' | 'root';
  /**
   * `localStorage` key used to persist the theme in uncontrolled mode. Pass
   * `null` to disable persistence.
   * @default 'bargeui-theme'
   */
  storageKey?: string | null;
  /** Class applied to the wrapper element (only in `scope="wrapper"`). */
  className?: string;
  /** Inline styles applied to the wrapper element (only in `scope="wrapper"`). */
  style?: CSSProperties;
}

function readStoredTheme(storageKey: string | null): Theme | null {
  if (!storageKey || typeof window === 'undefined') return null;
  try {
    const saved = window.localStorage.getItem(storageKey);
    return saved === 'light' || saved === 'dark' ? saved : null;
  } catch {
    // Access can throw in private-mode / sandboxed contexts; degrade silently.
    return null;
  }
}

/**
 * Provides the bargeui theme context and imports the design tokens. Scopes
 * `data-theme` to a wrapper element (default) or the document root, supports
 * controlled and uncontrolled usage, and persists uncontrolled changes to
 * `localStorage`. SSR-safe: no browser APIs are touched during render.
 */
export function ThemeProvider({
  children,
  defaultTheme = 'light',
  theme,
  onThemeChange,
  scope = 'wrapper',
  storageKey = 'bargeui-theme',
  className,
  style,
}: ThemeProviderProps): JSX.Element {
  const isControlled = theme !== undefined;

  const [storedTheme, setStoredTheme] = useState<Theme>(
    () => readStoredTheme(storageKey) ?? defaultTheme,
  );

  const currentTheme = theme ?? storedTheme;

  const setTheme = useCallback(
    (next: Theme) => {
      if (!isControlled) {
        setStoredTheme(next);
        if (storageKey && typeof window !== 'undefined') {
          try {
            window.localStorage.setItem(storageKey, next);
          } catch {
            // Ignore persistence failures (quota, private mode, etc.).
          }
        }
      }
      onThemeChange?.(next);
    },
    [isControlled, storageKey, onThemeChange],
  );

  const toggleTheme = useCallback(() => {
    setTheme(currentTheme === 'dark' ? 'light' : 'dark');
  }, [currentTheme, setTheme]);

  // App-wide theming: mirror the active theme onto <html>, restoring any prior
  // value on unmount so nested/temporary providers don't clobber the document.
  useEffect(() => {
    if (scope !== 'root' || typeof document === 'undefined') return;
    const el = document.documentElement;
    const previous = el.getAttribute('data-theme');
    el.setAttribute('data-theme', currentTheme);
    return () => {
      if (previous === null) el.removeAttribute('data-theme');
      else el.setAttribute('data-theme', previous);
    };
  }, [scope, currentTheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme: currentTheme, setTheme, toggleTheme }),
    [currentTheme, setTheme, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>
      {scope === 'root' ? (
        children
      ) : (
        <div data-theme={currentTheme} className={className} style={style}>
          {children}
        </div>
      )}
    </ThemeContext.Provider>
  );
}

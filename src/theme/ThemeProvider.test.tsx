import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from './ThemeProvider';
import { useTheme } from './useTheme';

function Controls() {
  const { theme, setTheme, toggleTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <button onClick={toggleTheme}>toggle</button>
      <button onClick={() => setTheme('dark')}>set-dark</button>
      <button onClick={() => setTheme('light')}>set-light</button>
    </div>
  );
}

const STORAGE_KEY = 'bargeui-theme';

describe('ThemeProvider', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('renders children', () => {
    render(
      <ThemeProvider>
        <p>hello</p>
      </ThemeProvider>,
    );
    expect(screen.getByText('hello')).toBeInTheDocument();
  });

  it('defaults to light and scopes data-theme on a wrapper div', () => {
    render(
      <ThemeProvider>
        <Controls />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('theme')).toHaveTextContent('light');
    expect(document.querySelector('[data-theme="light"]')).toBeInTheDocument();
  });

  it('honors defaultTheme', () => {
    render(
      <ThemeProvider defaultTheme="dark">
        <Controls />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
  });

  it('toggleTheme flips between light and dark', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <Controls />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('theme')).toHaveTextContent('light');
    await user.click(screen.getByText('toggle'));
    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
    await user.click(screen.getByText('toggle'));
    expect(screen.getByTestId('theme')).toHaveTextContent('light');
  });

  it('setTheme sets the theme and updates the wrapper attribute', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <Controls />
      </ThemeProvider>,
    );
    await user.click(screen.getByText('set-dark'));
    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
    expect(document.querySelector('[data-theme="dark"]')).toBeInTheDocument();
  });

  it('persists uncontrolled changes to localStorage', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <Controls />
      </ThemeProvider>,
    );
    await user.click(screen.getByText('set-dark'));
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe('dark');
  });

  it('initializes from a previously persisted theme', () => {
    window.localStorage.setItem(STORAGE_KEY, 'dark');
    render(
      <ThemeProvider>
        <Controls />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
  });

  it('does not persist when storageKey is null', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider storageKey={null}>
        <Controls />
      </ThemeProvider>,
    );
    await user.click(screen.getByText('set-dark'));
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('supports controlled mode without mutating internal state', async () => {
    const onThemeChange = vi.fn();
    const user = userEvent.setup();
    render(
      <ThemeProvider theme="light" onThemeChange={onThemeChange}>
        <Controls />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('theme')).toHaveTextContent('light');
    await user.click(screen.getByText('toggle'));
    // Controlled: value stays until the parent updates the prop...
    expect(screen.getByTestId('theme')).toHaveTextContent('light');
    // ...but the change request is reported.
    expect(onThemeChange).toHaveBeenCalledWith('dark');
  });

  it('applies data-theme to <html> in scope="root"', () => {
    render(
      <ThemeProvider scope="root" defaultTheme="dark">
        <Controls />
      </ThemeProvider>,
    );
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('restores the prior <html> data-theme on unmount in scope="root"', () => {
    document.documentElement.setAttribute('data-theme', 'light');
    const { unmount } = render(
      <ThemeProvider scope="root" defaultTheme="dark">
        <Controls />
      </ThemeProvider>,
    );
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    act(() => unmount());
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('useTheme throws when used outside a provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Controls />)).toThrow(/must be used within a <ThemeProvider>/);
    spy.mockRestore();
  });
});

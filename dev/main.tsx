import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, useTheme } from '../src';

// Local development playground. Not part of the published library —
// it exists only so `npm run dev` boots an interactive sandbox.

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      style={{
        padding: 'var(--bui-space-2) var(--bui-space-4)',
        borderRadius: 'var(--bui-radius-md)',
        border: '1px solid var(--bui-color-border)',
        background: 'var(--bui-color-primary)',
        color: 'var(--bui-color-primary-foreground)',
        font: 'inherit',
        cursor: 'pointer',
      }}
    >
      Toggle theme (current: {theme})
    </button>
  );
}

function Swatch({ token }: { token: string }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 'var(--bui-radius-md)',
          background: `var(${token})`,
          border: '1px solid var(--bui-color-border)',
        }}
      />
      <code style={{ fontSize: 'var(--bui-font-size-xs)' }}>{token.replace('--bui-', '')}</code>
    </div>
  );
}

function Playground() {
  return (
    <main
      style={{
        fontFamily: 'var(--bui-font-sans)',
        background: 'var(--bui-color-background)',
        color: 'var(--bui-color-foreground)',
        minHeight: '100vh',
        padding: 'var(--bui-space-8)',
      }}
    >
      <h1 style={{ fontSize: 'var(--bui-font-size-3xl)' }}>bargeui dev playground</h1>
      <p style={{ color: 'var(--bui-color-foreground-muted)' }}>
        Design tokens + ThemeProvider. Components mount here as they are built.
      </p>
      <div style={{ margin: 'var(--bui-space-6) 0' }}>
        <ThemeToggle />
      </div>
      <div style={{ display: 'flex', gap: 'var(--bui-space-4)', flexWrap: 'wrap' }}>
        <Swatch token="--bui-color-primary" />
        <Swatch token="--bui-color-success" />
        <Swatch token="--bui-color-warning" />
        <Swatch token="--bui-color-danger" />
        <Swatch token="--bui-color-info" />
        <Swatch token="--bui-color-surface" />
      </div>
    </main>
  );
}

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root not found');

createRoot(container).render(
  <StrictMode>
    <ThemeProvider>
      <Playground />
    </ThemeProvider>
  </StrictMode>,
);

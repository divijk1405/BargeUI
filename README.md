<div align="center">

# bargeui

**Production-grade, accessible, tree-shakable React component library.**

[![CI](https://github.com/divijkathuria/bargeui/actions/workflows/ci.yml/badge.svg)](https://github.com/divijkathuria/bargeui/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/bargeui.svg)](https://www.npmjs.com/package/bargeui)
[![bundle size](https://img.shields.io/bundlephobia/minzip/bargeui)](https://bundlephobia.com/package/bargeui)
[![downloads](https://img.shields.io/npm/dm/bargeui.svg)](https://www.npmjs.com/package/bargeui)
[![license](https://img.shields.io/npm/l/bargeui.svg)](./LICENSE)

</div>

bargeui is a React 18+ component library built to a production bar: **100%
TypeScript strict**, **WCAG 2.1 AA accessible**, **fully tree-shakable**, and
Storybook-driven. Every interactive component is keyboard-operable,
screen-reader announced, and passes axe-core with zero violations.

- ♿️ **Accessible by default** — WAI-ARIA APG patterns, focus management, axe-core clean.
- 🧩 **Composable** — Radix-style compound APIs (`Modal.Root`, `Tabs.Root`, `Select.Root`).
- 🌳 **Tree-shakable** — per-component subpath exports, `sideEffects: false`, <5 KB/component.
- 🎨 **Themeable** — CSS custom properties, light/dark via `ThemeProvider`.
- 📦 **Lean** — React is the only peer dep; `@floating-ui/react` the only runtime dep.
- 🟦 **Typed** — strict TypeScript, discriminated-union variant props, full JSDoc.

## Install

```bash
npm install bargeui
```

React and React DOM are peer dependencies (`^18.3` or `^19`).

## Quick start

```tsx
import { ThemeProvider, Button } from 'bargeui';
import 'bargeui/styles.css';

export function App() {
  return (
    <ThemeProvider defaultTheme="light">
      <Button variant="primary" onClick={() => alert('Hello!')}>
        Get started
      </Button>
    </ThemeProvider>
  );
}
```

Import only what you use via subpath exports for the smallest bundles:

```tsx
import { Button } from 'bargeui/button';
import { Modal } from 'bargeui/modal';
```

## Components

| Component                | Status | Highlights                                                |
| ------------------------ | ------ | --------------------------------------------------------- |
| `Button` / `ButtonGroup` | ✅     | 6 variants, 3 sizes, loading, icons, `asChild`            |
| `Input`                  | ✅     | label/helper/error, prefix/suffix, password toggle, clear |
| `Checkbox`               | ✅     | indeterminate (mixed) state                               |
| `RadioGroup` / `Radio`   | ✅     | roving tabindex, arrow-key navigation                     |
| `Switch`                 | ✅     | `role="switch"`, animated                                 |
| `Modal`                  | ✅     | portal, focus trap, scroll lock, ESC + outside-click      |
| `Tooltip`                | ✅     | 12 placements, auto-flip, hover + focus (Floating UI)     |
| `Tabs`                   | ✅     | automatic/manual activation, horizontal + vertical        |
| `Toast`                  | ✅     | `useToast()`, 5 types, pause-on-hover, 6 positions        |
| `Select`                 | ✅     | combobox, single/multi, filter, groups, type-ahead        |

Plus `ThemeProvider` / `useTheme`, and the reusable hooks `useId`,
`useFocusTrap`, `useEscapeKey`.

## Theming

bargeui ships a design-token system built entirely on CSS custom properties.
Override any token to re-skin the library — no JS props, no rebuild:

```css
:root {
  --bui-color-primary: #7c3aed;
  --bui-color-primary-hover: #6d28d9;
  --bui-radius-md: 0.5rem;
  --bui-font-sans: 'Inter', system-ui, sans-serif;
}
```

Toggle light/dark with the provider:

```tsx
import { ThemeProvider, useTheme } from 'bargeui';

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return <button onClick={toggleTheme}>Theme: {theme}</button>;
}

// Wrap your app; scope="root" applies the theme to <html> for the whole app.
<ThemeProvider scope="root">{/* … */}</ThemeProvider>;
```

Components consume semantic role tokens (`--bui-color-primary`,
`--bui-color-foreground`, …) which remap automatically between themes.

## Development

```bash
nvm use            # Node 20 LTS
npm install
npm run dev        # Vite dev playground
npm run storybook  # Storybook docs at http://localhost:6006
npm run lint       # ESLint (jsx-a11y, react-hooks, @typescript-eslint)
npm run typecheck  # tsc --noEmit (strict)
npm run test       # Vitest + React Testing Library + axe-core
npm run build      # Library build (ESM + CJS + types)
npm run size       # size-limit budgets
```

## Links

- **Storybook**: https://divijkathuria.github.io/bargeui
- **npm**: https://www.npmjs.com/package/bargeui
- **WAI-ARIA APG**: https://www.w3.org/WAI/ARIA/apg/patterns/

## Contributing

Contributions welcome — see [CONTRIBUTING.md](./CONTRIBUTING.md). Every change
must keep CI green and meet the accessibility, TypeScript, and test bar.

## License

[MIT](./LICENSE) © Divij Kathuria

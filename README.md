# bargeui

> Production-grade, accessible, tree-shakable React component library.

**bargeui** is an open-source React 18+ component library built to a production bar:
100% TypeScript strict, WCAG 2.1 AA accessible, fully tree-shakable, and
Storybook-driven.

- ♿️ **Accessible by default** — keyboard-operable, screen-reader announced, axe-core clean.
- 🧩 **Composable** — Radix-style compound APIs for complex components.
- 🌳 **Tree-shakable** — per-component subpath exports, `sideEffects: false`.
- 🎨 **Themeable** — CSS custom properties, light/dark via `ThemeProvider`.
- 📦 **Zero bloat** — React is the only peer dependency; `@floating-ui/react` the only runtime dep.
- 🟦 **Typed** — TypeScript strict mode, discriminated-union variant props.

## Status

🚧 **Pre-release.** This library is under active development. APIs may change until `v1.0.0`.

## Roadmap

| #   | Component / Feature               | Status     |
| --- | --------------------------------- | ---------- |
| 1   | Project scaffold + strict tooling | ✅ Shipped |
| 2   | Design tokens + ThemeProvider     | ✅ Shipped |
| 3   | Storybook + a11y addons           | ✅ Shipped |
| 4   | Button + ButtonGroup              | ✅ Shipped |
| 5   | Input, Checkbox, Radio, Switch    | ✅ Shipped |
| 6   | Modal / Dialog                    | ✅ Shipped |
| 7   | Tooltip                           | ✅ Shipped |
| 8   | Tabs                              | 🚧 Planned |
| 9   | Toast                             | 🚧 Planned |
| 10  | Select (combobox)                 | 🚧 Planned |
| 11  | Library build + tree-shaking      | 🚧 Planned |
| 12  | CI/CD, docs deploy, npm publish   | 🚧 Planned |

## Development

```bash
nvm use            # Node 20 LTS
npm install
npm run dev        # Vite dev server
npm run lint       # ESLint (jsx-a11y, react-hooks, @typescript-eslint)
npm run typecheck  # tsc --noEmit (strict)
npm run test       # Vitest + React Testing Library
npm run build      # Library build (Commit 11)
```

Pre-commit hooks (Husky + lint-staged) run lint, format, and type-aware checks on
staged files. Commits follow [Conventional Commits](https://www.conventionalcommits.org/).

## License

[MIT](./LICENSE) © Divij Kathuria

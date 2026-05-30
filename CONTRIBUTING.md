# Contributing to bargeui

Thanks for your interest in improving bargeui! This guide covers the workflow
and the quality bar every change is held to.

## Getting started

```bash
nvm use            # Node 20 LTS (see .nvmrc)
npm install
npm run storybook  # explore components at http://localhost:6006
```

## Development workflow

1. Create a branch off `main`.
2. Make your change. Each component lives in `src/components/<Component>/` with a
   consistent file set: `<Component>.tsx`, `.module.css`, `.test.tsx`,
   `.stories.tsx`, and `index.ts`.
3. Run the checks locally (the pre-commit hook runs lint-staged + typecheck +
   tests automatically):

   ```bash
   npm run lint
   npm run typecheck
   npm run test
   npm run build
   ```

4. Add a changeset describing your change:

   ```bash
   npx changeset
   ```

5. Open a pull request. CI must be green to merge.

## Quality bar

- **Accessibility** — keyboard-operable, screen-reader announced, and zero
  axe-core violations. Every component test includes an axe assertion; follow
  the relevant [WAI-ARIA APG pattern](https://www.w3.org/WAI/ARIA/apg/patterns/).
- **TypeScript** — strict mode, no `any`, no unjustified `@ts-ignore`.
  Discriminated unions for variant props.
- **Tests** — cover render, interactions, ARIA, and edge cases. Target ≥90%
  line coverage.
- **Tokens only** — style with the `--bui-*` design tokens; no hard-coded colors
  outside `src/tokens/`.
- **Docs** — JSDoc every public prop; add a Storybook story for every meaningful
  state.

## Commit messages

Follow [Conventional Commits](https://www.conventionalcommits.org/): `feat`,
`fix`, `chore`, `docs`, `test`, `refactor`. Keep each commit buildable.

## License

By contributing, you agree that your contributions are licensed under the
[MIT License](./LICENSE).

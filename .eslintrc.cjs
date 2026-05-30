/* eslint-env node */
module.exports = {
  root: true,
  env: {
    browser: true,
    es2022: true,
    node: true,
  },
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: { jsx: true },
  },
  settings: {
    react: { version: 'detect' },
  },
  plugins: ['@typescript-eslint', 'react', 'react-hooks', 'react-refresh', 'jsx-a11y'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react/recommended',
    'plugin:react/jsx-runtime',
    'plugin:react-hooks/recommended',
    'plugin:jsx-a11y/recommended',
    'prettier',
  ],
  rules: {
    // TypeScript's compiler handles undefined-symbol detection; `no-undef`
    // is redundant and produces false positives on type-only references.
    'no-undef': 'off',
    // The new JSX transform makes the React import unnecessary.
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',
    // Enforce the "zero any, zero unjustified suppression" bar.
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/ban-ts-comment': [
      'error',
      { 'ts-ignore': 'allow-with-description', 'ts-expect-error': 'allow-with-description' },
    ],
    '@typescript-eslint/no-unused-vars': [
      'error',
      { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
    ],
    '@typescript-eslint/consistent-type-imports': [
      'error',
      { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
    ],
    'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
  },
  overrides: [
    {
      // The dev playground is an app entry, not a fast-refresh module boundary.
      files: ['dev/**/*'],
      rules: { 'react-refresh/only-export-components': 'off' },
    },
    {
      // Stories and Storybook config export metadata objects, not just
      // components; fast-refresh boundaries don't apply.
      files: ['**/*.stories.tsx', '.storybook/**/*', 'src/foundations/**/*'],
      rules: { 'react-refresh/only-export-components': 'off' },
    },
    {
      // Vitest exposes describe/it/expect/vi as globals (config: globals: true).
      files: ['**/*.test.{ts,tsx}', 'vitest.setup.ts', 'tests/**/*'],
      globals: {
        describe: 'readonly',
        it: 'readonly',
        test: 'readonly',
        expect: 'readonly',
        vi: 'readonly',
        beforeAll: 'readonly',
        afterAll: 'readonly',
        beforeEach: 'readonly',
        afterEach: 'readonly',
      },
    },
  ],
};

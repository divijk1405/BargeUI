/// <reference types="vitest/config" />
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';

// Per-component entry points power the subpath exports (e.g. `bargeui/button`).
const entries = {
  index: 'src/index.ts',
  button: 'src/components/Button/index.ts',
  input: 'src/components/Input/index.ts',
  checkbox: 'src/components/Checkbox/index.ts',
  switch: 'src/components/Switch/index.ts',
  radio: 'src/components/Radio/index.ts',
  modal: 'src/components/Modal/index.ts',
  tooltip: 'src/components/Tooltip/index.ts',
  tabs: 'src/components/Tabs/index.ts',
  toast: 'src/components/Toast/index.ts',
  select: 'src/components/Select/index.ts',
  theme: 'src/theme/index.ts',
  hooks: 'src/hooks/index.ts',
  utils: 'src/utils/index.ts',
};

export default defineConfig({
  plugins: [
    react(),
    dts({
      entryRoot: 'src',
      include: ['src'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/**/*.stories.tsx', 'src/foundations/**'],
      // Mirror src structure under dist so subpath `types` resolve to
      // dist/components/<Name>/index.d.ts.
    }),
  ],
  build: {
    lib: {
      entry: entries,
      formats: ['es', 'cjs'],
      fileName: (format, entryName) => `${entryName}.${format === 'es' ? 'js' : 'cjs'}`,
    },
    // Emit a single extracted, minified stylesheet rather than per-chunk CSS.
    cssCodeSplit: false,
    sourcemap: true,
    rollupOptions: {
      // React and the only runtime dep are externalized: the consumer's bundler
      // resolves them (and dedupes @floating-ui across Tooltip/Select).
      external: (id) =>
        id === 'react' ||
        id === 'react-dom' ||
        id === 'react/jsx-runtime' ||
        id.startsWith('@floating-ui'),
      output: {
        // Keep React external in CJS interop and name the single CSS bundle.
        assetFileNames: (info) =>
          info.name && info.name.endsWith('.css') ? 'bargeui.css' : 'assets/[name][extname]',
      },
    },
  },
  resolve: {
    alias: { '@': resolve(__dirname, 'src') },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    css: true,
    passWithNoTests: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.stories.tsx',
        'src/**/*.test.{ts,tsx}',
        'src/**/index.ts',
        'src/index.ts',
        'src/foundations/**',
        'src/**/*.d.ts',
      ],
    },
  },
});

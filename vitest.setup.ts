import '@testing-library/jest-dom/vitest';
import { afterEach, expect } from 'vitest';
import { cleanup } from '@testing-library/react';
import { toHaveNoViolations } from 'jest-axe';

// axe-core matcher: `expect(await axe(container)).toHaveNoViolations()`.
expect.extend(toHaveNoViolations);

declare module 'vitest' {
  interface Assertion {
    toHaveNoViolations(): void;
  }
  interface AsymmetricMatchersContaining {
    toHaveNoViolations(): void;
  }
}

// Ensure the DOM is reset between tests so render() calls stay isolated.
afterEach(() => {
  cleanup();
});

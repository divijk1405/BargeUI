import * as React from 'react';

/**
 * `React.useId` shipped in React 18. Capture it once at module scope; on an
 * older React this is `undefined` and we fall back to a counter. Because the
 * reference is constant per environment, the conditional call below stays
 * consistent across every render (Rules of Hooks satisfied). The lowercase
 * name also keeps it from tripping the rules-of-hooks lint heuristic.
 */
const reactUseId = (React as { useId?: () => string }).useId;

let fallbackCounter = 0;

/**
 * SSR-safe stable id, primarily for wiring `htmlFor` / `aria-*` associations.
 *
 * Prefers React's built-in `useId` (hydration-safe); falls back to a
 * component-stable generated id on React < 18. Pass `providedId` to let a
 * consumer override the generated value.
 *
 * @param providedId - Caller-supplied id that takes precedence when present.
 * @returns A stable id string for the lifetime of the component.
 */
export function useId(providedId?: string): string {
  // Always called, so the fallback id is stable per component instance.
  const fallbackId = React.useState(() => `bui-${(fallbackCounter += 1)}`)[0];
  const reactId = reactUseId ? reactUseId() : null;
  return providedId ?? reactId ?? fallbackId;
}

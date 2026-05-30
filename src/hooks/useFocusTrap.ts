import { useEffect, type RefObject } from 'react';
import { getFocusableElements } from '../utils/focus';

export interface UseFocusTrapOptions {
  /** Whether the trap is active. */
  enabled: boolean;
  /** Focus this element first instead of the first focusable descendant. */
  initialFocusRef?: RefObject<HTMLElement>;
  /** Restore focus to the previously-focused element on deactivate. @default true */
  returnFocus?: boolean;
}

/**
 * Confine keyboard focus within `containerRef` while active: focus moves inside
 * on activate, Tab / Shift+Tab cycle within the container, and focus returns to
 * the previously-focused element on deactivate. Used by Modal.
 */
export function useFocusTrap(
  containerRef: RefObject<HTMLElement>,
  { enabled, initialFocusRef, returnFocus = true }: UseFocusTrapOptions,
): void {
  useEffect(() => {
    if (!enabled) return;
    const container = containerRef.current;
    if (!container) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;

    const focusFirst = (): void => {
      const target = initialFocusRef?.current ?? getFocusableElements(container)[0] ?? container;
      target.focus();
    };
    focusFirst();

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Tab') return;
      const focusables = getFocusableElements(container);
      if (focusables.length === 0) {
        event.preventDefault();
        container.focus();
        return;
      }
      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !container.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !container.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    container.addEventListener('keydown', handleKeyDown);
    return () => {
      container.removeEventListener('keydown', handleKeyDown);
      if (returnFocus && previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus();
      }
    };
  }, [enabled, containerRef, initialFocusRef, returnFocus]);
}

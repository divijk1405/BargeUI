import { useEffect, useRef } from 'react';

/**
 * Call `onEscape` when the Escape key is pressed (while `enabled`). The handler
 * is read from a ref, so passing an inline function does not re-subscribe the
 * listener on every render.
 *
 * @param onEscape - Invoked on Escape.
 * @param enabled - Whether the listener is active. @default true
 */
export function useEscapeKey(onEscape: (event: KeyboardEvent) => void, enabled = true): void {
  const handlerRef = useRef(onEscape);
  handlerRef.current = onEscape;

  useEffect(() => {
    if (!enabled) return;
    const listener = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') handlerRef.current(event);
    };
    document.addEventListener('keydown', listener);
    return () => document.removeEventListener('keydown', listener);
  }, [enabled]);
}

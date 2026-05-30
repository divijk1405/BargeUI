const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(',');

/**
 * Return the tabbable elements inside `container`, in DOM order. The selector
 * already excludes disabled controls and `tabindex="-1"`; elements explicitly
 * hidden from assistive tech (`aria-hidden`) are filtered out as well.
 */
export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) =>
      el.getAttribute('aria-hidden') !== 'true' && el.closest('[aria-hidden="true"]') === null,
  );
}

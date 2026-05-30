/**
 * A single class value: a string/number, a conditional (`cond && 'x'`),
 * `null`/`undefined`, or a (possibly nested) array of the same.
 */
export type ClassValue = string | number | false | null | undefined | ClassValue[];

/**
 * Combine class names, dropping falsey values. Zero-dependency, intentionally
 * tiny — no Tailwind-merge semantics, just conditional concatenation.
 *
 * @example
 * cn(styles.base, isActive && styles.active, className)
 * cn(['a', cond && 'b'], 'c')
 */
export function cn(...values: ClassValue[]): string {
  let result = '';

  for (const value of values) {
    if (!value) continue;

    const next = Array.isArray(value) ? cn(...value) : String(value);
    if (!next) continue;

    result += result ? ` ${next}` : next;
  }

  return result;
}

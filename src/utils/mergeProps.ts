import { type CSSProperties, type MutableRefObject, type Ref } from 'react';
import { cn, type ClassValue } from './cn';

type UnknownProps = Record<string, unknown>;

/** Assign a value to a callback or object ref, ignoring nullish refs. */
export function setRef<T>(ref: Ref<T> | undefined, value: T | null): void {
  if (typeof ref === 'function') {
    ref(value);
  } else if (ref) {
    (ref as MutableRefObject<T | null>).current = value;
  }
}

/** Merge multiple refs into a single callback ref. */
export function composeRefs<T>(...refs: Array<Ref<T> | undefined>): (node: T | null) => void {
  return (node) => {
    for (const ref of refs) setRef(ref, node);
  };
}

/**
 * Merge a parent component's props onto a child element's props. Event
 * handlers are composed (child runs first, then parent), `className` is
 * concatenated, `style` is shallow-merged, and any other prop on the child
 * overrides the parent.
 */
export function mergeProps(parentProps: UnknownProps, childProps: UnknownProps): UnknownProps {
  const merged: UnknownProps = { ...parentProps };

  for (const key of Object.keys(childProps)) {
    const parentValue = parentProps[key];
    const childValue = childProps[key];

    if (/^on[A-Z]/.test(key)) {
      if (typeof parentValue === 'function' && typeof childValue === 'function') {
        merged[key] = (...args: unknown[]) => {
          (childValue as (...a: unknown[]) => unknown)(...args);
          (parentValue as (...a: unknown[]) => unknown)(...args);
        };
      } else {
        merged[key] = childValue ?? parentValue;
      }
    } else if (key === 'style') {
      merged[key] = { ...(parentValue as CSSProperties), ...(childValue as CSSProperties) };
    } else if (key === 'className') {
      merged[key] = cn(parentValue as ClassValue, childValue as ClassValue);
    } else {
      merged[key] = childValue;
    }
  }

  return merged;
}

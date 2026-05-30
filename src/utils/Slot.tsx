import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { composeRefs, mergeProps } from './mergeProps';

type UnknownProps = Record<string, unknown>;
type ElementWithRef = ReactElement & { ref?: Ref<unknown> };

export interface SlotProps {
  children?: ReactNode;
}

/**
 * Renders its single child element, merging the Slot's own props onto it. This
 * is the engine behind the `asChild` pattern: it lets a component hand its
 * styling and behavior to a caller-provided element (e.g. an `<a>`) instead of
 * rendering its own DOM node.
 *
 * @throws If `children` is not exactly one valid React element.
 */
export const Slot = forwardRef<HTMLElement, SlotProps & UnknownProps>(function Slot(
  { children, ...slotProps },
  forwardedRef,
) {
  // Children.only throws for anything that isn't exactly one child; the guard
  // below additionally narrows the type to a valid element for TypeScript.
  const child = Children.only(children);
  /* c8 ignore next 3 -- unreachable: Children.only already rejects non-elements */
  if (!isValidElement(child)) {
    throw new Error('Slot expects a single React element child.');
  }

  const element = child as ElementWithRef;
  const merged = mergeProps(slotProps, element.props as UnknownProps);
  merged['ref'] = forwardedRef ? composeRefs(forwardedRef, element.ref) : element.ref;

  return cloneElement(element, merged);
});

Slot.displayName = 'Slot';

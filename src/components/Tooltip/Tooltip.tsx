import {
  cloneElement,
  isValidElement,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import {
  arrow,
  autoUpdate,
  flip,
  FloatingArrow,
  FloatingPortal,
  offset,
  shift,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions,
  useMergeRefs,
  useRole,
  type Placement,
} from '@floating-ui/react';
import { cn } from '../../utils/cn';
import styles from './Tooltip.module.css';

export type TooltipPlacement = Placement;

export interface TooltipProps {
  /** The trigger element. Cloned to receive the reference ref + interactions. */
  children: ReactElement;
  /** Tooltip content. When empty/null, the tooltip never shows. */
  content: ReactNode;
  /**
   * Preferred placement; auto-flips on overflow. One of the 12 values
   * (top/right/bottom/left optionally suffixed with -start/-end).
   * @default 'top'
   */
  placement?: TooltipPlacement;
  /** Delay before showing, in ms. @default 700 */
  openDelay?: number;
  /** Delay before hiding, in ms. @default 300 */
  closeDelay?: number;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state in uncontrolled mode. */
  defaultOpen?: boolean;
  /** Called when the open state should change. */
  onOpenChange?: (open: boolean) => void;
  /** Class applied to the floating tooltip element. */
  className?: string;
}

const ARROW_WIDTH = 10;
const ARROW_HEIGHT = 5;

/**
 * Accessible tooltip positioned with Floating UI. Shows on hover and focus,
 * hides on blur, leave, and Escape. Auto-flips to stay in the viewport, renders
 * in a portal with an arrow, and links to its trigger via `aria-describedby`
 * (handled by Floating UI's tooltip role).
 */
export function Tooltip({
  children,
  content,
  placement = 'top',
  openDelay = 700,
  closeDelay = 300,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className,
}: TooltipProps): JSX.Element {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;
  const arrowRef = useRef<SVGSVGElement>(null);

  const setOpen = (next: boolean): void => {
    if (!isControlled) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement,
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(ARROW_HEIGHT + 4),
      flip({ padding: 8 }),
      shift({ padding: 8 }),
      arrow({ element: arrowRef }),
    ],
  });

  const hover = useHover(context, {
    move: false,
    delay: { open: openDelay, close: closeDelay },
  });
  const focus = useFocus(context);
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: 'tooltip' });
  const { getReferenceProps, getFloatingProps } = useInteractions([hover, focus, dismiss, role]);

  const hasContent = content != null && content !== '';

  // Disabled trigger elements never emit pointer events; wrap them so the
  // tooltip still appears on hover.
  const childIsDisabled =
    isValidElement<{ disabled?: boolean }>(children) && children.props.disabled === true;

  const childRef = (children as ReactElement & { ref?: Ref<unknown> }).ref;
  const referenceRef = useMergeRefs([refs.setReference, childRef]);

  const reference = childIsDisabled ? (
    <span ref={refs.setReference} className={styles.disabledWrapper} {...getReferenceProps()}>
      {children}
    </span>
  ) : (
    cloneElement(children, getReferenceProps({ ref: referenceRef, ...children.props }))
  );

  return (
    <>
      {reference}
      {open && hasContent && (
        <FloatingPortal>
          <div
            ref={refs.setFloating}
            style={floatingStyles}
            className={cn(styles.tooltip, className)}
            {...getFloatingProps()}
          >
            {content}
            <FloatingArrow
              ref={arrowRef}
              context={context}
              width={ARROW_WIDTH}
              height={ARROW_HEIGHT}
              className={styles.arrow}
            />
          </div>
        </FloatingPortal>
      )}
    </>
  );
}

Tooltip.displayName = 'Tooltip';

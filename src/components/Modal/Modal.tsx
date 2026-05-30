/* eslint-disable react-refresh/only-export-components --
   Compound component: this file intentionally exports the `Modal` namespace
   object alongside its parts, which is not a fast-refresh boundary. */
import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../utils/cn';
import { Slot } from '../../utils/Slot';
import { composeRefs } from '../../utils/mergeProps';
import { useId } from '../../hooks/useId';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { ModalContext, useModalContext, type ModalContextValue } from './ModalContext';
import styles from './Modal.module.css';

/** Exit-animation duration; keep in sync with Modal.module.css. */
const EXIT_DURATION_MS = 200;

export interface ModalRootProps {
  children: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state in uncontrolled mode. @default false */
  defaultOpen?: boolean;
  /** Called whenever open should change. */
  onOpenChange?: (open: boolean) => void;
  /** Close when the overlay (outside the content) is clicked. @default true */
  closeOnOutsideClick?: boolean;
  /** Close when Escape is pressed. @default true */
  closeOnEsc?: boolean;
}

function ModalRoot({
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  closeOnOutsideClick = true,
  closeOnEsc = true,
}: ModalRootProps): JSX.Element {
  const isControlled = open !== undefined;
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = isControlled ? open : internalOpen;
  const [hasTitle, setHasTitle] = useState(false);
  const titleId = useId();

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  const value = useMemo<ModalContextValue>(
    () => ({
      open: isOpen,
      requestOpen: () => setOpen(true),
      requestClose: () => setOpen(false),
      titleId,
      hasTitle,
      setHasTitle,
      closeOnOutsideClick,
      closeOnEsc,
    }),
    [isOpen, setOpen, titleId, hasTitle, closeOnOutsideClick, closeOnEsc],
  );

  return <ModalContext.Provider value={value}>{children}</ModalContext.Provider>;
}

export interface ModalTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Merge trigger props onto the single child element. @default false */
  asChild?: boolean;
}

const ModalTrigger = forwardRef<HTMLButtonElement, ModalTriggerProps>(function ModalTrigger(
  { asChild = false, onClick, children, ...rest },
  ref,
) {
  const ctx = useModalContext('Modal.Trigger');
  const triggerProps = {
    ref,
    'aria-haspopup': 'dialog' as const,
    'aria-expanded': ctx.open,
    onClick: (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (!event.defaultPrevented) ctx.requestOpen();
    },
    ...rest,
  };

  if (asChild) {
    return <Slot {...triggerProps}>{children}</Slot>;
  }
  return (
    <button type="button" {...triggerProps}>
      {children}
    </button>
  );
});

/** Mount the content during the open phase and through the exit animation. */
function usePresence(open: boolean): boolean {
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    const timer = setTimeout(() => setMounted(false), EXIT_DURATION_MS);
    return () => clearTimeout(timer);
  }, [open]);
  return mounted;
}

export interface ModalContentProps extends HTMLAttributes<HTMLDivElement> {
  /** Accessible label when no Modal.Header is used. */
  'aria-label'?: string;
}

const ModalContent = forwardRef<HTMLDivElement, ModalContentProps>(function ModalContent(
  { className, children, ...rest },
  ref,
) {
  const ctx = useModalContext('Modal.Content');
  const present = usePresence(ctx.open);
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Gate on `present` so the trap attaches only once the content is mounted
  // (presence defers the first mount by a render).
  useFocusTrap(contentRef, { enabled: ctx.open && present });
  useEscapeKey(() => ctx.requestClose(), ctx.open && ctx.closeOnEsc);

  // Lock body scroll while open.
  useEffect(() => {
    if (!ctx.open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [ctx.open]);

  // Portal target only exists on the client.
  const [canPortal, setCanPortal] = useState(false);
  useEffect(() => setCanPortal(true), []);

  if (!canPortal || !present) return null;

  const state = ctx.open ? 'open' : 'closed';

  const handleOverlayMouseDown = (event: MouseEvent<HTMLDivElement>): void => {
    if (event.target === overlayRef.current && ctx.closeOnOutsideClick) {
      ctx.requestClose();
    }
  };

  return createPortal(
    // Backdrop dismissal is a mouse convenience; keyboard users dismiss via
    // Escape or Modal.Close, both fully supported.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      ref={overlayRef}
      className={styles.overlay}
      data-state={state}
      onMouseDown={handleOverlayMouseDown}
    >
      <div
        ref={composeRefs(ref, contentRef)}
        role="dialog"
        aria-modal="true"
        aria-labelledby={ctx.hasTitle ? ctx.titleId : undefined}
        data-state={state}
        tabIndex={-1}
        className={cn(styles.content, className)}
        {...rest}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
});

const ModalHeader = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  function ModalHeader({ className, children, ...rest }, ref) {
    const ctx = useModalContext('Modal.Header');
    useEffect(() => {
      ctx.setHasTitle(true);
      return () => ctx.setHasTitle(false);
    }, [ctx]);
    return (
      <header className={styles.header}>
        <h2 ref={ref} id={ctx.titleId} className={cn(styles.title, className)} {...rest}>
          {children}
        </h2>
      </header>
    );
  },
);

const ModalBody = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function ModalBody(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cn(styles.body, className)} {...rest} />;
});

const ModalFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function ModalFooter(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cn(styles.footer, className)} {...rest} />;
});

export interface ModalCloseProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Merge close props onto the single child element. @default false */
  asChild?: boolean;
}

const ModalClose = forwardRef<HTMLButtonElement, ModalCloseProps>(function ModalClose(
  { asChild = false, onClick, children, ...rest },
  ref,
) {
  const ctx = useModalContext('Modal.Close');
  const closeProps = {
    ref,
    onClick: (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (!event.defaultPrevented) ctx.requestClose();
    },
    ...rest,
  };

  if (asChild) {
    return <Slot {...closeProps}>{children}</Slot>;
  }
  return (
    <button type="button" {...closeProps}>
      {children}
    </button>
  );
});

ModalRoot.displayName = 'Modal.Root';
ModalTrigger.displayName = 'Modal.Trigger';
ModalContent.displayName = 'Modal.Content';
ModalHeader.displayName = 'Modal.Header';
ModalBody.displayName = 'Modal.Body';
ModalFooter.displayName = 'Modal.Footer';
ModalClose.displayName = 'Modal.Close';

/**
 * Accessible modal dialog with a compound API. Portal-rendered, focus-trapped,
 * ESC- and outside-click-closeable, with body scroll lock and
 * `role="dialog"` / `aria-modal`. Compose with `Modal.Root`, `Modal.Trigger`,
 * `Modal.Content`, `Modal.Header`, `Modal.Body`, `Modal.Footer`, `Modal.Close`.
 */
export const Modal = {
  Root: ModalRoot,
  Trigger: ModalTrigger,
  Content: ModalContent,
  Header: ModalHeader,
  Body: ModalBody,
  Footer: ModalFooter,
  Close: ModalClose,
};

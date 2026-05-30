import {
  cloneElement,
  forwardRef,
  isValidElement,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { cn } from '../../utils/cn';
import { composeRefs, mergeProps } from '../../utils/mergeProps';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'destructive' | 'link';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Visual style.
   * @default 'primary'
   */
  variant?: ButtonVariant;
  /**
   * Control height, padding, and font size.
   * @default 'md'
   */
  size?: ButtonSize;
  /**
   * Show an inline spinner, preserve the button's width, and disable it.
   * @default false
   */
  loading?: boolean;
  /** Accessible label announced while `loading`. @default 'Loading' */
  loadingLabel?: string;
  /** Element rendered before the label (decorative; `aria-hidden`). */
  iconLeft?: ReactNode;
  /** Element rendered after the label (decorative; `aria-hidden`). */
  iconRight?: ReactNode;
  /**
   * Merge props onto the single child element instead of rendering a `<button>`
   * (e.g. to render an `<a>` styled as a button). The child supplies the label.
   * @default false
   */
  asChild?: boolean;
}

function Spinner(): JSX.Element {
  return (
    <svg
      className={styles.spinnerSvg}
      viewBox="0 0 24 24"
      width="1.25em"
      height="1.25em"
      aria-hidden="true"
      focusable="false"
    >
      <circle className={styles.spinnerTrack} cx="12" cy="12" r="9" fill="none" strokeWidth="3" />
      <path
        className={styles.spinnerHead}
        d="M21 12a9 9 0 0 0-9-9"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Accessible button supporting six variants, three sizes, a loading state,
 * icon slots, and the `asChild` pattern. Renders a native `<button>` by
 * default with a `focus-visible`-only focus ring.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    loadingLabel = 'Loading',
    iconLeft,
    iconRight,
    asChild = false,
    disabled = false,
    type,
    className,
    children,
    onClick,
    ...rest
  },
  ref,
) {
  const isDisabled = disabled || loading;
  const classes = cn(styles.button, styles[variant], styles[size], className);

  const handleClick = (event: MouseEvent<HTMLElement>): void => {
    if (isDisabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event as MouseEvent<HTMLButtonElement>);
  };

  const body = (label: ReactNode): ReactNode => (
    <>
      {loading && (
        <span className={styles.spinner} aria-hidden="true">
          <Spinner />
        </span>
      )}
      <span className={cn(styles.content, loading && styles.contentHidden)}>
        {iconLeft != null && (
          <span className={styles.icon} aria-hidden="true">
            {iconLeft}
          </span>
        )}
        {label != null && <span className={styles.label}>{label}</span>}
        {iconRight != null && (
          <span className={styles.icon} aria-hidden="true">
            {iconRight}
          </span>
        )}
      </span>
      {loading && <span className={styles.srOnly}>{loadingLabel}</span>}
    </>
  );

  if (asChild) {
    if (!isValidElement(children)) {
      throw new Error('Button with `asChild` expects a single React element child.');
    }
    const child = children as ReactElement<{ children?: ReactNode }> & {
      ref?: Ref<HTMLElement>;
    };
    const merged = mergeProps(
      {
        className: classes,
        'data-variant': variant,
        'data-size': size,
        'aria-disabled': isDisabled || undefined,
        'aria-busy': loading || undefined,
        tabIndex: isDisabled ? -1 : undefined,
        onClick,
        ...rest,
      },
      child.props as Record<string, unknown>,
    );
    // Wrap the composed handler so a disabled element fires neither the child's
    // nor the consumer's onClick.
    const composedOnClick = merged['onClick'] as
      | ((event: MouseEvent<HTMLElement>) => void)
      | undefined;
    merged['onClick'] = (event: MouseEvent<HTMLElement>) => {
      if (isDisabled) {
        event.preventDefault();
        return;
      }
      composedOnClick?.(event);
    };
    merged['ref'] = composeRefs(ref, child.ref);
    return cloneElement(child, merged, body(child.props.children));
  }

  return (
    <button
      ref={ref}
      type={type ?? 'button'}
      className={classes}
      data-variant={variant}
      data-size={size}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      onClick={handleClick}
      {...rest}
    >
      {body(children)}
    </button>
  );
});

Button.displayName = 'Button';

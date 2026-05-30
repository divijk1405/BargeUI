import { forwardRef, useRef, useEffect, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { composeRefs } from '../../utils/mergeProps';
import styles from './Checkbox.module.css';

export type CheckboxSize = 'sm' | 'md' | 'lg';

export interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size'
> {
  /** Label rendered beside the control. */
  label?: ReactNode;
  /**
   * Show a mixed state. Sets the input's `indeterminate` DOM property, from
   * which assistive tech derives `aria-checked="mixed"`. Independent of
   * `checked`.
   */
  indeterminate?: boolean;
  /** @default 'md' */
  size?: CheckboxSize;
}

const CheckIcon = () => (
  <svg className={styles.checkIcon} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M3.5 8.5l3 3 6-6.5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const DashIcon = () => (
  <svg className={styles.dashIcon} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M4 8h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/**
 * Checkbox built on a native `<input type="checkbox">` for full keyboard and
 * screen-reader support, with a custom indicator. Supports an `indeterminate`
 * (mixed) state and controlled/uncontrolled use.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, indeterminate = false, size = 'md', className, disabled, ...rest },
  ref,
) {
  const inputRef = useRef<HTMLInputElement>(null);

  // `indeterminate` is a DOM property, not an attribute; sync it imperatively.
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <label
      className={cn(styles.root, styles[size], className)}
      data-disabled={disabled || undefined}
    >
      <span className={styles.control}>
        <input
          ref={composeRefs(ref, inputRef)}
          type="checkbox"
          className={styles.input}
          disabled={disabled}
          {...rest}
        />
        <span className={styles.indicator} aria-hidden="true">
          <CheckIcon />
          <DashIcon />
        </span>
      </span>
      {label != null && <span className={styles.label}>{label}</span>}
    </label>
  );
});

Checkbox.displayName = 'Checkbox';

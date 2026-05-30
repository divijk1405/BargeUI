import { forwardRef, useId, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/cn';
import styles from './Switch.module.css';

export type SwitchSize = 'sm' | 'md' | 'lg';

export interface SwitchProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'onChange' | 'type' | 'value'
> {
  /** Label rendered beside the switch. */
  label?: ReactNode;
  /** Controlled checked state. */
  checked?: boolean;
  /** Initial checked state in uncontrolled mode. @default false */
  defaultChecked?: boolean;
  /** Called with the next checked state on toggle. */
  onCheckedChange?: (checked: boolean) => void;
  /** @default 'md' */
  size?: SwitchSize;
}

/**
 * Toggle switch using `role="switch"` and `aria-checked`. Supports controlled
 * and uncontrolled use with a smooth thumb animation. Keyboard-operable via
 * the native button (Enter/Space).
 */
export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  {
    label,
    checked,
    defaultChecked = false,
    onCheckedChange,
    size = 'md',
    className,
    disabled = false,
    onClick,
    ...rest
  },
  ref,
) {
  const isControlled = checked !== undefined;
  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const isChecked = isControlled ? checked : internalChecked;
  const labelId = useId();

  const toggle = (): void => {
    const next = !isChecked;
    if (!isControlled) setInternalChecked(next);
    onCheckedChange?.(next);
  };

  return (
    <span
      className={cn(styles.root, styles[size], className)}
      data-disabled={disabled || undefined}
    >
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={isChecked}
        aria-labelledby={label != null ? labelId : undefined}
        className={styles.switch}
        data-state={isChecked ? 'checked' : 'unchecked'}
        disabled={disabled}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) toggle();
        }}
        {...rest}
      >
        <span className={styles.thumb} aria-hidden="true" />
      </button>
      {label != null && (
        <span id={labelId} className={styles.label}>
          {label}
        </span>
      )}
    </span>
  );
});

Switch.displayName = 'Switch';

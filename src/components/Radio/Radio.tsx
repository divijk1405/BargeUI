import { forwardRef, useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { useRadioGroup } from './RadioGroupContext';
import styles from './Radio.module.css';

export interface RadioProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'value' | 'type' | 'onChange'
> {
  /** The value this radio selects within its group. */
  value: string;
  /** Label rendered beside the control. */
  label?: ReactNode;
  /** Disable just this radio. */
  disabled?: boolean;
}

/**
 * A single option within a `RadioGroup`. Renders `role="radio"` with
 * `aria-checked`; selection, roving tabindex, and keyboard navigation are
 * coordinated by the group.
 */
export const Radio = forwardRef<HTMLButtonElement, RadioProps>(function Radio(
  { value, label, disabled = false, className, onClick, ...rest },
  ref,
) {
  const group = useRadioGroup();
  const isDisabled = disabled || group.disabled;
  const checked = group.value === value;

  // Register enabled radios so the group can pick a roving-tabindex target.
  useEffect(() => {
    if (isDisabled) return;
    group.register(value);
    return () => group.unregister(value);
  }, [isDisabled, value, group]);

  const tabIndex = group.focusableValue === value && !isDisabled ? 0 : -1;

  return (
    <label
      className={cn(styles.root, styles[group.size], className)}
      data-disabled={isDisabled || undefined}
    >
      <button
        ref={ref}
        type="button"
        role="radio"
        aria-checked={checked}
        data-value={value}
        data-disabled={isDisabled || undefined}
        data-state={checked ? 'checked' : 'unchecked'}
        disabled={isDisabled}
        tabIndex={tabIndex}
        className={styles.control}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && !isDisabled) group.select(value);
        }}
        {...rest}
      >
        <span className={styles.dot} aria-hidden="true" />
      </button>
      {label != null && <span className={styles.label}>{label}</span>}
    </label>
  );
});

Radio.displayName = 'Radio';

import {
  forwardRef,
  useRef,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '../../utils/cn';
import { composeRefs } from '../../utils/mergeProps';
import { useFieldA11y } from '../shared/useFieldA11y';
import styles from './Input.module.css';

export type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> {
  /** Visible label, associated to the input via `htmlFor`. */
  label?: ReactNode;
  /** Helper text rendered below the input and linked with `aria-describedby`. */
  helperText?: ReactNode;
  /**
   * Error state. `true` marks the field invalid without a message; a node both
   * marks it invalid and renders the message.
   */
  error?: ReactNode | boolean;
  /** Content rendered inside the field, before the input (icon or text). */
  prefix?: ReactNode;
  /** Content rendered inside the field, after the input (icon or text). */
  suffix?: ReactNode;
  /** Show a clear button when the input has a value. */
  clearable?: boolean;
  /** Called when the clear button is pressed. */
  onClear?: () => void;
  /**
   * Control height, padding, and font size.
   * @default 'md'
   */
  size?: InputSize;
}

const EyeIcon = ({ off }: { off?: boolean }) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"
      stroke="currentColor"
      strokeWidth="2"
    />
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
    {off && <path d="M3 3l18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
  </svg>
);

const ClearIcon = () => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/**
 * Text input with label, helper text, error state, prefix/suffix slots, an
 * optional clear button, and a password show/hide toggle. Supports controlled
 * and uncontrolled use. Wires `aria-invalid` and `aria-describedby`
 * automatically.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    helperText,
    error,
    prefix,
    suffix,
    clearable = false,
    onClear,
    size = 'md',
    type = 'text',
    id,
    className,
    disabled = false,
    value,
    defaultValue,
    onChange,
    ...rest
  },
  ref,
) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [revealed, setRevealed] = useState(false);

  const isControlled = value !== undefined;
  const [uncontrolledHasValue, setUncontrolledHasValue] = useState(
    () => defaultValue != null && String(defaultValue).length > 0,
  );

  const hasError = error !== undefined && error !== false && error !== null;
  const errorMessage = typeof error === 'boolean' ? null : error;
  const hasErrorMessage = hasError && errorMessage != null;
  const hasHelper = helperText != null;

  const { fieldId, helperId, errorId, describedBy } = useFieldA11y({
    id,
    hasHelper,
    hasError: hasErrorMessage,
  });

  const isPassword = type === 'password';
  const resolvedType = isPassword && revealed ? 'text' : type;

  const hasValue = isControlled ? String(value ?? '').length > 0 : uncontrolledHasValue;
  const showClear = clearable && hasValue && !disabled;

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    if (!isControlled) setUncontrolledHasValue(event.target.value.length > 0);
    onChange?.(event);
  };

  const handleClear = (): void => {
    const input = inputRef.current;
    if (input) {
      // Use the native value setter so React's onChange fires for controlled
      // inputs too, then notify with a real input event.
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value',
      )?.set;
      setter?.call(input, '');
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
    }
    if (!isControlled) setUncontrolledHasValue(false);
    onClear?.();
  };

  return (
    <div
      className={cn(styles.field, styles[size], className)}
      data-disabled={disabled || undefined}
    >
      {label != null && (
        <label htmlFor={fieldId} className={styles.label}>
          {label}
        </label>
      )}
      <div
        className={styles.control}
        data-invalid={hasError || undefined}
        data-disabled={disabled || undefined}
      >
        {prefix != null && (
          <span className={styles.affix} aria-hidden="true">
            {prefix}
          </span>
        )}
        <input
          ref={composeRefs(ref, inputRef)}
          id={fieldId}
          type={resolvedType}
          className={styles.input}
          disabled={disabled}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy}
          onChange={handleChange}
          {...(isControlled ? { value } : { defaultValue })}
          {...rest}
        />
        {showClear && (
          <button
            type="button"
            className={styles.action}
            onClick={handleClear}
            aria-label="Clear"
            tabIndex={-1}
          >
            <ClearIcon />
          </button>
        )}
        {isPassword && (
          <button
            type="button"
            className={styles.action}
            onClick={() => setRevealed((v) => !v)}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            aria-pressed={revealed}
          >
            <EyeIcon off={revealed} />
          </button>
        )}
        {suffix != null && (
          <span className={styles.affix} aria-hidden="true">
            {suffix}
          </span>
        )}
      </div>
      {hasHelper && (
        <p id={helperId} className={styles.helper}>
          {helperText}
        </p>
      )}
      {hasErrorMessage && (
        <p id={errorId} className={styles.error} aria-live="polite">
          {errorMessage}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

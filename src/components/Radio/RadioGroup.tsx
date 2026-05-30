import {
  forwardRef,
  useCallback,
  useMemo,
  useReducer,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
} from 'react';
import { cn } from '../../utils/cn';
import { composeRefs } from '../../utils/mergeProps';
import {
  RadioGroupContext,
  type RadioGroupContextValue,
  type RadioSize,
} from './RadioGroupContext';
import styles from './Radio.module.css';

export interface RadioGroupProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue'
> {
  /** Controlled selected value. */
  value?: string | null;
  /** Initial selected value in uncontrolled mode. */
  defaultValue?: string;
  /** Called with the newly selected value. */
  onValueChange?: (value: string) => void;
  /** Disable every radio in the group. */
  disabled?: boolean;
  /** Layout/arrow-key orientation. @default 'vertical' */
  orientation?: 'horizontal' | 'vertical';
  /** Size inherited by each Radio. @default 'md' */
  size?: RadioSize;
}

const NAV_KEYS = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'];

/**
 * Groups `Radio`s following the WAI-ARIA radio pattern: roving tabindex, arrow
 * keys to move + select (automatic activation), Home/End jumps, and
 * `role="radiogroup"`. Disabled radios are skipped during navigation.
 */
export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  {
    value,
    defaultValue,
    onValueChange,
    disabled = false,
    orientation = 'vertical',
    size = 'md',
    className,
    children,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const groupRef = useRef<HTMLDivElement>(null);
  const orderRef = useRef<string[]>([]);
  const [, bump] = useReducer((c: number) => c + 1, 0);

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string | null>(defaultValue ?? null);
  const currentValue = isControlled ? (value ?? null) : internalValue;

  const select = useCallback(
    (next: string) => {
      if (!isControlled) setInternalValue(next);
      onValueChange?.(next);
    },
    [isControlled, onValueChange],
  );

  const register = useCallback((radioValue: string) => {
    if (!orderRef.current.includes(radioValue)) {
      orderRef.current.push(radioValue);
      bump();
    }
  }, []);

  const unregister = useCallback((radioValue: string) => {
    orderRef.current = orderRef.current.filter((v) => v !== radioValue);
    bump();
  }, []);

  const focusableValue = currentValue ?? orderRef.current[0] ?? null;

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !NAV_KEYS.includes(event.key)) return;
    const radios = Array.from(
      groupRef.current?.querySelectorAll<HTMLElement>('[role="radio"]:not([data-disabled])') ?? [],
    );
    if (radios.length === 0) return;
    event.preventDefault();

    const activeIndex = radios.findIndex((radio) => radio === document.activeElement);
    let nextIndex: number;
    if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = radios.length - 1;
    } else {
      const forward = event.key === 'ArrowDown' || event.key === 'ArrowRight';
      const base = activeIndex === -1 ? 0 : activeIndex;
      nextIndex = (base + (forward ? 1 : -1) + radios.length) % radios.length;
    }

    const next = radios[nextIndex];
    if (!next) return;
    next.focus();
    const nextValue = next.dataset['value'];
    if (nextValue != null) select(nextValue);
  };

  const contextValue = useMemo<RadioGroupContextValue>(
    () => ({ value: currentValue, select, focusableValue, disabled, size, register, unregister }),
    [currentValue, select, focusableValue, disabled, size, register, unregister],
  );

  return (
    <RadioGroupContext.Provider value={contextValue}>
      <div
        ref={composeRefs(ref, groupRef)}
        role="radiogroup"
        aria-orientation={orientation}
        data-orientation={orientation}
        // Roving tabindex keeps focus on the radios; the group is only
        // programmatically focusable (-1), never in the tab sequence.
        tabIndex={-1}
        className={cn(styles.group, className)}
        onKeyDown={handleKeyDown}
        {...rest}
      >
        {children}
      </div>
    </RadioGroupContext.Provider>
  );
});

RadioGroup.displayName = 'RadioGroup';

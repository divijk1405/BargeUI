import { createContext, useContext } from 'react';

export type RadioSize = 'sm' | 'md' | 'lg';

export interface RadioGroupContextValue {
  /** Currently selected value, or null when nothing is selected. */
  value: string | null;
  /** Select a value. */
  select: (value: string) => void;
  /** The value whose radio is the single roving-tabindex target. */
  focusableValue: string | null;
  /** Group-level disabled flag. */
  disabled: boolean;
  /** Control size, inherited by each radio. */
  size: RadioSize;
  /** Register an enabled radio's value (preserves DOM order for roving). */
  register: (value: string) => void;
  /** Unregister a radio's value. */
  unregister: (value: string) => void;
}

export const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

/** Access the enclosing RadioGroup; throws when used outside one. */
export function useRadioGroup(): RadioGroupContextValue {
  const context = useContext(RadioGroupContext);
  if (context === null) {
    throw new Error('Radio must be used within a <RadioGroup>.');
  }
  return context;
}

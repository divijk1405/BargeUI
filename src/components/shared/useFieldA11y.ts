import { useId } from '../../hooks/useId';

export interface FieldA11yOptions {
  /** Caller-supplied id for the control (otherwise generated). */
  id?: string | undefined;
  /** Whether helper text is present. */
  hasHelper?: boolean | undefined;
  /** Whether an error message is present. */
  hasError?: boolean | undefined;
}

export interface FieldA11y {
  /** id for the control element. */
  fieldId: string;
  /** id for the helper-text element. */
  helperId: string;
  /** id for the error-message element. */
  errorId: string;
  /** Space-joined `aria-describedby`, or undefined when nothing describes it. */
  describedBy: string | undefined;
}

/**
 * Generate stable, consistently-wired ids for a labelled form control and its
 * helper/error descriptions. `describedBy` includes the error id only when an
 * error is present and the helper id only when helper text is present.
 */
export function useFieldA11y({ id, hasHelper, hasError }: FieldA11yOptions): FieldA11y {
  const fieldId = useId(id);
  const helperId = `${fieldId}-helper`;
  const errorId = `${fieldId}-error`;

  const describedBy =
    [hasHelper ? helperId : null, hasError ? errorId : null].filter(Boolean).join(' ') || undefined;

  return { fieldId, helperId, errorId, describedBy };
}

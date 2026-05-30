import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';
import styles from './Button.module.css';

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Layout direction of the joined buttons.
   * @default 'horizontal'
   */
  orientation?: 'horizontal' | 'vertical';
}

/**
 * Joins a row (or column) of `Button`s into a single visual unit with shared
 * borders and rounded outer corners. Exposed as `role="group"`; pass an
 * `aria-label` to describe the set.
 */
export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  { orientation = 'horizontal', role = 'group', className, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      role={role}
      data-orientation={orientation}
      className={cn(
        styles.group,
        orientation === 'vertical' ? styles.groupVertical : styles.groupHorizontal,
        className,
      )}
      {...rest}
    />
  );
});

ButtonGroup.displayName = 'ButtonGroup';

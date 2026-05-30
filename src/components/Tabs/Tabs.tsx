/* eslint-disable react-refresh/only-export-components --
   Compound component: this file exports the `Tabs` namespace object. */
import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cn } from '../../utils/cn';
import { composeRefs } from '../../utils/mergeProps';
import { useId } from '../../hooks/useId';
import {
  TabsContext,
  useTabsContext,
  type TabsActivationMode,
  type TabsContextValue,
  type TabsOrientation,
} from './TabsContext';
import styles from './Tabs.module.css';

export interface TabsRootProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Controlled selected value. */
  value?: string;
  /** Initial selected value in uncontrolled mode (defaults to the first tab). */
  defaultValue?: string;
  /** Called with the newly selected value. */
  onValueChange?: (value: string) => void;
  /** @default 'horizontal' */
  orientation?: TabsOrientation;
  /**
   * `automatic` selects on focus; `manual` selects on Enter/Space.
   * @default 'automatic'
   */
  activationMode?: TabsActivationMode;
}

const TabsRoot = forwardRef<HTMLDivElement, TabsRootProps>(function TabsRoot(
  {
    value,
    defaultValue,
    onValueChange,
    orientation = 'horizontal',
    activationMode = 'automatic',
    className,
    children,
    ...rest
  },
  ref,
) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string | null>(defaultValue ?? null);
  const orderRef = useRef<string[]>([]);
  const [, bump] = useReducer((c: number) => c + 1, 0);
  const idBase = useId();

  const firstTab = orderRef.current[0] ?? null;
  const currentValue = isControlled ? (value ?? null) : (internalValue ?? firstTab);

  const select = useCallback(
    (next: string) => {
      if (!isControlled) setInternalValue(next);
      onValueChange?.(next);
    },
    [isControlled, onValueChange],
  );

  const registerTab = useCallback((tabValue: string) => {
    if (!orderRef.current.includes(tabValue)) {
      orderRef.current.push(tabValue);
      bump();
    }
  }, []);

  const unregisterTab = useCallback((tabValue: string) => {
    orderRef.current = orderRef.current.filter((v) => v !== tabValue);
    bump();
  }, []);

  const context = useMemo<TabsContextValue>(
    () => ({
      value: currentValue,
      select,
      orientation,
      activationMode,
      focusableValue: currentValue ?? firstTab,
      registerTab,
      unregisterTab,
      getTabId: (v) => `${idBase}-tab-${v}`,
      getPanelId: (v) => `${idBase}-panel-${v}`,
    }),
    [
      currentValue,
      select,
      orientation,
      activationMode,
      firstTab,
      registerTab,
      unregisterTab,
      idBase,
    ],
  );

  return (
    <TabsContext.Provider value={context}>
      <div
        ref={ref}
        data-orientation={orientation}
        className={cn(styles.root, className)}
        {...rest}
      >
        {children}
      </div>
    </TabsContext.Provider>
  );
});

const NAV_KEYS = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'];

const TabsList = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function TabsList(
  { className, children, onKeyDown, ...rest },
  ref,
) {
  const ctx = useTabsContext('Tabs.List');
  const listRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !NAV_KEYS.includes(event.key)) return;

    const isHorizontal = ctx.orientation === 'horizontal';
    const nextKey = isHorizontal ? 'ArrowRight' : 'ArrowDown';
    const prevKey = isHorizontal ? 'ArrowLeft' : 'ArrowUp';
    if (
      event.key !== 'Home' &&
      event.key !== 'End' &&
      event.key !== nextKey &&
      event.key !== prevKey
    ) {
      return;
    }

    const tabs = Array.from(
      listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]:not([data-disabled])') ?? [],
    );
    if (tabs.length === 0) return;
    event.preventDefault();

    const activeIndex = tabs.findIndex((tab) => tab === document.activeElement);
    let nextIndex: number;
    if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1;
    } else {
      const forward = event.key === nextKey;
      const base = activeIndex === -1 ? 0 : activeIndex;
      nextIndex = (base + (forward ? 1 : -1) + tabs.length) % tabs.length;
    }

    const next = tabs[nextIndex];
    if (!next) return;
    next.focus();
    if (ctx.activationMode === 'automatic') {
      const nextValue = next.dataset['value'];
      if (nextValue != null) ctx.select(nextValue);
    }
  };

  return (
    <div
      ref={composeRefs(ref, listRef)}
      role="tablist"
      aria-orientation={ctx.orientation}
      data-orientation={ctx.orientation}
      // Roving tabindex keeps focus on the tabs; the list is only
      // programmatically focusable, never in the tab sequence.
      tabIndex={-1}
      className={cn(styles.list, className)}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {children}
    </div>
  );
});

export interface TabsTabProps extends Omit<HTMLAttributes<HTMLButtonElement>, 'value'> {
  /** Value linking this tab to its panel. */
  value: string;
  /** Disable this tab (skipped in keyboard navigation). */
  disabled?: boolean;
  children?: ReactNode;
}

const TabsTab = forwardRef<HTMLButtonElement, TabsTabProps>(function TabsTab(
  { value, disabled = false, className, onClick, ...rest },
  ref,
) {
  const ctx = useTabsContext('Tabs.Tab');
  const selected = ctx.value === value;

  useEffect(() => {
    if (disabled) return;
    ctx.registerTab(value);
    return () => ctx.unregisterTab(value);
  }, [disabled, value, ctx]);

  const tabIndex = ctx.focusableValue === value && !disabled ? 0 : -1;

  return (
    <button
      ref={ref}
      type="button"
      role="tab"
      id={ctx.getTabId(value)}
      aria-selected={selected}
      aria-controls={ctx.getPanelId(value)}
      data-value={value}
      data-state={selected ? 'active' : 'inactive'}
      data-disabled={disabled || undefined}
      disabled={disabled}
      tabIndex={tabIndex}
      className={cn(styles.tab, className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !disabled) ctx.select(value);
      }}
      {...rest}
    />
  );
});

const TabsPanels = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function TabsPanels(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cn(styles.panels, className)} {...rest} />;
});

export interface TabsPanelProps extends HTMLAttributes<HTMLDivElement> {
  /** Value linking this panel to its tab. */
  value: string;
}

const TabsPanel = forwardRef<HTMLDivElement, TabsPanelProps>(function TabsPanel(
  { value, className, ...rest },
  ref,
) {
  const ctx = useTabsContext('Tabs.Panel');
  const selected = ctx.value === value;

  return (
    <div
      ref={ref}
      role="tabpanel"
      id={ctx.getPanelId(value)}
      aria-labelledby={ctx.getTabId(value)}
      hidden={!selected}
      tabIndex={0}
      data-state={selected ? 'active' : 'inactive'}
      className={cn(styles.panel, className)}
      {...rest}
    />
  );
});

TabsRoot.displayName = 'Tabs.Root';
TabsList.displayName = 'Tabs.List';
TabsTab.displayName = 'Tabs.Tab';
TabsPanels.displayName = 'Tabs.Panels';
TabsPanel.displayName = 'Tabs.Panel';

/**
 * Accessible tabs implementing the WAI-ARIA APG tabs pattern: roving tabindex,
 * arrow-key navigation (Home/End to ends), automatic or manual activation,
 * horizontal/vertical orientation, and full `tablist`/`tab`/`tabpanel` wiring.
 * Compose with `Tabs.Root`, `Tabs.List`, `Tabs.Tab`, `Tabs.Panels`,
 * `Tabs.Panel`.
 */
export const Tabs = {
  Root: TabsRoot,
  List: TabsList,
  Tab: TabsTab,
  Panels: TabsPanels,
  Panel: TabsPanel,
};

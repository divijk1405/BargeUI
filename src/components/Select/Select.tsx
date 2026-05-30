/* eslint-disable react-refresh/only-export-components --
   Compound component: this file exports the `Select` namespace object. */
import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  autoUpdate,
  flip,
  FloatingPortal,
  offset,
  shift,
  size,
  useDismiss,
  useFloating,
  useInteractions,
} from '@floating-ui/react';
import { cn } from '../../utils/cn';
import { useId } from '../../hooks/useId';
import {
  SelectContext,
  useSelectContext,
  type OptionMeta,
  type SelectContextValue,
} from './SelectContext';
import styles from './Select.module.css';

interface OptionEntry extends OptionMeta {
  el: HTMLElement | null;
}

export interface SelectRootProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  children: ReactNode;
  /** Controlled value(s). A string for single, string[] for multiple. */
  value?: string | string[];
  /** Initial value(s) in uncontrolled mode. */
  defaultValue?: string | string[];
  /** Called with the next value(s). */
  onValueChange?: (value: string | string[]) => void;
  /** Allow selecting multiple options. @default false */
  multiple?: boolean;
  /** Render an inline filter input in the popover. @default false */
  filterable?: boolean;
  /** Disable the whole control. @default false */
  disabled?: boolean;
  /** Placeholder shown when nothing is selected. */
  placeholder?: string;
}

function toArray(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

const SelectRoot = forwardRef<HTMLDivElement, SelectRootProps>(function SelectRoot(
  {
    children,
    value,
    defaultValue,
    onValueChange,
    multiple = false,
    filterable = false,
    disabled = false,
    placeholder,
    className,
    ...rest
  },
  ref,
) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string[]>(() => toArray(defaultValue));
  const selectedValues = isControlled ? toArray(value) : internalValue;

  const [open, setOpenState] = useState(false);
  const [explicitActive, setActiveValue] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const optionsRef = useRef<Map<string, OptionEntry>>(new Map());
  const [, bump] = useReducer((c: number) => c + 1, 0);
  const listboxId = useId();
  const triggerRef = useRef<HTMLElement | null>(null);
  const typeahead = useRef({ buffer: '', timer: 0 });

  const commit = useCallback(
    (next: string[]) => {
      if (!isControlled) setInternalValue(next);
      onValueChange?.(multiple ? next : (next[0] ?? ''));
    },
    [isControlled, multiple, onValueChange],
  );

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpenState,
    placement: 'bottom-start',
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(4),
      flip({ padding: 8 }),
      shift({ padding: 8 }),
      size({
        apply({ rects, elements }) {
          elements.floating.style.minWidth = `${rects.reference.width}px`;
        },
        padding: 8,
      }),
    ],
  });

  const dismiss = useDismiss(context);
  const { getReferenceProps, getFloatingProps } = useInteractions([dismiss]);

  const setReference = useCallback(
    (node: HTMLElement | null) => {
      triggerRef.current = node;
      refs.setReference(node);
    },
    [refs],
  );

  const isVisible = useCallback(
    (optValue: string) => {
      if (!filterable || query.trim() === '') return true;
      const meta = optionsRef.current.get(optValue);
      return meta ? meta.label.toLowerCase().includes(query.trim().toLowerCase()) : true;
    },
    [filterable, query],
  );

  const visibleEnabled = useCallback((): string[] => {
    const result: string[] = [];
    for (const [val, meta] of optionsRef.current) {
      if (!meta.disabled && isVisible(val)) result.push(val);
    }
    return result;
  }, [isVisible]);

  const setOpen = useCallback((next: boolean, focusTrigger = false) => {
    setOpenState(next);
    if (!next) {
      setQuery('');
      setActiveValue(null);
      if (focusTrigger) triggerRef.current?.focus();
    }
  }, []);

  // Derive the active option during render so it self-corrects once options
  // register (they only mount while open). Falls back to the first selected (or
  // first enabled) option.
  const enabledList = visibleEnabled();
  const activeValue: string | null = !open
    ? null
    : explicitActive && enabledList.includes(explicitActive)
      ? explicitActive
      : (selectedValues.find((v) => isVisible(v)) ?? enabledList[0] ?? null);

  const onSelect = useCallback(
    (optValue: string) => {
      if (multiple) {
        const next = selectedValues.includes(optValue)
          ? selectedValues.filter((v) => v !== optValue)
          : [...selectedValues, optValue];
        commit(next);
      } else {
        commit([optValue]);
        setOpen(false, true);
      }
    },
    [multiple, selectedValues, commit, setOpen],
  );

  const moveActive = useCallback(
    (direction: 1 | -1 | 'first' | 'last') => {
      const list = visibleEnabled();
      if (list.length === 0) return;
      let index: number;
      if (direction === 'first') index = 0;
      else if (direction === 'last') index = list.length - 1;
      else {
        const current = activeValue ? list.indexOf(activeValue) : -1;
        const base = current === -1 ? (direction === 1 ? -1 : 0) : current;
        index = (base + direction + list.length) % list.length;
      }
      const nextValue = list[index];
      if (nextValue == null) return;
      setActiveValue(nextValue);
      optionsRef.current.get(nextValue)?.el?.scrollIntoView?.({ block: 'nearest' });
    },
    [visibleEnabled, activeValue],
  );

  const onListKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      const { key } = event;
      if (key === 'ArrowDown') {
        event.preventDefault();
        open ? moveActive(1) : setOpen(true);
      } else if (key === 'ArrowUp') {
        event.preventDefault();
        open ? moveActive(-1) : setOpen(true);
      } else if (key === 'Home' && open) {
        event.preventDefault();
        moveActive('first');
      } else if (key === 'End' && open) {
        event.preventDefault();
        moveActive('last');
      } else if (key === 'Enter' || (key === ' ' && !filterable)) {
        event.preventDefault();
        if (!open) setOpen(true);
        else if (activeValue != null) onSelect(activeValue);
      } else if (key === 'Escape' && open) {
        event.preventDefault();
        setOpen(false, true);
      } else if (key === 'Tab' && open) {
        setOpen(false);
      } else if (!filterable && open && key.length === 1 && /\S/.test(key)) {
        const state = typeahead.current;
        window.clearTimeout(state.timer);
        state.buffer += key.toLowerCase();
        state.timer = window.setTimeout(() => (state.buffer = ''), 600);
        const match = visibleEnabled().find((v) =>
          optionsRef.current.get(v)?.label.toLowerCase().startsWith(state.buffer),
        );
        if (match) {
          setActiveValue(match);
          optionsRef.current.get(match)?.el?.scrollIntoView?.({ block: 'nearest' });
        }
      }
    },
    [open, filterable, activeValue, moveActive, onSelect, setOpen, visibleEnabled],
  );

  const registerOption = useCallback((val: string, meta: OptionMeta) => {
    const existing = optionsRef.current.get(val);
    optionsRef.current.set(val, { ...meta, el: existing?.el ?? null });
    // Only force a re-render when the set of options or their metadata changes.
    if (!existing || existing.label !== meta.label || existing.disabled !== meta.disabled) {
      bump();
    }
  }, []);

  const unregisterOption = useCallback((val: string) => {
    optionsRef.current.delete(val);
    bump();
  }, []);

  const setOptionEl = useCallback((val: string, el: HTMLElement | null) => {
    const existing = optionsRef.current.get(val);
    if (existing) existing.el = el;
  }, []);

  const getOptionId = useCallback(
    (val: string) => `${listboxId}-opt-${val.replace(/[^a-zA-Z0-9_-]/g, '_')}`,
    [listboxId],
  );

  const contextValue = useMemo<SelectContextValue>(
    () => ({
      open,
      setOpen,
      multiple,
      filterable,
      disabled,
      listboxId,
      placeholder,
      selectedValues,
      isSelected: (v) => selectedValues.includes(v),
      onSelect,
      activeValue,
      setActiveValue,
      query,
      setQuery,
      registerOption,
      unregisterOption,
      setOptionEl,
      isVisible,
      getOptionId,
      onListKeyDown,
      setReference,
      setFloating: refs.setFloating,
      floatingStyles: floatingStyles as CSSProperties,
      getReferenceProps,
      getFloatingProps,
    }),
    [
      open,
      setOpen,
      multiple,
      filterable,
      disabled,
      listboxId,
      placeholder,
      selectedValues,
      onSelect,
      activeValue,
      query,
      registerOption,
      unregisterOption,
      setOptionEl,
      isVisible,
      getOptionId,
      onListKeyDown,
      setReference,
      refs.setFloating,
      floatingStyles,
      getReferenceProps,
      getFloatingProps,
    ],
  );

  return (
    <SelectContext.Provider value={contextValue}>
      <div ref={ref} className={cn(styles.root, className)} {...rest}>
        {children}
      </div>
    </SelectContext.Provider>
  );
});

const ChevronIcon = () => (
  <svg
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={styles.chevron}
  >
    <path
      d="M6 9l6 6 6-6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export interface SelectTriggerProps extends HTMLAttributes<HTMLButtonElement> {
  /** Override the rendered selected text. */
  children?: ReactNode;
}

const SelectTrigger = forwardRef<HTMLButtonElement, SelectTriggerProps>(function SelectTrigger(
  { className, children, ...rest },
  ref,
) {
  const ctx = useSelectContext('Select.Trigger');
  const activeId = ctx.activeValue != null ? ctx.getOptionId(ctx.activeValue) : undefined;
  const hasValue = ctx.selectedValues.length > 0;
  const display =
    children ?? (hasValue ? ctx.selectedValues.join(', ') : (ctx.placeholder ?? 'Select…'));

  return (
    <button
      ref={ref}
      type="button"
      role={ctx.filterable ? undefined : 'combobox'}
      aria-haspopup="listbox"
      aria-expanded={ctx.open}
      aria-controls={ctx.open ? ctx.listboxId : undefined}
      aria-activedescendant={ctx.open && !ctx.filterable ? activeId : undefined}
      aria-disabled={ctx.disabled || undefined}
      disabled={ctx.disabled}
      data-placeholder={!hasValue || undefined}
      className={cn(styles.trigger, className)}
      {...ctx.getReferenceProps({
        ref: ctx.setReference as never,
        onClick: () => ctx.setOpen(!ctx.open),
        onKeyDown: ctx.onListKeyDown as never,
      })}
      {...rest}
    >
      <span className={styles.triggerLabel}>{display}</span>
      <ChevronIcon />
    </button>
  );
});

const SelectContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function SelectContent({ className, children, ...rest }, ref) {
    const ctx = useSelectContext('Select.Content');
    if (!ctx.open) return null;

    return (
      <FloatingPortal>
        <div
          ref={ctx.setFloating}
          style={ctx.floatingStyles}
          className={cn(styles.content, className)}
          {...ctx.getFloatingProps()}
        >
          {ctx.filterable && (
            <input
              // Focusing the filter on open is the expected combobox behavior.
              // eslint-disable-next-line jsx-a11y/no-autofocus
              autoFocus
              type="text"
              role="combobox"
              aria-expanded
              aria-controls={ctx.listboxId}
              aria-activedescendant={
                ctx.activeValue != null ? ctx.getOptionId(ctx.activeValue) : undefined
              }
              aria-autocomplete="list"
              aria-label="Filter options"
              className={styles.filter}
              placeholder="Filter…"
              value={ctx.query}
              onChange={(e) => ctx.setQuery(e.target.value)}
              onKeyDown={ctx.onListKeyDown}
            />
          )}
          <div
            ref={ref}
            role="listbox"
            id={ctx.listboxId}
            aria-multiselectable={ctx.multiple || undefined}
            className={styles.listbox}
            {...rest}
          >
            {children}
          </div>
        </div>
      </FloatingPortal>
    );
  },
);

export interface SelectGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Group heading. */
  label: string;
}

const SelectGroup = forwardRef<HTMLDivElement, SelectGroupProps>(function SelectGroup(
  { label, className, children, ...rest },
  ref,
) {
  const labelId = useId();
  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={labelId}
      className={cn(styles.group, className)}
      {...rest}
    >
      <div id={labelId} className={styles.groupLabel}>
        {label}
      </div>
      {children}
    </div>
  );
});

export interface SelectOptionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onClick'> {
  /** The option's value. */
  value: string;
  /** Visible label used for type-ahead/filtering; defaults to string children. */
  label?: string;
  disabled?: boolean;
  children: ReactNode;
}

const SelectOption = forwardRef<HTMLDivElement, SelectOptionProps>(function SelectOption(
  { value, label, disabled = false, className, children, ...rest },
  ref,
) {
  const ctx = useSelectContext('Select.Option');
  const resolvedLabel = label ?? (typeof children === 'string' ? children : value);
  const selected = ctx.isSelected(value);
  const active = ctx.activeValue === value;
  const visible = ctx.isVisible(value);

  // Depend on the stable register/unregister callbacks, not the whole context
  // (whose identity changes when Floating UI recomputes position), so this
  // effect doesn't re-run every render and loop via registration bumps.
  const { registerOption, unregisterOption } = ctx;
  useEffect(() => {
    registerOption(value, { label: resolvedLabel, disabled });
    return () => unregisterOption(value);
  }, [registerOption, unregisterOption, value, resolvedLabel, disabled]);

  if (!visible) return null;

  return (
    // WAI-ARIA listbox pattern: options are not focusable; focus stays on the
    // combobox and selection is driven via aria-activedescendant + keyboard.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
    <div
      ref={(node) => {
        ctx.setOptionEl(value, node);
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      role="option"
      id={ctx.getOptionId(value)}
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      data-active={active || undefined}
      data-disabled={disabled || undefined}
      className={cn(styles.option, className)}
      onPointerMove={() => !disabled && ctx.setActiveValue(value)}
      onClick={() => !disabled && ctx.onSelect(value)}
      {...rest}
    >
      <span className={styles.optionCheck} aria-hidden="true">
        {selected ? '✓' : ''}
      </span>
      <span className={styles.optionLabel}>{children}</span>
    </div>
  );
});

SelectRoot.displayName = 'Select.Root';
SelectTrigger.displayName = 'Select.Trigger';
SelectContent.displayName = 'Select.Content';
SelectGroup.displayName = 'Select.Group';
SelectOption.displayName = 'Select.Option';

/**
 * Accessible custom combobox (not a native `<select>`) implementing the
 * WAI-ARIA combobox + listbox pattern: keyboard navigation, type-ahead,
 * single/multi-select, optional inline filter, grouped and disabled options,
 * and `aria-activedescendant` virtual focus. Positioned with Floating UI.
 */
export const Select = {
  Root: SelectRoot,
  Trigger: SelectTrigger,
  Content: SelectContent,
  Group: SelectGroup,
  Option: SelectOption,
};

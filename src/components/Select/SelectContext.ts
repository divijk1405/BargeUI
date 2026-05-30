import {
  createContext,
  useContext,
  type CSSProperties,
  type HTMLProps,
  type KeyboardEvent,
} from 'react';

export interface OptionMeta {
  label: string;
  disabled: boolean;
}

export interface SelectContextValue {
  open: boolean;
  setOpen: (open: boolean, focusTrigger?: boolean) => void;
  multiple: boolean;
  filterable: boolean;
  disabled: boolean;
  listboxId: string;
  placeholder: string | undefined;

  selectedValues: string[];
  isSelected: (value: string) => boolean;
  onSelect: (value: string) => void;

  activeValue: string | null;
  setActiveValue: (value: string | null) => void;

  query: string;
  setQuery: (query: string) => void;

  registerOption: (value: string, meta: OptionMeta) => void;
  unregisterOption: (value: string) => void;
  setOptionEl: (value: string, el: HTMLElement | null) => void;
  isVisible: (value: string) => boolean;
  getOptionId: (value: string) => string;
  onListKeyDown: (event: KeyboardEvent<HTMLElement>) => void;

  setReference: (node: HTMLElement | null) => void;
  setFloating: (node: HTMLElement | null) => void;
  floatingStyles: CSSProperties;
  getReferenceProps: (userProps?: HTMLProps<Element>) => Record<string, unknown>;
  getFloatingProps: (userProps?: HTMLProps<HTMLElement>) => Record<string, unknown>;
}

export const SelectContext = createContext<SelectContextValue | null>(null);

export function useSelectContext(component: string): SelectContextValue {
  const context = useContext(SelectContext);
  if (context === null) {
    throw new Error(`${component} must be used within <Select.Root>.`);
  }
  return context;
}

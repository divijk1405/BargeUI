import { createContext, useContext } from 'react';

export type TabsOrientation = 'horizontal' | 'vertical';
export type TabsActivationMode = 'automatic' | 'manual';

export interface TabsContextValue {
  value: string | null;
  select: (value: string) => void;
  orientation: TabsOrientation;
  activationMode: TabsActivationMode;
  /** The value whose tab is the single roving-tabindex target. */
  focusableValue: string | null;
  registerTab: (value: string) => void;
  unregisterTab: (value: string) => void;
  getTabId: (value: string) => string;
  getPanelId: (value: string) => string;
}

export const TabsContext = createContext<TabsContextValue | null>(null);

/** Access the enclosing Tabs.Root; throws when used outside one. */
export function useTabsContext(component: string): TabsContextValue {
  const context = useContext(TabsContext);
  if (context === null) {
    throw new Error(`${component} must be used within <Tabs.Root>.`);
  }
  return context;
}

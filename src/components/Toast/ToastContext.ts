import { createContext, useContext, type ReactNode } from 'react';

export type ToastType = 'default' | 'success' | 'error' | 'warning' | 'info';

export type ToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  /** Short heading announced first. */
  title?: ReactNode;
  /** Supporting copy. */
  description?: ReactNode;
  /** Visual + semantic type. `error` uses role="alert". @default 'default' */
  type?: ToastType;
  /** Auto-dismiss delay in ms; `0` disables auto-dismiss. Defaults to the provider's value. */
  duration?: number;
  /** Optional action button. */
  action?: ToastAction;
}

export interface ToastContextValue {
  /** Show a toast; returns its id. */
  toast: (options: ToastOptions) => string;
  /** Dismiss a toast by id. */
  dismiss: (id: string) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

/** Access the toast API; throws when used outside a `<ToastProvider>`. */
export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (context === null) {
    throw new Error('useToast must be used within a <ToastProvider>.');
  }
  return context;
}

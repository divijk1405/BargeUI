import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../utils/cn';
import {
  ToastContext,
  type ToastContextValue,
  type ToastOptions,
  type ToastPosition,
} from './ToastContext';
import styles from './Toast.module.css';

interface ToastRecord extends ToastOptions {
  id: string;
  leaving: boolean;
}

/** Exit-animation duration; keep in sync with Toast.module.css. */
const EXIT_DURATION_MS = 200;

export interface ToastProviderProps {
  children: ReactNode;
  /** Where the toast viewport is anchored. @default 'bottom-right' */
  position?: ToastPosition;
  /** Default auto-dismiss delay in ms. @default 5000 */
  duration?: number;
  /** Maximum number of toasts rendered at once (older ones wait). @default 3 */
  max?: number;
}

const CloseIcon = () => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

function ToastItem({
  record,
  defaultDuration,
  onDismiss,
}: {
  record: ToastRecord;
  defaultDuration: number;
  onDismiss: (id: string) => void;
}): JSX.Element {
  const [paused, setPaused] = useState(false);
  const duration = record.duration ?? defaultDuration;
  const role: 'alert' | 'status' = record.type === 'error' ? 'alert' : 'status';

  useEffect(() => {
    if (duration <= 0 || paused || record.leaving) return;
    const timer = setTimeout(() => onDismiss(record.id), duration);
    return () => clearTimeout(timer);
  }, [duration, paused, record.leaving, record.id, onDismiss]);

  return (
    <div
      role={role}
      aria-atomic="true"
      data-type={record.type ?? 'default'}
      data-state={record.leaving ? 'leaving' : 'open'}
      className={styles.toast}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className={styles.body}>
        {record.title != null && <p className={styles.title}>{record.title}</p>}
        {record.description != null && <p className={styles.description}>{record.description}</p>}
      </div>
      {record.action && (
        <button
          type="button"
          className={styles.action}
          onClick={() => {
            record.action?.onClick();
            onDismiss(record.id);
          }}
        >
          {record.action.label}
        </button>
      )}
      <button
        type="button"
        className={styles.close}
        aria-label="Dismiss"
        onClick={() => onDismiss(record.id)}
      >
        <CloseIcon />
      </button>
    </div>
  );
}

/**
 * Provides the toast API via `useToast()` and renders a portal viewport. Toasts
 * auto-dismiss (pausing on hover/focus), stack up to `max`, and announce via
 * `role="status"` (or `role="alert"` for errors).
 */
export function ToastProvider({
  children,
  position = 'bottom-right',
  duration = 5000,
  max = 3,
}: ToastProviderProps): JSX.Element {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const counter = useRef(0);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const dismiss = useCallback(
    (id: string) => {
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
      setTimeout(() => remove(id), EXIT_DURATION_MS);
    },
    [remove],
  );

  const toast = useCallback((options: ToastOptions): string => {
    counter.current += 1;
    const id = `toast-${counter.current}`;
    setToasts((prev) => [...prev, { ...options, id, leaving: false }]);
    return id;
  }, []);

  const value = useMemo<ToastContextValue>(() => ({ toast, dismiss }), [toast, dismiss]);

  const isTop = position.startsWith('top');
  // Render only the most recent `max`; reverse so the newest sits at the edge.
  const visible = toasts.slice(-max);
  const ordered = isTop ? [...visible].reverse() : visible;

  return (
    <ToastContext.Provider value={value}>
      {children}
      {mounted &&
        createPortal(
          <div
            className={cn(styles.viewport, styles[position])}
            role="region"
            aria-label="Notifications"
          >
            {ordered.map((record) => (
              <ToastItem
                key={record.id}
                record={record}
                defaultDuration={duration}
                onDismiss={dismiss}
              />
            ))}
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}

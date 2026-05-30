import { createContext, useContext } from 'react';

export interface ModalContextValue {
  open: boolean;
  requestOpen: () => void;
  requestClose: () => void;
  /** id applied to the title element and referenced by aria-labelledby. */
  titleId: string;
  /** Whether a Modal.Header registered a title. */
  hasTitle: boolean;
  setHasTitle: (value: boolean) => void;
  closeOnOutsideClick: boolean;
  closeOnEsc: boolean;
}

export const ModalContext = createContext<ModalContextValue | null>(null);

/** Access the enclosing Modal.Root; throws when used outside one. */
export function useModalContext(component: string): ModalContextValue {
  const context = useContext(ModalContext);
  if (context === null) {
    throw new Error(`${component} must be used within <Modal.Root>.`);
  }
  return context;
}

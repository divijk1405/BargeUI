// Public entry point for bargeui.
// Component exports are added per-commit as each component lands.

// Components
export {
  Button,
  type ButtonProps,
  type ButtonVariant,
  type ButtonSize,
  ButtonGroup,
  type ButtonGroupProps,
} from './components/Button';
export { Input, type InputProps, type InputSize } from './components/Input';
export { Checkbox, type CheckboxProps, type CheckboxSize } from './components/Checkbox';
export { Switch, type SwitchProps, type SwitchSize } from './components/Switch';
export {
  RadioGroup,
  type RadioGroupProps,
  Radio,
  type RadioProps,
  type RadioSize,
} from './components/Radio';
export {
  Modal,
  type ModalRootProps,
  type ModalTriggerProps,
  type ModalContentProps,
  type ModalCloseProps,
} from './components/Modal';
export { Tooltip, type TooltipProps, type TooltipPlacement } from './components/Tooltip';
export {
  Tabs,
  type TabsRootProps,
  type TabsTabProps,
  type TabsPanelProps,
  type TabsOrientation,
  type TabsActivationMode,
} from './components/Tabs';
export {
  ToastProvider,
  type ToastProviderProps,
  useToast,
  type ToastType,
  type ToastPosition,
  type ToastOptions,
  type ToastAction,
  type ToastContextValue,
} from './components/Toast';
export {
  Select,
  type SelectRootProps,
  type SelectTriggerProps,
  type SelectGroupProps,
  type SelectOptionProps,
} from './components/Select';

// Theme
export { ThemeProvider, type ThemeProviderProps } from './theme/ThemeProvider';
export { useTheme } from './theme/useTheme';
export { type Theme, type ThemeContextValue } from './theme/ThemeContext';

// Hooks
export { useId } from './hooks/useId';
export { useFocusTrap, type UseFocusTrapOptions } from './hooks/useFocusTrap';
export { useEscapeKey } from './hooks/useEscapeKey';

// Utils
export { cn, type ClassValue } from './utils/cn';

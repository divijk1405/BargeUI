import type { Meta, StoryObj } from '@storybook/react';
import { ToastProvider, type ToastProviderProps } from './ToastProvider';
import { useToast } from './ToastContext';
import { Button } from '../Button';

const meta: Meta = {
  title: 'Components/Toast',
  parameters: { layout: 'centered' },
};
export default meta;

type Story = StoryObj;

function Demo() {
  const { toast } = useToast();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--bui-space-3)' }}>
      <Button onClick={() => toast({ title: 'Default toast', description: 'Just so you know.' })}>
        Default
      </Button>
      <Button
        variant="outline"
        onClick={() => toast({ type: 'success', title: 'Saved', description: 'Changes stored.' })}
      >
        Success
      </Button>
      <Button
        variant="outline"
        onClick={() => toast({ type: 'error', title: 'Upload failed', description: 'Try again.' })}
      >
        Error
      </Button>
      <Button
        variant="outline"
        onClick={() => toast({ type: 'warning', title: 'Heads up', description: 'Low on space.' })}
      >
        Warning
      </Button>
      <Button
        variant="outline"
        onClick={() => toast({ type: 'info', title: 'FYI', description: 'New version available.' })}
      >
        Info
      </Button>
      <Button
        variant="ghost"
        onClick={() =>
          toast({
            title: 'Item deleted',
            description: 'The item was removed.',
            action: { label: 'Undo', onClick: () => undefined },
            duration: 0,
          })
        }
      >
        With action
      </Button>
    </div>
  );
}

function StoryWrapper(props: Partial<ToastProviderProps>) {
  return (
    <ToastProvider {...props}>
      <Demo />
    </ToastProvider>
  );
}

export const Types: Story = { render: () => <StoryWrapper /> };

export const TopCenter: Story = { render: () => <StoryWrapper position="top-center" /> };

function StackDemo() {
  const { toast } = useToast();
  return (
    <Button
      onClick={() => {
        for (let i = 1; i <= 5; i += 1) {
          toast({ title: `Toast #${i}`, description: 'Stacking demo (max 3 visible).' });
        }
      }}
    >
      Fire 5 toasts
    </Button>
  );
}

export const Stacking: Story = {
  render: () => (
    <ToastProvider max={3}>
      <StackDemo />
    </ToastProvider>
  ),
};

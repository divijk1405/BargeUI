import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitForElementToBeRemoved, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { ToastProvider, type ToastProviderProps } from './ToastProvider';
import { useToast, type ToastOptions } from './ToastContext';

function Fire({ options, label = 'fire' }: { options: ToastOptions; label?: string }) {
  const { toast } = useToast();
  return <button onClick={() => toast(options)}>{label}</button>;
}

function setup(options: ToastOptions, providerProps: Partial<ToastProviderProps> = {}) {
  const user = userEvent.setup();
  const utils = render(
    <ToastProvider {...providerProps}>
      <Fire options={options} />
    </ToastProvider>,
  );
  return { user, ...utils };
}

describe('Toast', () => {
  it('shows a toast with title and description', async () => {
    const { user } = setup({ title: 'Saved', description: 'Your changes are saved.' });
    await user.click(screen.getByText('fire'));
    const toast = screen.getByRole('status');
    expect(toast).toHaveTextContent('Saved');
    expect(toast).toHaveTextContent('Your changes are saved.');
  });

  it('uses role="alert" for error toasts', async () => {
    const { user } = setup({ title: 'Failed', type: 'error' });
    await user.click(screen.getByText('fire'));
    expect(screen.getByRole('alert')).toHaveTextContent('Failed');
  });

  it('exposes an aria-live notifications region', () => {
    setup({ title: 'x' });
    expect(screen.getByRole('region', { name: 'Notifications' })).toBeInTheDocument();
  });

  it('auto-dismisses after its duration', async () => {
    const { user } = setup({ title: 'Temp', duration: 80 });
    await user.click(screen.getByText('fire'));
    const toast = screen.getByRole('status');
    await waitForElementToBeRemoved(toast, { timeout: 2000 });
  });

  it('pauses the dismiss timer on hover', async () => {
    const { user } = setup({ title: 'Sticky', duration: 80 });
    await user.click(screen.getByText('fire'));
    const toast = screen.getByRole('status');
    await user.hover(toast);
    // Wait well beyond the duration; hovering keeps it visible.
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(screen.getByRole('status')).toBeInTheDocument();
    await user.unhover(toast);
    await waitForElementToBeRemoved(() => screen.queryByRole('status'), { timeout: 2000 });
  });

  it('fires the action callback and dismisses', async () => {
    const onClick = vi.fn();
    const { user } = setup({ title: 'Undo?', duration: 0, action: { label: 'Undo', onClick } });
    await user.click(screen.getByText('fire'));
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    await waitForElementToBeRemoved(() => screen.queryByRole('status'));
  });

  it('dismisses with the close button', async () => {
    const { user } = setup({ title: 'Closable', duration: 0 });
    await user.click(screen.getByText('fire'));
    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    await waitForElementToBeRemoved(() => screen.queryByRole('status'));
  });

  it('caps the number of rendered toasts at max', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider max={2}>
        <Fire options={{ title: 'n', duration: 0 }} />
      </ToastProvider>,
    );
    const fire = screen.getByText('fire');
    await user.click(fire);
    await user.click(fire);
    await user.click(fire);
    await waitFor(() => expect(screen.getAllByRole('status')).toHaveLength(2));
  });

  it('throws when useToast is used outside a provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Fire options={{ title: 'x' }} />)).toThrow(/within a <ToastProvider>/);
    spy.mockRestore();
  });

  it('has no axe violations', async () => {
    const { user, baseElement } = setup({ title: 'Accessible', description: 'Toast body' });
    await user.click(screen.getByText('fire'));
    expect(await axe(baseElement)).toHaveNoViolations();
  });
});

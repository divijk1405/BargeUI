import { describe, it, expect, vi } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  waitForElementToBeRemoved,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { Modal, type ModalRootProps } from './Modal';

function TestModal(props: Partial<ModalRootProps>) {
  return (
    <Modal.Root {...props}>
      <Modal.Trigger>Open</Modal.Trigger>
      <Modal.Content>
        <Modal.Header>Confirm action</Modal.Header>
        <Modal.Body>
          <button>First</button>
          <input aria-label="field" />
        </Modal.Body>
        <Modal.Footer>
          <Modal.Close>Cancel</Modal.Close>
          <button>Confirm</button>
        </Modal.Footer>
      </Modal.Content>
    </Modal.Root>
  );
}

describe('Modal', () => {
  it('is closed initially and opens on trigger click', async () => {
    const user = userEvent.setup();
    render(<TestModal />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('wires role, aria-modal, and aria-labelledby to the title', async () => {
    const user = userEvent.setup();
    render(<TestModal />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    const title = screen.getByRole('heading', { name: 'Confirm action' });
    expect(dialog).toHaveAttribute('aria-labelledby', title.id);
  });

  it('moves focus into the dialog on open', async () => {
    const user = userEvent.setup();
    render(<TestModal />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus();
  });

  it('returns focus to the trigger on close', async () => {
    const user = userEvent.setup();
    render(<TestModal />);
    const trigger = screen.getByRole('button', { name: 'Open' });
    await user.click(trigger);
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('closes on Escape', async () => {
    const user = userEvent.setup();
    render(<TestModal />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    const dialog = screen.getByRole('dialog');
    await user.keyboard('{Escape}');
    await waitForElementToBeRemoved(dialog);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes on overlay (outside) click', async () => {
    const user = userEvent.setup();
    render(<TestModal />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    const dialog = screen.getByRole('dialog');
    // The overlay is the dialog's parent element.
    fireEvent.mouseDown(dialog.parentElement as HTMLElement);
    await waitForElementToBeRemoved(dialog);
  });

  it('does not close on outside click when disabled', async () => {
    const user = userEvent.setup();
    render(<TestModal closeOnOutsideClick={false} />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    const dialog = screen.getByRole('dialog');
    fireEvent.mouseDown(dialog.parentElement as HTMLElement);
    expect(dialog).toBeInTheDocument();
  });

  it('does not close when clicking inside the content', async () => {
    const user = userEvent.setup();
    render(<TestModal />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    const dialog = screen.getByRole('dialog');
    fireEvent.mouseDown(dialog);
    expect(dialog).toBeInTheDocument();
  });

  it('locks body scroll while open and restores it on close', async () => {
    const user = userEvent.setup();
    render(<TestModal />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(document.body.style.overflow).toBe('hidden');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(document.body.style.overflow).toBe(''));
  });

  it('traps Tab within the dialog', async () => {
    const user = userEvent.setup();
    render(<TestModal />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    const confirm = screen.getByRole('button', { name: 'Confirm' });
    const first = screen.getByRole('button', { name: 'First' });
    confirm.focus();
    // Tab from the last focusable wraps to the first.
    fireEvent.keyDown(confirm, { key: 'Tab' });
    expect(first).toHaveFocus();
    // Shift+Tab from the first wraps to the last.
    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true });
    expect(confirm).toHaveFocus();
  });

  it('supports controlled open state', async () => {
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    render(<TestModal open onOpenChange={onOpenChange} />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    // Controlled: stays open until the prop changes.
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('throws when a part is used outside Modal.Root', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Modal.Trigger>x</Modal.Trigger>)).toThrow(/within <Modal.Root>/);
    spy.mockRestore();
  });

  it('has no axe violations when open', async () => {
    const user = userEvent.setup();
    const { baseElement } = render(<TestModal />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(await axe(baseElement)).toHaveNoViolations();
  });
});

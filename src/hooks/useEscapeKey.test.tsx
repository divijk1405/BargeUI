import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useEscapeKey } from './useEscapeKey';

function Harness({ onEscape, enabled }: { onEscape: () => void; enabled?: boolean }) {
  useEscapeKey(onEscape, enabled);
  return <div>harness</div>;
}

describe('useEscapeKey', () => {
  it('calls the handler on Escape when enabled', async () => {
    const onEscape = vi.fn();
    const user = userEvent.setup();
    render(<Harness onEscape={onEscape} />);
    await user.keyboard('{Escape}');
    expect(onEscape).toHaveBeenCalledTimes(1);
  });

  it('does nothing when disabled', async () => {
    const onEscape = vi.fn();
    const user = userEvent.setup();
    render(<Harness onEscape={onEscape} enabled={false} />);
    await user.keyboard('{Escape}');
    expect(onEscape).not.toHaveBeenCalled();
  });

  it('ignores other keys', async () => {
    const onEscape = vi.fn();
    const user = userEvent.setup();
    render(<Harness onEscape={onEscape} />);
    await user.keyboard('{Enter}a');
    expect(onEscape).not.toHaveBeenCalled();
  });
});

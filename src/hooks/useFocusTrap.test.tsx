import { describe, it, expect } from 'vitest';
import { useRef, useState } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useFocusTrap } from './useFocusTrap';

function FocusTrapBox({
  enabled,
  returnFocus,
  boxRef,
}: {
  enabled: boolean;
  returnFocus?: boolean | undefined;
  boxRef: React.RefObject<HTMLDivElement>;
}) {
  useFocusTrap(boxRef, { enabled, ...(returnFocus !== undefined ? { returnFocus } : {}) });
  return (
    <div ref={boxRef}>
      <button>first</button>
      <button>last</button>
    </div>
  );
}

function Harness({ returnFocus }: { returnFocus?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  return (
    <div>
      <button onClick={() => setEnabled(true)}>outside</button>
      <FocusTrapBox boxRef={ref} enabled={enabled} returnFocus={returnFocus} />
      <button onClick={() => setEnabled(false)}>disable</button>
    </div>
  );
}

describe('useFocusTrap', () => {
  it('focuses the first focusable element when enabled', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByText('outside'));
    expect(screen.getByText('first')).toHaveFocus();
  });

  it('cycles focus with Tab and Shift+Tab', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByText('outside'));
    const first = screen.getByText('first');
    const last = screen.getByText('last');
    last.focus();
    fireEvent.keyDown(last, { key: 'Tab' });
    expect(first).toHaveFocus();
    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true });
    expect(last).toHaveFocus();
  });

  it('returns focus to the previously focused element on disable', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const outside = screen.getByText('outside');
    await user.click(outside);
    expect(screen.getByText('first')).toHaveFocus();
    await user.click(screen.getByText('disable'));
    expect(outside).toHaveFocus();
  });

  it('does not return focus when returnFocus is false', async () => {
    const user = userEvent.setup();
    render(<Harness returnFocus={false} />);
    await user.click(screen.getByText('outside'));
    await user.click(screen.getByText('disable'));
    expect(screen.getByText('outside')).not.toHaveFocus();
  });
});

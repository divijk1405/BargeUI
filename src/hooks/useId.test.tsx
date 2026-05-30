import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { useId } from './useId';

function Probe({ id, testId }: { id?: string; testId: string }) {
  const resolved = useId(id);
  return <span data-testid={testId}>{resolved}</span>;
}

describe('useId', () => {
  it('returns the provided id verbatim when given one', () => {
    render(<Probe id="custom-id" testId="probe" />);
    expect(screen.getByTestId('probe')).toHaveTextContent('custom-id');
  });

  it('generates a non-empty id when none is provided', () => {
    render(<Probe testId="probe" />);
    expect(screen.getByTestId('probe').textContent).toBeTruthy();
  });

  it('generates unique ids across instances', () => {
    render(
      <>
        <Probe testId="a" />
        <Probe testId="b" />
      </>,
    );
    const a = screen.getByTestId('a').textContent;
    const b = screen.getByTestId('b').textContent;
    expect(a).not.toBe(b);
  });

  it('keeps the id stable across re-renders', () => {
    const { rerender } = render(<Probe testId="probe" />);
    const first = screen.getByTestId('probe').textContent;
    rerender(<Probe testId="probe" />);
    expect(screen.getByTestId('probe').textContent).toBe(first);
  });
});

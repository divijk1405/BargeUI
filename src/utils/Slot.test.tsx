import { describe, it, expect, vi } from 'vitest';
import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Slot } from './Slot';
import { composeRefs, mergeProps } from './mergeProps';

describe('Slot', () => {
  it('merges className onto the child', () => {
    render(
      <Slot className="from-slot">
        <button className="from-child">Click</button>
      </Slot>,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveClass('from-slot');
    expect(button).toHaveClass('from-child');
  });

  it('shallow-merges style', () => {
    render(
      <Slot style={{ color: 'red', margin: '4px' }}>
        <button style={{ color: 'blue' }}>Click</button>
      </Slot>,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveStyle({ color: 'rgb(0, 0, 255)', margin: '4px' });
  });

  it('composes event handlers (child first, then slot)', async () => {
    const order: string[] = [];
    const user = userEvent.setup();
    render(
      <Slot onClick={() => order.push('slot')}>
        <button onClick={() => order.push('child')}>Click</button>
      </Slot>,
    );
    await user.click(screen.getByRole('button'));
    expect(order).toEqual(['child', 'slot']);
  });

  it('lets the child override non-handler, non-class props', () => {
    render(
      <Slot title="slot-title" id="slot-id">
        <button title="child-title">Click</button>
      </Slot>,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('title', 'child-title');
    expect(button).toHaveAttribute('id', 'slot-id');
  });

  it('forwards a ref to the child element', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Slot ref={ref}>
        <button>Click</button>
      </Slot>,
    );
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('throws when given more than one child', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() =>
      render(
        <Slot>
          <button>One</button>
          <button>Two</button>
        </Slot>,
      ),
    ).toThrow();
    spy.mockRestore();
  });

  it('throws when the child is not a valid element', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Slot>plain text</Slot>)).toThrow(/single React element/);
    spy.mockRestore();
  });
});

describe('composeRefs', () => {
  it('assigns to both callback and object refs', () => {
    const obj = createRef<HTMLDivElement>();
    let called: HTMLDivElement | null = null;
    const node = document.createElement('div');
    composeRefs<HTMLDivElement>(obj, (n) => (called = n))(node);
    expect(obj.current).toBe(node);
    expect(called).toBe(node);
  });
});

describe('mergeProps', () => {
  it('falls back to the defined handler when only one side has it', () => {
    const fn = vi.fn();
    const merged = mergeProps({ onClick: fn }, {});
    expect(merged['onClick']).toBe(fn);
  });
});

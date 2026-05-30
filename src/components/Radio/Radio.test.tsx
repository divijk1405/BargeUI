import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { RadioGroup } from './RadioGroup';
import { Radio } from './Radio';

function Group(props: Partial<React.ComponentProps<typeof RadioGroup>>) {
  return (
    <RadioGroup aria-label="Plan" {...props}>
      <Radio value="free" label="Free" />
      <Radio value="pro" label="Pro" />
      <Radio value="team" label="Team" />
    </RadioGroup>
  );
}

describe('RadioGroup', () => {
  it('renders a radiogroup with radios', () => {
    render(<Group />);
    expect(screen.getByRole('radiogroup', { name: 'Plan' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(3);
  });

  it('selects a radio on click', async () => {
    const user = userEvent.setup();
    render(<Group />);
    await user.click(screen.getByRole('radio', { name: 'Pro' }));
    expect(screen.getByRole('radio', { name: 'Pro' })).toHaveAttribute('aria-checked', 'true');
  });

  it('moves selection with arrow keys (automatic activation)', async () => {
    const user = userEvent.setup();
    render(<Group />);
    await user.tab(); // focus the first (roving) radio
    expect(screen.getByRole('radio', { name: 'Free' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    const pro = screen.getByRole('radio', { name: 'Pro' });
    expect(pro).toHaveFocus();
    expect(pro).toHaveAttribute('aria-checked', 'true');
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('radio', { name: 'Free' })).toHaveAttribute('aria-checked', 'true');
  });

  it('wraps with arrow keys and jumps with Home/End', async () => {
    const user = userEvent.setup();
    render(<Group />);
    await user.tab();
    await user.keyboard('{ArrowUp}'); // wrap from first to last
    expect(screen.getByRole('radio', { name: 'Team' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('radio', { name: 'Free' })).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('radio', { name: 'Team' })).toHaveFocus();
  });

  it('applies roving tabindex (selected = 0, rest = -1)', async () => {
    const user = userEvent.setup();
    render(<Group defaultValue="pro" />);
    expect(screen.getByRole('radio', { name: 'Pro' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('radio', { name: 'Free' })).toHaveAttribute('tabindex', '-1');
    // Nothing else is tabbable.
    await user.tab();
    expect(screen.getByRole('radio', { name: 'Pro' })).toHaveFocus();
  });

  it('skips a disabled radio during navigation', async () => {
    const user = userEvent.setup();
    render(
      <RadioGroup aria-label="Plan">
        <Radio value="a" label="A" />
        <Radio value="b" label="B" disabled />
        <Radio value="c" label="C" />
      </RadioGroup>,
    );
    await user.tab();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: 'C' })).toHaveFocus();
  });

  it('supports controlled usage', async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(<Group value="free" onValueChange={onValueChange} />);
    await user.click(screen.getByRole('radio', { name: 'Team' }));
    expect(onValueChange).toHaveBeenCalledWith('team');
    // Controlled: stays on the provided value until the parent updates it.
    expect(screen.getByRole('radio', { name: 'Free' })).toHaveAttribute('aria-checked', 'true');
  });

  it('throws when a Radio is used outside a group', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Radio value="x" />)).toThrow(/within a <RadioGroup>/);
    spy.mockRestore();
  });

  it('has no axe violations', async () => {
    const { container } = render(<Group defaultValue="free" />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

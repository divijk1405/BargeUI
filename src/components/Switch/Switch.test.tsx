import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { Switch } from './Switch';

describe('Switch', () => {
  it('renders role="switch" unchecked by default', () => {
    render(<Switch label="Wi-Fi" />);
    const sw = screen.getByRole('switch', { name: 'Wi-Fi' });
    expect(sw).toHaveAttribute('aria-checked', 'false');
  });

  it('toggles on click', async () => {
    const user = userEvent.setup();
    render(<Switch label="Wi-Fi" />);
    const sw = screen.getByRole('switch');
    await user.click(sw);
    expect(sw).toHaveAttribute('aria-checked', 'true');
    await user.click(sw);
    expect(sw).toHaveAttribute('aria-checked', 'false');
  });

  it('toggles with the keyboard', async () => {
    const user = userEvent.setup();
    render(<Switch label="Wi-Fi" />);
    const sw = screen.getByRole('switch');
    await user.tab();
    expect(sw).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(sw).toHaveAttribute('aria-checked', 'true');
    await user.keyboard(' ');
    expect(sw).toHaveAttribute('aria-checked', 'false');
  });

  it('calls onCheckedChange with the next state', async () => {
    const onCheckedChange = vi.fn();
    const user = userEvent.setup();
    render(<Switch label="Wi-Fi" onCheckedChange={onCheckedChange} />);
    await user.click(screen.getByRole('switch'));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it('supports controlled usage', async () => {
    const onCheckedChange = vi.fn();
    const user = userEvent.setup();
    render(<Switch label="Wi-Fi" checked={false} onCheckedChange={onCheckedChange} />);
    const sw = screen.getByRole('switch');
    await user.click(sw);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    // Controlled: visual state stays until the parent updates `checked`.
    expect(sw).toHaveAttribute('aria-checked', 'false');
  });

  it('respects disabled', async () => {
    const onCheckedChange = vi.fn();
    const user = userEvent.setup();
    render(<Switch label="Wi-Fi" disabled onCheckedChange={onCheckedChange} />);
    const sw = screen.getByRole('switch');
    expect(sw).toBeDisabled();
    await user.click(sw);
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it('has no axe violations', async () => {
    const { container } = render(<Switch label="Wi-Fi" />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

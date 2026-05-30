import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { Tabs, type TabsRootProps } from './Tabs';

function TabsExample(props: Partial<TabsRootProps>) {
  return (
    <Tabs.Root {...props}>
      <Tabs.List aria-label="Sections">
        <Tabs.Tab value="account">Account</Tabs.Tab>
        <Tabs.Tab value="password">Password</Tabs.Tab>
        <Tabs.Tab value="team" disabled>
          Team
        </Tabs.Tab>
        <Tabs.Tab value="billing">Billing</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panels>
        <Tabs.Panel value="account">Account panel</Tabs.Panel>
        <Tabs.Panel value="password">Password panel</Tabs.Panel>
        <Tabs.Panel value="team">Team panel</Tabs.Panel>
        <Tabs.Panel value="billing">Billing panel</Tabs.Panel>
      </Tabs.Panels>
    </Tabs.Root>
  );
}

describe('Tabs', () => {
  it('renders the tablist, tabs, and the selected panel', () => {
    render(<TabsExample />);
    expect(screen.getByRole('tablist', { name: 'Sections' })).toBeInTheDocument();
    expect(screen.getAllByRole('tab')).toHaveLength(4);
    // First tab is selected by default; its panel is visible.
    expect(screen.getByRole('tab', { name: 'Account' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel', { name: 'Account' })).toHaveTextContent('Account panel');
  });

  it('wires aria-controls / aria-labelledby between tab and panel', () => {
    render(<TabsExample defaultValue="password" />);
    const tab = screen.getByRole('tab', { name: 'Password' });
    const panel = screen.getByRole('tabpanel', { name: 'Password' });
    expect(tab).toHaveAttribute('aria-controls', panel.id);
    expect(panel).toHaveAttribute('aria-labelledby', tab.id);
  });

  it('hides unselected panels', () => {
    render(<TabsExample />);
    // Only the selected panel is exposed; others are hidden.
    expect(screen.getAllByRole('tabpanel')).toHaveLength(1);
  });

  it('selects a tab on click', async () => {
    const user = userEvent.setup();
    render(<TabsExample />);
    await user.click(screen.getByRole('tab', { name: 'Billing' }));
    expect(screen.getByRole('tab', { name: 'Billing' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel', { name: 'Billing' })).toBeInTheDocument();
  });

  it('navigates with arrow keys and selects automatically', async () => {
    const user = userEvent.setup();
    render(<TabsExample />);
    await user.tab(); // focus the selected (first) tab
    expect(screen.getByRole('tab', { name: 'Account' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    const password = screen.getByRole('tab', { name: 'Password' });
    expect(password).toHaveFocus();
    expect(password).toHaveAttribute('aria-selected', 'true');
  });

  it('skips disabled tabs during navigation', async () => {
    const user = userEvent.setup();
    render(<TabsExample defaultValue="password" />);
    await user.tab();
    await user.keyboard('{ArrowRight}'); // Password -> (skip Team) -> Billing
    expect(screen.getByRole('tab', { name: 'Billing' })).toHaveFocus();
  });

  it('wraps and supports Home/End', async () => {
    const user = userEvent.setup();
    render(<TabsExample />);
    await user.tab();
    await user.keyboard('{ArrowLeft}'); // wrap to last (Billing)
    expect(screen.getByRole('tab', { name: 'Billing' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: 'Account' })).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Billing' })).toHaveFocus();
  });

  it('manual mode moves focus without selecting until Enter/Space', async () => {
    const user = userEvent.setup();
    render(<TabsExample activationMode="manual" />);
    await user.tab();
    await user.keyboard('{ArrowRight}');
    const password = screen.getByRole('tab', { name: 'Password' });
    expect(password).toHaveFocus();
    // Not selected yet.
    expect(password).toHaveAttribute('aria-selected', 'false');
    await user.keyboard('{Enter}');
    expect(password).toHaveAttribute('aria-selected', 'true');
  });

  it('supports vertical orientation with Up/Down', async () => {
    const user = userEvent.setup();
    render(<TabsExample orientation="vertical" />);
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical');
    await user.tab();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('tab', { name: 'Password' })).toHaveFocus();
  });

  it('applies roving tabindex', () => {
    render(<TabsExample defaultValue="password" />);
    expect(screen.getByRole('tab', { name: 'Password' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tab', { name: 'Account' })).toHaveAttribute('tabindex', '-1');
  });

  it('supports controlled usage', async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(<TabsExample value="account" onValueChange={onValueChange} />);
    await user.click(screen.getByRole('tab', { name: 'Billing' }));
    expect(onValueChange).toHaveBeenCalledWith('billing');
    // Controlled: stays on the provided value.
    expect(screen.getByRole('tab', { name: 'Account' })).toHaveAttribute('aria-selected', 'true');
  });

  it('throws when a part is used outside Tabs.Root', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Tabs.Tab value="x">X</Tabs.Tab>)).toThrow(/within <Tabs.Root>/);
    spy.mockRestore();
  });

  it('has no axe violations', async () => {
    const { container } = render(<TabsExample />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

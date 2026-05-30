import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { Select, type SelectRootProps } from './Select';

function BasicSelect(props: Partial<SelectRootProps> = {}) {
  return (
    <Select.Root placeholder="Pick a fruit" {...props}>
      <Select.Trigger aria-label="Fruit" />
      <Select.Content>
        <Select.Option value="apple">Apple</Select.Option>
        <Select.Option value="banana">Banana</Select.Option>
        <Select.Option value="cherry" disabled>
          Cherry
        </Select.Option>
        <Select.Option value="date">Date</Select.Option>
      </Select.Content>
    </Select.Root>
  );
}

describe('Select', () => {
  it('renders a combobox trigger with placeholder', () => {
    render(<BasicSelect />);
    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveTextContent('Pick a fruit');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveAttribute('aria-haspopup', 'listbox');
  });

  it('opens the listbox on click', async () => {
    const user = userEvent.setup();
    render(<BasicSelect />);
    await user.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(4);
  });

  it('selects an option (single) and closes', async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(<BasicSelect onValueChange={onValueChange} />);
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('option', { name: 'Banana' }));
    expect(onValueChange).toHaveBeenCalledWith('banana');
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    expect(screen.getByRole('combobox')).toHaveTextContent('banana');
  });

  it('navigates with the keyboard and selects with Enter', async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(<BasicSelect onValueChange={onValueChange} />);
    await user.tab();
    await user.keyboard('{ArrowDown}'); // open, active = Apple
    const trigger = screen.getByRole('combobox');
    const apple = screen.getByRole('option', { name: 'Apple' });
    expect(trigger).toHaveAttribute('aria-activedescendant', apple.id);
    await user.keyboard('{ArrowDown}'); // active = Banana (skips nothing yet)
    await user.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenCalledWith('banana');
  });

  it('skips disabled options while navigating', async () => {
    const user = userEvent.setup();
    render(<BasicSelect defaultValue="banana" />);
    await user.tab();
    await user.keyboard('{ArrowDown}'); // open, active = Banana (selected)
    await user.keyboard('{ArrowDown}'); // skip disabled Cherry -> Date
    const trigger = screen.getByRole('combobox');
    const date = screen.getByRole('option', { name: 'Date' });
    expect(trigger).toHaveAttribute('aria-activedescendant', date.id);
  });

  it('supports type-ahead', async () => {
    const user = userEvent.setup();
    render(<BasicSelect />);
    await user.tab();
    await user.keyboard('{ArrowDown}'); // open
    await user.keyboard('d'); // jump to Date
    const trigger = screen.getByRole('combobox');
    const date = screen.getByRole('option', { name: 'Date' });
    expect(trigger).toHaveAttribute('aria-activedescendant', date.id);
  });

  it('closes on Escape', async () => {
    const user = userEvent.setup();
    render(<BasicSelect />);
    await user.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
  });

  it('supports multiple selection and stays open', async () => {
    const user = userEvent.setup();
    render(<BasicSelect multiple />);
    await user.click(screen.getByRole('combobox'));
    const listbox = screen.getByRole('listbox');
    expect(listbox).toHaveAttribute('aria-multiselectable', 'true');
    await user.click(screen.getByRole('option', { name: 'Apple' }));
    await user.click(screen.getByRole('option', { name: 'Banana' }));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Apple' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('option', { name: 'Banana' })).toHaveAttribute('aria-selected', 'true');
  });

  it('does not select a disabled option', async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(<BasicSelect onValueChange={onValueChange} />);
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('option', { name: 'Cherry' }));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('filters options when filterable', async () => {
    const user = userEvent.setup();
    render(<BasicSelect filterable />);
    // When filterable the trigger is a plain button; the filter input is the combobox.
    await user.click(screen.getByRole('button'));
    const filter = screen.getByPlaceholderText('Filter…');
    await user.type(filter, 'ch');
    expect(screen.getByRole('option', { name: 'Cherry' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Apple' })).not.toBeInTheDocument();
  });

  it('renders grouped options', async () => {
    const user = userEvent.setup();
    render(
      <Select.Root placeholder="Pick">
        <Select.Trigger />
        <Select.Content>
          <Select.Group label="Citrus">
            <Select.Option value="orange">Orange</Select.Option>
            <Select.Option value="lemon">Lemon</Select.Option>
          </Select.Group>
          <Select.Group label="Berries">
            <Select.Option value="strawberry">Strawberry</Select.Option>
          </Select.Group>
        </Select.Content>
      </Select.Root>,
    );
    await user.click(screen.getByRole('combobox'));
    expect(screen.getByRole('group', { name: 'Citrus' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Berries' })).toBeInTheDocument();
  });

  it('supports controlled usage', async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(<BasicSelect value="apple" onValueChange={onValueChange} />);
    expect(screen.getByRole('combobox')).toHaveTextContent('apple');
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('option', { name: 'Date' }));
    expect(onValueChange).toHaveBeenCalledWith('date');
    // Controlled: display stays until the prop changes.
    expect(screen.getByRole('combobox')).toHaveTextContent('apple');
  });

  it('throws when a part is used outside Select.Root', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Select.Trigger />)).toThrow(/within <Select.Root>/);
    spy.mockRestore();
  });

  it('has no axe violations when open', async () => {
    const user = userEvent.setup();
    const { baseElement } = render(<BasicSelect />);
    await user.click(screen.getByRole('combobox'));
    const results = await axe(baseElement, { rules: { region: { enabled: false } } });
    expect(results).toHaveNoViolations();
  });
});

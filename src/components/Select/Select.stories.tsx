import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Select } from './Select';

const meta: Meta = {
  title: 'Components/Select',
  parameters: { layout: 'centered' },
};
export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => (
    <Select.Root placeholder="Select a fruit">
      <Select.Trigger aria-label="Fruit" />
      <Select.Content>
        <Select.Option value="apple">Apple</Select.Option>
        <Select.Option value="banana">Banana</Select.Option>
        <Select.Option value="cherry">Cherry</Select.Option>
        <Select.Option value="grape" disabled>
          Grape (out of season)
        </Select.Option>
        <Select.Option value="orange">Orange</Select.Option>
      </Select.Content>
    </Select.Root>
  ),
};

export const Grouped: Story = {
  render: () => (
    <Select.Root placeholder="Select a food">
      <Select.Trigger aria-label="Food" />
      <Select.Content>
        <Select.Group label="Fruit">
          <Select.Option value="apple">Apple</Select.Option>
          <Select.Option value="banana">Banana</Select.Option>
        </Select.Group>
        <Select.Group label="Vegetable">
          <Select.Option value="carrot">Carrot</Select.Option>
          <Select.Option value="pea">Pea</Select.Option>
        </Select.Group>
      </Select.Content>
    </Select.Root>
  ),
};

export const MultiSelect: Story = {
  render: () => (
    <Select.Root multiple placeholder="Select toppings">
      <Select.Trigger aria-label="Toppings" />
      <Select.Content>
        <Select.Option value="cheese">Cheese</Select.Option>
        <Select.Option value="pepperoni">Pepperoni</Select.Option>
        <Select.Option value="mushroom">Mushroom</Select.Option>
        <Select.Option value="onion">Onion</Select.Option>
      </Select.Content>
    </Select.Root>
  ),
};

export const Filterable: Story = {
  render: () => (
    <Select.Root filterable placeholder="Search a country">
      <Select.Trigger aria-label="Country" />
      <Select.Content>
        {['Australia', 'Brazil', 'Canada', 'Denmark', 'France', 'Germany', 'India', 'Japan'].map(
          (country) => (
            <Select.Option key={country} value={country.toLowerCase()}>
              {country}
            </Select.Option>
          ),
        )}
      </Select.Content>
    </Select.Root>
  ),
};

export const Controlled: Story = {
  render: () => {
    function ControlledSelect() {
      const [value, setValue] = useState('banana');
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-space-3)' }}>
          <Select.Root value={value} onValueChange={(v) => setValue(v as string)}>
            <Select.Trigger aria-label="Fruit" />
            <Select.Content>
              <Select.Option value="apple">Apple</Select.Option>
              <Select.Option value="banana">Banana</Select.Option>
              <Select.Option value="cherry">Cherry</Select.Option>
            </Select.Content>
          </Select.Root>
          <p style={{ margin: 0, fontSize: 'var(--bui-font-size-sm)' }}>
            Selected: <strong>{value}</strong>
          </p>
        </div>
      );
    }
    return <ControlledSelect />;
  },
};

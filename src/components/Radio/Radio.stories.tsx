import type { Meta, StoryObj } from '@storybook/react';
import { RadioGroup } from './RadioGroup';
import { Radio } from './Radio';

const meta: Meta<typeof RadioGroup> = {
  title: 'Components/Forms/Radio',
  component: RadioGroup,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
};
export default meta;

type Story = StoryObj<typeof RadioGroup>;

export const Vertical: Story = {
  render: (args) => (
    <RadioGroup aria-label="Plan" defaultValue="pro" {...args}>
      <Radio value="free" label="Free" />
      <Radio value="pro" label="Pro" />
      <Radio value="team" label="Team" />
    </RadioGroup>
  ),
};

export const Horizontal: Story = {
  render: (args) => (
    <RadioGroup aria-label="Size" orientation="horizontal" defaultValue="m" {...args}>
      <Radio value="s" label="S" />
      <Radio value="m" label="M" />
      <Radio value="l" label="L" />
    </RadioGroup>
  ),
};

export const WithDisabledOption: Story = {
  render: (args) => (
    <RadioGroup aria-label="Plan" defaultValue="free" {...args}>
      <Radio value="free" label="Free" />
      <Radio value="pro" label="Pro (sold out)" disabled />
      <Radio value="team" label="Team" />
    </RadioGroup>
  ),
};

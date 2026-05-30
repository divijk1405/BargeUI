import type { Meta, StoryObj } from '@storybook/react';
import { Input } from './Input';

const meta: Meta<typeof Input> = {
  title: 'Components/Forms/Input',
  component: Input,
  tags: ['autodocs'],
  args: { label: 'Email', placeholder: 'you@example.com' },
  argTypes: { size: { control: 'radio', options: ['sm', 'md', 'lg'] } },
  parameters: { layout: 'centered' },
};
export default meta;

type Story = StoryObj<typeof Input>;

export const Default: Story = {};

export const WithHelperText: Story = {
  args: { helperText: "We'll never share your email." },
};

export const ErrorState: Story = {
  args: { error: 'Please enter a valid email address.', defaultValue: 'not-an-email' },
};

export const Disabled: Story = { args: { disabled: true, defaultValue: 'you@example.com' } };

export const WithPrefixSuffix: Story = {
  args: { label: 'Amount', placeholder: '0.00', prefix: '$', suffix: 'USD' },
};

export const Password: Story = {
  args: { label: 'Password', type: 'password', defaultValue: 'super-secret' },
};

export const Clearable: Story = {
  args: { label: 'Search', type: 'search', defaultValue: 'bargeui', clearable: true },
};

export const Sizes: Story = {
  render: (args) => (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-space-4)', width: 280 }}
    >
      <Input {...args} size="sm" label="Small" />
      <Input {...args} size="md" label="Medium" />
      <Input {...args} size="lg" label="Large" />
    </div>
  ),
};

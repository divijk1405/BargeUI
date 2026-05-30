import type { Meta, StoryObj } from '@storybook/react';
import { Tooltip, type TooltipPlacement } from './Tooltip';
import { Button } from '../Button';

const meta: Meta<typeof Tooltip> = {
  title: 'Components/Tooltip',
  component: Tooltip,
  parameters: { layout: 'centered' },
};
export default meta;

type Story = StoryObj<typeof Tooltip>;

export const Default: Story = {
  render: () => (
    <Tooltip content="Saves your changes">
      <Button>Hover or focus me</Button>
    </Tooltip>
  ),
};

const PLACEMENTS: TooltipPlacement[] = [
  'top-start',
  'top',
  'top-end',
  'left-start',
  'right-start',
  'left',
  'right',
  'left-end',
  'right-end',
  'bottom-start',
  'bottom',
  'bottom-end',
];

export const Placements: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
        gap: 'var(--bui-space-6)',
        placeItems: 'center',
        padding: 'var(--bui-space-12)',
      }}
    >
      {PLACEMENTS.map((placement) => (
        <Tooltip key={placement} content={placement} placement={placement} openDelay={0}>
          <Button variant="outline" size="sm">
            {placement}
          </Button>
        </Tooltip>
      ))}
    </div>
  ),
};

export const DisabledTrigger: Story = {
  render: () => (
    <Tooltip content="This action is currently unavailable">
      <Button disabled>Disabled button</Button>
    </Tooltip>
  ),
};

export const FieldDescriber: Story = {
  render: () => (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--bui-space-2)' }}>
      API key
      <Tooltip content="Found under Settings → Developer → API keys">
        <button
          type="button"
          aria-label="Help"
          style={{
            width: 20,
            height: 20,
            borderRadius: 'var(--bui-radius-full)',
            border: '1px solid var(--bui-color-border-strong)',
            background: 'var(--bui-color-surface)',
            color: 'var(--bui-color-foreground-muted)',
            cursor: 'help',
          }}
        >
          ?
        </button>
      </Tooltip>
    </span>
  ),
};

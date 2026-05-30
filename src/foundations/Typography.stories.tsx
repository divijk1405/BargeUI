import type { Meta, StoryObj } from '@storybook/react';
import { labelStyle } from './foundations';

const meta: Meta = {
  title: 'Foundations/Typography',
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj;

const SIZES = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl'];
const WEIGHTS: Array<{ key: string; label: string }> = [
  { key: 'regular', label: 'Regular 400' },
  { key: 'medium', label: 'Medium 500' },
  { key: 'semibold', label: 'Semibold 600' },
  { key: 'bold', label: 'Bold 700' },
];

/** Font-size ramp from xs to 3xl. */
export const SizeRamp: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-space-3)' }}>
      {SIZES.map((size) => (
        <div
          key={size}
          style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--bui-space-4)' }}
        >
          <span style={{ ...labelStyle, width: 64 }}>{size}</span>
          <span style={{ fontSize: `var(--bui-font-size-${size})` }}>The quick brown fox</span>
        </div>
      ))}
    </div>
  ),
};

/** Font weights at the base size. */
export const Weights: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-space-3)' }}>
      {WEIGHTS.map(({ key, label }) => (
        <div
          key={key}
          style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--bui-space-4)' }}
        >
          <span style={{ ...labelStyle, width: 120 }}>{label}</span>
          <span
            style={{
              fontSize: 'var(--bui-font-size-lg)',
              fontWeight: `var(--bui-font-weight-${key})` as React.CSSProperties['fontWeight'],
            }}
          >
            The quick brown fox
          </span>
        </div>
      ))}
    </div>
  ),
};

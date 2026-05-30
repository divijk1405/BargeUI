import type { Meta, StoryObj } from '@storybook/react';
import { labelStyle } from './foundations';

const meta: Meta = {
  title: 'Foundations/Spacing',
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj;

const SPACES: Array<{ key: string; px: string }> = [
  { key: '0', px: '0px' },
  { key: '0-5', px: '2px' },
  { key: '1', px: '4px' },
  { key: '1-5', px: '6px' },
  { key: '2', px: '8px' },
  { key: '3', px: '12px' },
  { key: '4', px: '16px' },
  { key: '6', px: '24px' },
  { key: '8', px: '32px' },
  { key: '12', px: '48px' },
  { key: '16', px: '64px' },
];

/** Spacing scale rendered as a ruler of proportional bars. */
export const Scale: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-space-2)' }}>
      {SPACES.map(({ key, px }) => (
        <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 'var(--bui-space-4)' }}>
          <span style={{ ...labelStyle, width: 96 }}>
            space-{key} · {px}
          </span>
          <div
            style={{
              width: `var(--bui-space-${key})`,
              height: 16,
              background: 'var(--bui-color-primary)',
              borderRadius: 'var(--bui-radius-sm)',
            }}
          />
        </div>
      ))}
    </div>
  ),
};

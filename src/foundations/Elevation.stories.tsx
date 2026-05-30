import type { Meta, StoryObj } from '@storybook/react';
import { Grid, labelStyle } from './foundations';

const meta: Meta = {
  title: 'Foundations/Elevation & Shape',
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj;

const SHADOWS = ['sm', 'md', 'lg', 'xl'];
const RADII = ['sm', 'md', 'lg', 'full'];

function Tile({ children, label }: { children?: React.ReactNode; label: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-space-2)' }}>
      {children}
      <span style={labelStyle}>{label}</span>
    </div>
  );
}

/** Box-shadow elevation scale. */
export const Shadows: Story = {
  render: () => (
    <Grid min={140}>
      {SHADOWS.map((key) => (
        <Tile key={key} label={`shadow-${key}`}>
          <div
            style={{
              height: 72,
              borderRadius: 'var(--bui-radius-lg)',
              background: 'var(--bui-color-surface-raised)',
              boxShadow: `var(--bui-shadow-${key})`,
            }}
          />
        </Tile>
      ))}
    </Grid>
  ),
};

/** Border-radius samples. */
export const Radii: Story = {
  render: () => (
    <Grid min={140}>
      {RADII.map((key) => (
        <Tile key={key} label={`radius-${key}`}>
          <div
            style={{
              height: 72,
              borderRadius: `var(--bui-radius-${key})`,
              background: 'var(--bui-color-primary)',
            }}
          />
        </Tile>
      ))}
    </Grid>
  ),
};

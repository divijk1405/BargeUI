import type { Meta, StoryObj } from '@storybook/react';
import { ColorScale, Swatch, Grid } from './foundations';

const meta: Meta = {
  title: 'Foundations/Colors',
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj;

const FULL_SCALE = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const SEMANTIC_SCALE = [50, 100, 500, 600, 700];

/** Primitive palette — the raw values every semantic token references. */
export const Palette: Story = {
  render: () => (
    <div>
      <ColorScale label="Gray" steps={FULL_SCALE} />
      <ColorScale label="Primary" steps={FULL_SCALE} />
      <ColorScale label="Success" steps={SEMANTIC_SCALE} />
      <ColorScale label="Warning" steps={SEMANTIC_SCALE} />
      <ColorScale label="Danger" steps={SEMANTIC_SCALE} />
      <ColorScale label="Info" steps={SEMANTIC_SCALE} />
    </div>
  ),
};

/** Semantic role tokens — these re-map per theme (toggle the toolbar theme). */
export const SemanticTokens: Story = {
  render: () => (
    <Grid min={130}>
      <Swatch token="--bui-color-background" />
      <Swatch token="--bui-color-surface" />
      <Swatch token="--bui-color-surface-raised" />
      <Swatch token="--bui-color-foreground" />
      <Swatch token="--bui-color-foreground-muted" />
      <Swatch token="--bui-color-border" />
      <Swatch token="--bui-color-primary" />
      <Swatch token="--bui-color-primary-hover" />
      <Swatch token="--bui-color-success" />
      <Swatch token="--bui-color-warning" />
      <Swatch token="--bui-color-danger" />
      <Swatch token="--bui-color-info" />
    </Grid>
  ),
};

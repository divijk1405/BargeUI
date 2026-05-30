import type { Meta, StoryObj } from '@storybook/react';
import { Button, type ButtonVariant, type ButtonSize } from './Button';
import { ButtonGroup } from './ButtonGroup';

const VARIANTS: ButtonVariant[] = [
  'primary',
  'secondary',
  'ghost',
  'outline',
  'destructive',
  'link',
];
const SIZES: ButtonSize[] = ['sm', 'md', 'lg'];

// Small inline icons so stories stay zero-dependency.
const PlusIcon = () => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
const ArrowIcon = () => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const meta: Meta<typeof Button> = {
  title: 'Components/Button',
  component: Button,
  tags: ['autodocs'],
  args: {
    children: 'Button',
    variant: 'primary',
    size: 'md',
  },
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
    size: { control: 'radio', options: SIZES },
    onClick: { action: 'clicked' },
  },
};
export default meta;

type Story = StoryObj<typeof Button>;

export const Playground: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--bui-space-3)', flexWrap: 'wrap' }}>
      {VARIANTS.map((variant) => (
        <Button key={variant} {...args} variant={variant}>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--bui-space-3)', alignItems: 'center' }}>
      {SIZES.map((size) => (
        <Button key={size} {...args} size={size}>
          Size {size}
        </Button>
      ))}
    </div>
  ),
};

/** Full variant × size matrix. */
export const Matrix: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-space-3)' }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: 'flex', gap: 'var(--bui-space-3)', flexWrap: 'wrap' }}>
          {VARIANTS.map((variant) => (
            <Button key={variant} {...args} variant={variant} size={size}>
              {variant}
            </Button>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const Loading: Story = {
  args: { loading: true },
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--bui-space-3)' }}>
      <Button {...args} variant="primary">
        Saving
      </Button>
      <Button {...args} variant="outline">
        Saving
      </Button>
    </div>
  ),
};

export const WithIcons: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--bui-space-3)' }}>
      <Button {...args} iconLeft={<PlusIcon />}>
        Add item
      </Button>
      <Button {...args} variant="outline" iconRight={<ArrowIcon />}>
        Continue
      </Button>
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--bui-space-3)' }}>
      <Button {...args}>Primary</Button>
      <Button {...args} variant="outline">
        Outline
      </Button>
    </div>
  ),
};

/** `asChild` renders the link element while keeping button styling. */
export const AsChildLink: Story = {
  render: (args) => (
    <Button {...args} asChild variant="link">
      <a href="https://example.com" target="_blank" rel="noreferrer">
        Visit example.com
      </a>
    </Button>
  ),
};

export const Group: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-space-4)' }}>
      <ButtonGroup aria-label="Text alignment">
        <Button variant="outline">Left</Button>
        <Button variant="outline">Center</Button>
        <Button variant="outline">Right</Button>
      </ButtonGroup>
      <ButtonGroup orientation="vertical" aria-label="Vertical actions">
        <Button variant="outline">Top</Button>
        <Button variant="outline">Middle</Button>
        <Button variant="outline">Bottom</Button>
      </ButtonGroup>
    </div>
  ),
};

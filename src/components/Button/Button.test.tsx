import { describe, it, expect, vi } from 'vitest';
import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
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

describe('Button', () => {
  it('renders a native button with sensible defaults', () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAttribute('data-variant', 'primary');
    expect(button).toHaveAttribute('data-size', 'md');
  });

  it('respects an explicit type', () => {
    render(<Button type="submit">Submit</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });

  it.each(VARIANTS)('renders the %s variant', (variant) => {
    render(<Button variant={variant}>label</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-variant', variant);
  });

  it.each(SIZES)('renders the %s size', (size) => {
    render(<Button size={size}>label</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-size', size);
  });

  it('fires onClick when activated', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<Button onClick={onClick}>Go</Button>);
    await user.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not fire onClick when disabled', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(
      <Button disabled onClick={onClick}>
        Go
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('forwards arbitrary attributes', () => {
    render(<Button aria-label="custom">x</Button>);
    expect(screen.getByRole('button', { name: 'custom' })).toBeInTheDocument();
  });

  it('forwards a ref to the underlying button', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Ref</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  describe('loading', () => {
    it('disables the button, sets aria-busy, and exposes a loading label', () => {
      render(<Button loading>Save</Button>);
      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
      expect(button).toHaveAttribute('aria-busy', 'true');
      expect(screen.getByText('Loading')).toBeInTheDocument();
    });

    it('supports a custom loadingLabel', () => {
      render(
        <Button loading loadingLabel="Saving…">
          Save
        </Button>,
      );
      expect(screen.getByText('Saving…')).toBeInTheDocument();
    });

    it('does not fire onClick while loading', async () => {
      const onClick = vi.fn();
      const user = userEvent.setup();
      render(
        <Button loading onClick={onClick}>
          Save
        </Button>,
      );
      await user.click(screen.getByRole('button'));
      expect(onClick).not.toHaveBeenCalled();
    });
  });

  describe('icons', () => {
    it('renders left and right icon slots', () => {
      render(
        <Button iconLeft={<span data-testid="left" />} iconRight={<span data-testid="right" />}>
          With icons
        </Button>,
      );
      expect(screen.getByTestId('left')).toBeInTheDocument();
      expect(screen.getByTestId('right')).toBeInTheDocument();
    });
  });

  describe('keyboard', () => {
    it('is focusable via Tab', async () => {
      const user = userEvent.setup();
      render(<Button>Focus me</Button>);
      await user.tab();
      expect(screen.getByRole('button')).toHaveFocus();
    });

    it('activates on Enter and Space', async () => {
      const onClick = vi.fn();
      const user = userEvent.setup();
      render(<Button onClick={onClick}>Press</Button>);
      await user.tab();
      await user.keyboard('{Enter}');
      await user.keyboard(' ');
      expect(onClick).toHaveBeenCalledTimes(2);
    });
  });

  describe('asChild', () => {
    it('renders the child element and merges props', () => {
      render(
        <Button asChild variant="link" iconLeft={<span data-testid="icon" />}>
          <a href="/home">Home</a>
        </Button>,
      );
      const link = screen.getByRole('link', { name: 'Home' });
      expect(link.tagName).toBe('A');
      expect(link).toHaveAttribute('href', '/home');
      expect(link).toHaveAttribute('data-variant', 'link');
      expect(screen.getByTestId('icon')).toBeInTheDocument();
    });

    it('composes the consumer onClick and the child onClick', async () => {
      const buttonClick = vi.fn();
      const childClick = vi.fn();
      const user = userEvent.setup();
      render(
        <Button asChild onClick={buttonClick}>
          <a href="#x" onClick={childClick}>
            Link
          </a>
        </Button>,
      );
      await user.click(screen.getByRole('link'));
      expect(childClick).toHaveBeenCalledTimes(1);
      expect(buttonClick).toHaveBeenCalledTimes(1);
    });

    it('marks a disabled asChild element and blocks its click', async () => {
      const onClick = vi.fn();
      const user = userEvent.setup();
      render(
        <Button asChild disabled onClick={onClick}>
          <a href="#x">Link</a>
        </Button>,
      );
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('aria-disabled', 'true');
      expect(link).toHaveAttribute('tabindex', '-1');
      await user.click(link);
      expect(onClick).not.toHaveBeenCalled();
    });

    it('throws when asChild has no valid element child', () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
      expect(() => render(<Button asChild>plain text</Button>)).toThrow(/single React element/);
      spy.mockRestore();
    });
  });

  describe('accessibility', () => {
    it('has no axe violations by default', async () => {
      const { container } = render(<Button>Accessible</Button>);
      expect(await axe(container)).toHaveNoViolations();
    });

    it('has no axe violations while loading', async () => {
      const { container } = render(<Button loading>Accessible</Button>);
      expect(await axe(container)).toHaveNoViolations();
    });
  });
});

describe('ButtonGroup', () => {
  it('renders a role=group containing its buttons', () => {
    render(
      <ButtonGroup aria-label="Text alignment">
        <Button>Left</Button>
        <Button>Center</Button>
        <Button>Right</Button>
      </ButtonGroup>,
    );
    const group = screen.getByRole('group', { name: 'Text alignment' });
    expect(group).toHaveAttribute('data-orientation', 'horizontal');
    expect(screen.getAllByRole('button')).toHaveLength(3);
  });

  it('supports a vertical orientation', () => {
    render(
      <ButtonGroup orientation="vertical" aria-label="Stack">
        <Button>Top</Button>
        <Button>Bottom</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole('group')).toHaveAttribute('data-orientation', 'vertical');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <ButtonGroup aria-label="Actions">
        <Button>One</Button>
        <Button>Two</Button>
      </ButtonGroup>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

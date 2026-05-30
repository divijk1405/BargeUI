import { describe, it, expect, vi } from 'vitest';
import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { Input } from './Input';

describe('Input', () => {
  it('associates the label with the input', () => {
    render(<Input label="Email" />);
    const input = screen.getByLabelText('Email');
    expect(input).toBeInstanceOf(HTMLInputElement);
  });

  it('links helper text via aria-describedby', () => {
    render(<Input label="Email" helperText="We never share it" />);
    const input = screen.getByLabelText('Email');
    const helper = screen.getByText('We never share it');
    expect(input).toHaveAttribute('aria-describedby', expect.stringContaining(helper.id));
  });

  it('marks the field invalid and links the error message', () => {
    render(<Input label="Email" error="Required" />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    const error = screen.getByText('Required');
    expect(input.getAttribute('aria-describedby')).toContain(error.id);
  });

  it('supports boolean error without a message', () => {
    render(<Input label="Email" error />);
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
  });

  it('works as a controlled input', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState('');
      return <Input label="Name" value={value} onChange={(e) => setValue(e.target.value)} />;
    }
    render(<Controlled />);
    const input = screen.getByLabelText<HTMLInputElement>('Name');
    await user.type(input, 'Ada');
    expect(input.value).toBe('Ada');
  });

  it('works uncontrolled with defaultValue', () => {
    render(<Input label="Name" defaultValue="Grace" />);
    expect(screen.getByLabelText<HTMLInputElement>('Name').value).toBe('Grace');
  });

  it('toggles password visibility', async () => {
    const user = userEvent.setup();
    render(<Input label="Password" type="password" defaultValue="secret" />);
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: /show password/i }));
    expect(input).toHaveAttribute('type', 'text');
    await user.click(screen.getByRole('button', { name: /hide password/i }));
    expect(input).toHaveAttribute('type', 'password');
  });

  it('clears the value via the clear button', async () => {
    const onClear = vi.fn();
    const user = userEvent.setup();
    render(<Input label="Search" defaultValue="hello" clearable onClear={onClear} />);
    const input = screen.getByLabelText<HTMLInputElement>('Search');
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(input.value).toBe('');
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('renders prefix and suffix content', () => {
    render(<Input label="Amount" prefix={<span>$</span>} suffix={<span>USD</span>} />);
    expect(screen.getByText('$')).toBeInTheDocument();
    expect(screen.getByText('USD')).toBeInTheDocument();
  });

  it('respects disabled', () => {
    render(<Input label="Email" disabled />);
    expect(screen.getByLabelText('Email')).toBeDisabled();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <Input label="Email" helperText="Helper" type="password" defaultValue="x" clearable />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

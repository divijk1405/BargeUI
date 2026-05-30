import { useState, type FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Input } from '../Input';
import { Checkbox } from '../Checkbox';
import { Switch } from '../Switch';
import { RadioGroup, Radio } from '../Radio';
import { Button } from '../Button';

const meta: Meta = {
  title: 'Components/Forms/Form validation',
  parameters: { layout: 'centered' },
};
export default meta;

type Story = StoryObj;

/** All form primitives composed into one keyboard-operable, validated form. */
export const SignUp: Story = {
  render: () => {
    function Form() {
      const [email, setEmail] = useState('');
      const [accepted, setAccepted] = useState(false);
      const [plan, setPlan] = useState('free');
      const [submitted, setSubmitted] = useState(false);

      const emailError =
        submitted && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
          ? 'Enter a valid email address.'
          : undefined;
      const termsError = submitted && !accepted ? 'You must accept the terms.' : undefined;

      const onSubmit = (event: FormEvent) => {
        event.preventDefault();
        setSubmitted(true);
      };

      return (
        <form
          onSubmit={onSubmit}
          noValidate
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--bui-space-4)',
            width: 320,
          }}
        >
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            {...(emailError ? { error: emailError } : {})}
          />
          <Input label="Password" type="password" helperText="At least 8 characters." />
          <RadioGroup aria-label="Plan" value={plan} onValueChange={setPlan}>
            <Radio value="free" label="Free" />
            <Radio value="pro" label="Pro" />
            <Radio value="team" label="Team" />
          </RadioGroup>
          <Switch label="Subscribe to the newsletter" defaultChecked />
          <Checkbox
            label="I accept the terms and conditions"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
          />
          {termsError && (
            <p
              style={{
                margin: 0,
                color: 'var(--bui-color-danger)',
                fontSize: 'var(--bui-font-size-sm)',
              }}
            >
              {termsError}
            </p>
          )}
          <Button type="submit">Create account</Button>
        </form>
      );
    }
    return <Form />;
  },
};

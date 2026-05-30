import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { Tooltip, type TooltipProps } from './Tooltip';

function renderTooltip(props: Partial<TooltipProps> = {}) {
  return render(
    <Tooltip content="Save changes" openDelay={0} closeDelay={0} {...props}>
      <button>Save</button>
    </Tooltip>,
  );
}

describe('Tooltip', () => {
  it('shows on hover and hides on leave', async () => {
    const user = userEvent.setup();
    renderTooltip();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    await user.hover(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Save changes');
    await user.unhover(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });

  it('shows on focus and hides on blur', async () => {
    const user = userEvent.setup();
    renderTooltip();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus();
    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
    await user.tab();
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });

  it('hides on Escape', async () => {
    const user = userEvent.setup();
    renderTooltip();
    await user.hover(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });

  it('links the trigger to the tooltip via aria-describedby', async () => {
    const user = userEvent.setup();
    renderTooltip();
    const trigger = screen.getByRole('button', { name: 'Save' });
    await user.hover(trigger);
    const tooltip = await screen.findByRole('tooltip');
    expect(trigger).toHaveAttribute('aria-describedby', tooltip.id);
  });

  it('appears even when the trigger is disabled', async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Unavailable" openDelay={0} closeDelay={0}>
        <button disabled>Disabled</button>
      </Tooltip>,
    );
    // The disabled button is wrapped; hovering the wrapper shows the tooltip.
    await user.hover(screen.getByText('Disabled'));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Unavailable');
  });

  it('does not render when content is empty', async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="" openDelay={0}>
        <button>No tip</button>
      </Tooltip>,
    );
    await user.hover(screen.getByRole('button'));
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });

  it('supports controlled open', () => {
    render(
      <Tooltip content="Controlled" open>
        <button>Trigger</button>
      </Tooltip>,
    );
    expect(screen.getByRole('tooltip')).toHaveTextContent('Controlled');
  });

  it('has no axe violations when open', async () => {
    const { baseElement } = render(
      <Tooltip content="Accessible tip" open>
        <button>Trigger</button>
      </Tooltip>,
    );
    // `region` is a page-structure rule; not applicable to an isolated,
    // portal-rendered component under test.
    const results = await axe(baseElement, { rules: { region: { enabled: false } } });
    expect(results).toHaveNoViolations();
  });
});

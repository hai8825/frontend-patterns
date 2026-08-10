import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Tooltip } from './Tooltip';

describe('Tooltip', () => {
  it('is hidden until the trigger is hovered', () => {
    render(
      <Tooltip content="Copy to clipboard">
        <button>Copy</button>
      </Tooltip>,
    );

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('shows on hover after the delay and hides on mouse leave', async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Copy to clipboard" delay={0}>
        <button>Copy</button>
      </Tooltip>,
    );

    await user.hover(screen.getByRole('button', { name: 'Copy' }));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Copy to clipboard');

    await user.unhover(screen.getByRole('button', { name: 'Copy' }));
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });

  it('shows on keyboard focus and hides on blur', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Tooltip content="Copy to clipboard" delay={0}>
          <button>Copy</button>
        </Tooltip>
        <button>Next</button>
      </>,
    );

    await user.tab();
    expect(screen.getByRole('button', { name: 'Copy' })).toHaveFocus();
    expect(await screen.findByRole('tooltip')).toBeInTheDocument();

    await user.tab();
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });

  it('describes the trigger while visible', async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Copy to clipboard" delay={0}>
        <button>Copy</button>
      </Tooltip>,
    );

    const trigger = screen.getByRole('button', { name: 'Copy' });
    expect(trigger).not.toHaveAttribute('aria-describedby');

    await user.hover(trigger);
    await screen.findByRole('tooltip');

    expect(trigger).toHaveAccessibleDescription('Copy to clipboard');
  });

  it('dismisses on Escape without moving focus', async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Copy to clipboard" delay={0}>
        <button>Copy</button>
      </Tooltip>,
    );

    await user.tab();
    await screen.findByRole('tooltip');

    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Copy' })).toHaveFocus();
  });

  it('does not appear when the pointer leaves before the delay elapses', async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Copy to clipboard" delay={300}>
        <button>Copy</button>
      </Tooltip>,
    );

    const trigger = screen.getByRole('button', { name: 'Copy' });
    await user.hover(trigger);
    await user.unhover(trigger);

    // Well past the delay — the scheduled show must have been cancelled.
    await new Promise((resolve) => setTimeout(resolve, 350));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('renders the trigger content unchanged', () => {
    render(
      <Tooltip content="Copy to clipboard">
        <button>Copy</button>
      </Tooltip>,
    );

    expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument();
  });
});

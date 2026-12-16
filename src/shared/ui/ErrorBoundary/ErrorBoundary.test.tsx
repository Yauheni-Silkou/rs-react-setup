import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CrashTrigger } from './CrashTrigger';
import { ErrorBoundary } from './ErrorBoundary';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ErrorBoundary — normal rendering', () => {
  it('renders child content when no error is thrown', () => {
    render(
      <ErrorBoundary>
        <p>Healthy dashboard content</p>
      </ErrorBoundary>,
    );

    expect(screen.getByText('Healthy dashboard content')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('ErrorBoundary — error capture and recovery', () => {
  it('catches render errors from CrashTrigger, logs to console.error, and resets on Try again', async () => {
    const user = userEvent.setup();
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onReset = vi.fn();

    render(
      <ErrorBoundary onReset={onReset}>
        <CrashTrigger />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: 'Trigger test error' }));

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Something went wrong');
    expect(alert).toHaveTextContent('Test error triggered by user');
    expect(consoleErrorSpy).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(onReset).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Trigger test error' })).toBeInTheDocument();
  });
});

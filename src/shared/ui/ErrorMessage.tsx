import type { ReactElement } from 'react';

export interface ErrorMessageProps {
  readonly title?: string;
  readonly message: string;
  readonly onRetry?: () => void;
}

export function ErrorMessage({
  title = 'Something went wrong',
  message,
  onRetry,
}: ErrorMessageProps): ReactElement {
  return (
    <div className="error-box" role="alert">
      <h2 className="error-box__title">{title}</h2>
      <p className="error-box__message">{message}</p>
      {onRetry === undefined ? null : (
        <button type="button" className="btn btn--secondary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

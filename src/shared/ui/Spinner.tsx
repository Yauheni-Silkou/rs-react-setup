import type { ReactElement } from 'react';

export interface SpinnerProps {
  readonly label?: string;
}

export function Spinner({ label = 'Loading...' }: SpinnerProps): ReactElement {
  return (
    <output className="spinner" aria-live="polite">
      <span className="spinner__circle" aria-hidden="true" />
      <span className="spinner__label">{label}</span>
    </output>
  );
}

import { useState, type JSX } from 'react';

export function CrashTrigger(): JSX.Element {
  const [shouldCrash, setShouldCrash] = useState(false);

  if (shouldCrash) {
    throw new Error('Test error triggered by user');
  }

  return (
    <button
      type="button"
      className="btn btn-danger-outline"
      onClick={() => {
        setShouldCrash(true);
      }}
    >
      Trigger test error
    </button>
  );
}

import { useCallback, useState } from 'react';

function readStoredValue<T>(key: string, initialValue: T): T {
  if (typeof window === 'undefined') {
    return initialValue;
  }

  try {
    const rawValue = window.localStorage.getItem(key);
    if (rawValue === null) {
      return initialValue;
    }

    return JSON.parse(rawValue) as T;
  } catch {
    return initialValue;
  }
}

function writeStoredValue<T>(key: string, value: T): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota and access errors to keep UI functional
  }
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
): readonly [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => readStoredValue(key, initialValue));

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const nextValue =
          typeof value === 'function' ? (value as (prevState: T) => T)(prev) : value;

        writeStoredValue(key, nextValue);
        return nextValue;
      });
    },
    [key],
  );

  return [storedValue, setValue] as const;
}

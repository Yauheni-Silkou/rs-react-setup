import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

const TEST_STORAGE_KEY = 'test-storage-key';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useLocalStorage — initialization', () => {
  it('returns initialValue when key is missing in localStorage', () => {
    const initialValue = { theme: 'light', count: 0 };
    const { result } = renderHook(() => useLocalStorage(TEST_STORAGE_KEY, initialValue));

    expect(result.current[0]).toEqual(initialValue);
  });

  it('reads and parses existing JSON once on mount without re-reading on rerenders', () => {
    window.localStorage.setItem(TEST_STORAGE_KEY, JSON.stringify(['Minsk', 'London']));
    const getItemSpy = vi.spyOn(Storage.prototype, 'getItem');

    const { result, rerender } = renderHook(() =>
      useLocalStorage<readonly string[]>(TEST_STORAGE_KEY, []),
    );

    expect(result.current[0]).toEqual(['Minsk', 'London']);
    expect(getItemSpy).toHaveBeenCalledTimes(1);

    rerender();
    expect(getItemSpy).toHaveBeenCalledTimes(1);
  });

  it('falls back to initialValue when localStorage contains malformed JSON', () => {
    window.localStorage.setItem(TEST_STORAGE_KEY, '{invalid-json:');
    const fallbackValue = ['default-city'];

    const { result } = renderHook(() =>
      useLocalStorage<readonly string[]>(TEST_STORAGE_KEY, fallbackValue),
    );

    expect(result.current[0]).toEqual(fallbackValue);
  });
});

describe('useLocalStorage — updates and error resilience', () => {
  it('updates state and persists to localStorage via direct value and functional updater', () => {
    const { result } = renderHook(() => useLocalStorage<number>(TEST_STORAGE_KEY, 10));

    act(() => {
      result.current[1](25);
    });

    expect(result.current[0]).toBe(25);
    expect(window.localStorage.getItem(TEST_STORAGE_KEY)).toBe('25');

    act(() => {
      result.current[1]((prev) => prev + 5);
    });

    expect(result.current[0]).toBe(30);
    expect(window.localStorage.getItem(TEST_STORAGE_KEY)).toBe('30');
  });

  it('updates React state without throwing when localStorage.setItem throws QuotaExceededError', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage quota exceeded', 'QuotaExceededError');
    });

    const { result } = renderHook(() => useLocalStorage<string>(TEST_STORAGE_KEY, 'initial'));

    act(() => {
      result.current[1]('updated-in-memory');
    });

    expect(result.current[0]).toBe('updated-in-memory');
  });
});

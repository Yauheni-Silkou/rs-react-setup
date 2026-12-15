import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '../../../shared/config';
import type { NewSavedLocationPayload, SavedLocation, WeatherApiPort, WeatherData } from './types';
import { useSavedLocations } from './useSavedLocations';

interface Deferred<T> {
  readonly promise: Promise<T>;
  readonly resolve: (value: T) => void;
  readonly reject: (reason?: unknown) => void;
}

function createDeferred<T>(): Deferred<T> {
  let resolveFn!: (value: T) => void;
  let rejectFn!: (reason?: unknown) => void;
  const promise = new Promise<T>((resolve, reject) => {
    resolveFn = resolve;
    rejectFn = reject;
  });
  return { promise, resolve: resolveFn, reject: rejectFn };
}

function createMockWeather(overrides: Partial<WeatherData> = {}): WeatherData {
  return {
    tempC: 18,
    code: 1,
    fetchedAt: 1700000000000,
    ...overrides,
  };
}

function createMockLocation(overrides: Partial<SavedLocation> = {}): SavedLocation {
  return {
    id: '53.9,27.5667',
    name: 'Minsk',
    latitude: 53.9,
    longitude: 27.5667,
    units: 'metric',
    weather: createMockWeather(),
    status: 'success',
    ...overrides,
  };
}

function createMockApi(overrides: Partial<WeatherApiPort> = {}): WeatherApiPort {
  return {
    searchCityWeather: vi.fn(),
    refetchLocationWeather: vi.fn(),
    ...overrides,
  };
}

function readPersistedLocations(): SavedLocation[] {
  const raw = window.localStorage.getItem(STORAGE_KEYS.SAVED_LOCATIONS);
  return raw ? (JSON.parse(raw) as SavedLocation[]) : [];
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useSavedLocations — hydration and initial mount', () => {
  it('loads stored locations on mount and resets stale loading status to idle', () => {
    const stored: SavedLocation[] = [
      createMockLocation({ id: '1', name: 'Minsk', status: 'loading' }),
      createMockLocation({ id: '2', name: 'London', units: 'imperial', status: 'success' }),
    ];
    window.localStorage.setItem(STORAGE_KEYS.SAVED_LOCATIONS, JSON.stringify(stored));
    const api = createMockApi();

    const { result } = renderHook(() => useSavedLocations(api));

    expect(result.current.locations).toHaveLength(2);
    expect(result.current.locations[0].status).toBe('idle');
    expect(result.current.locations[1].status).toBe('success');
    expect(result.current.locations[1].units).toBe('imperial');
  });

  it('does not write to localStorage on initial render before dispatch is called', () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');
    const api = createMockApi();

    renderHook(() => useSavedLocations(api));

    expect(setItemSpy).not.toHaveBeenCalled();
  });
});

describe('useSavedLocations — state synchronization with localStorage', () => {
  it('persists changes to localStorage after ADD_LOCATION, REFETCH_SUCCESS, and REMOVE_LOCATION', () => {
    const api = createMockApi();
    const { result } = renderHook(() => useSavedLocations(api));

    const payload: NewSavedLocationPayload = {
      id: '53.9,27.5667',
      name: 'Minsk',
      latitude: 53.9,
      longitude: 27.5667,
      units: 'metric',
      weather: createMockWeather({ tempC: 15 }),
    };

    act(() => {
      result.current.dispatch({ type: 'ADD_LOCATION', payload });
    });
    expect(readPersistedLocations()).toHaveLength(1);
    expect(readPersistedLocations()[0].weather?.tempC).toBe(15);

    const updatedWeather = createMockWeather({ tempC: 22, fetchedAt: 1700000999000 });
    act(() => {
      result.current.dispatch({
        type: 'REFETCH_SUCCESS',
        payload: { id: '53.9,27.5667', weather: updatedWeather },
      });
    });
    expect(readPersistedLocations()[0].weather?.tempC).toBe(22);

    act(() => {
      result.current.dispatch({
        type: 'REMOVE_LOCATION',
        payload: { id: '53.9,27.5667' },
      });
    });
    expect(readPersistedLocations()).toEqual([]);
  });
});

describe('useSavedLocations — refetch effect execution', () => {
  it('calls refetchLocationWeather on REFETCH_START, updates to success, and persists to localStorage', async () => {
    const deferred = createDeferred<WeatherData>();
    const refetchLocationWeather = vi.fn().mockReturnValue(deferred.promise);
    const api = createMockApi({ refetchLocationWeather });

    window.localStorage.setItem(
      STORAGE_KEYS.SAVED_LOCATIONS,
      JSON.stringify([
        createMockLocation({ id: 'minsk-id', weather: createMockWeather({ tempC: 10 }) }),
      ]),
    );

    const { result } = renderHook(() => useSavedLocations(api));

    act(() => {
      result.current.dispatch({ type: 'REFETCH_START', payload: { id: 'minsk-id' } });
    });

    await waitFor(() => {
      expect(refetchLocationWeather).toHaveBeenCalledTimes(1);
    });

    const freshWeather = createMockWeather({ tempC: 25, fetchedAt: 1700005000000 });
    await act(async () => {
      deferred.resolve(freshWeather);
      await deferred.promise;
    });

    expect(result.current.locations[0].status).toBe('success');
    expect(result.current.locations[0].weather).toEqual(freshWeather);
    expect(readPersistedLocations()[0].weather).toEqual(freshWeather);
  });
});

describe('useSavedLocations — refetch deduplication', () => {
  it('deduplicates repeated REFETCH_START while a request is already in flight', async () => {
    const deferred = createDeferred<WeatherData>();
    const refetchLocationWeather = vi.fn().mockReturnValue(deferred.promise);
    const api = createMockApi({ refetchLocationWeather });

    window.localStorage.setItem(
      STORAGE_KEYS.SAVED_LOCATIONS,
      JSON.stringify([createMockLocation({ id: 'minsk-id' })]),
    );

    const { result } = renderHook(() => useSavedLocations(api));

    act(() => {
      result.current.dispatch({ type: 'REFETCH_START', payload: { id: 'minsk-id' } });
    });
    act(() => {
      result.current.dispatch({ type: 'REFETCH_START', payload: { id: 'minsk-id' } });
    });

    await waitFor(() => {
      expect(refetchLocationWeather).toHaveBeenCalledTimes(1);
    });
  });
});

describe('useSavedLocations — AbortController cleanup on removal', () => {
  it('aborts active refetch signal when location is removed during fetch', async () => {
    const deferred = createDeferred<WeatherData>();
    let capturedSignal: AbortSignal | undefined;

    const api = createMockApi({
      refetchLocationWeather: vi.fn((_loc, signal) => {
        capturedSignal = signal;
        return deferred.promise;
      }),
    });

    window.localStorage.setItem(
      STORAGE_KEYS.SAVED_LOCATIONS,
      JSON.stringify([createMockLocation({ id: 'minsk-id' })]),
    );

    const { result } = renderHook(() => useSavedLocations(api));

    act(() => {
      result.current.dispatch({ type: 'REFETCH_START', payload: { id: 'minsk-id' } });
    });

    await waitFor(() => {
      expect(capturedSignal).toBeDefined();
    });
    expect(capturedSignal?.aborted).toBe(false);

    act(() => {
      result.current.dispatch({ type: 'REMOVE_LOCATION', payload: { id: 'minsk-id' } });
    });

    expect(capturedSignal?.aborted).toBe(true);
  });
});

describe('useSavedLocations — AbortController cleanup on unmount', () => {
  it('aborts all active refetch signals when hook unmounts', async () => {
    const deferred = createDeferred<WeatherData>();
    let capturedSignal: AbortSignal | undefined;

    const api = createMockApi({
      refetchLocationWeather: vi.fn((_loc, signal) => {
        capturedSignal = signal;
        return deferred.promise;
      }),
    });

    window.localStorage.setItem(
      STORAGE_KEYS.SAVED_LOCATIONS,
      JSON.stringify([createMockLocation({ id: 'minsk-id' })]),
    );

    const { result, unmount } = renderHook(() => useSavedLocations(api));

    act(() => {
      result.current.dispatch({ type: 'REFETCH_START', payload: { id: 'minsk-id' } });
    });

    await waitFor(() => {
      expect(capturedSignal).toBeDefined();
    });

    unmount();
    expect(capturedSignal?.aborted).toBe(true);
  });
});

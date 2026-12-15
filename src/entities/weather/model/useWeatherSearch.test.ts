import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { NewSavedLocationPayload, WeatherApiPort, WeatherData } from './types';
import { useWeatherSearch } from './useWeatherSearch';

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

function createMockPayload(
  overrides: Partial<NewSavedLocationPayload> = {},
): NewSavedLocationPayload {
  const weather: WeatherData = {
    tempC: 20,
    code: 1,
    fetchedAt: 1700000000000,
  };
  return {
    id: '53.9,27.5667',
    name: 'Minsk',
    latitude: 53.9,
    longitude: 27.5667,
    units: 'metric',
    weather,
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

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useWeatherSearch — success transition', () => {
  it('transitions idle -> loading -> success and stores result', async () => {
    const deferred = createDeferred<NewSavedLocationPayload>();
    const searchCityWeather = vi.fn().mockReturnValue(deferred.promise);
    const api = createMockApi({ searchCityWeather });

    const { result } = renderHook(() => useWeatherSearch(api));
    expect(result.current.status).toBe('idle');

    act(() => {
      result.current.search('Minsk', 'metric');
    });

    expect(result.current.status).toBe('loading');
    expect(searchCityWeather).toHaveBeenCalledWith('Minsk', 'metric', expect.any(AbortSignal));

    const payload = createMockPayload();
    await act(async () => {
      deferred.resolve(payload);
      await deferred.promise;
    });

    expect(result.current.status).toBe('success');
    expect(result.current.result).toEqual(payload);
    expect(result.current.error).toBeUndefined();
  });
});

describe('useWeatherSearch — error transition', () => {
  it('transitions idle -> loading -> error when WeatherApiPort rejects', async () => {
    const deferred = createDeferred<NewSavedLocationPayload>();
    const api = createMockApi({
      searchCityWeather: vi.fn().mockReturnValue(deferred.promise),
    });

    const { result } = renderHook(() => useWeatherSearch(api));

    act(() => {
      result.current.search('UnknownCity', 'imperial');
    });
    expect(result.current.status).toBe('loading');

    await act(async () => {
      deferred.reject(new Error('City "UnknownCity" not found.'));
      await deferred.promise.catch(() => {});
    });

    expect(result.current.status).toBe('error');
    expect(result.current.error).toBe('City "UnknownCity" not found.');
  });
});

describe('useWeatherSearch — race condition cancellation', () => {
  it('aborts previous request signal when a new search starts before completion', async () => {
    const firstDeferred = createDeferred<NewSavedLocationPayload>();
    const secondDeferred = createDeferred<NewSavedLocationPayload>();
    const capturedSignals: AbortSignal[] = [];

    const searchCityWeather = vi
      .fn<WeatherApiPort['searchCityWeather']>()
      .mockImplementationOnce((_q, _u, signal) => {
        if (signal) capturedSignals.push(signal);
        return firstDeferred.promise;
      })
      .mockImplementationOnce((_q, _u, signal) => {
        if (signal) capturedSignals.push(signal);
        return secondDeferred.promise;
      });

    const api = createMockApi({ searchCityWeather });
    const { result } = renderHook(() => useWeatherSearch(api));

    act(() => {
      result.current.search('Minsk', 'metric');
    });
    expect(capturedSignals[0]?.aborted).toBe(false);

    act(() => {
      result.current.search('London', 'imperial');
    });
    expect(capturedSignals[0]?.aborted).toBe(true);
    expect(capturedSignals[1]?.aborted).toBe(false);

    const londonPayload = createMockPayload({ id: '2', name: 'London', units: 'imperial' });
    await act(async () => {
      secondDeferred.resolve(londonPayload);
      await secondDeferred.promise;
    });

    expect(result.current.status).toBe('success');
    expect(result.current.result).toEqual(londonPayload);
  });
});

describe('useWeatherSearch — unmount cleanup', () => {
  it('aborts in-flight request when hook unmounts', async () => {
    const deferred = createDeferred<NewSavedLocationPayload>();
    let capturedSignal: AbortSignal | undefined;

    const api = createMockApi({
      searchCityWeather: vi.fn((_q, _u, signal) => {
        capturedSignal = signal;
        return deferred.promise;
      }),
    });

    const { result, unmount } = renderHook(() => useWeatherSearch(api));

    act(() => {
      result.current.search('Berlin', 'metric');
    });

    await waitFor(() => {
      expect(capturedSignal).toBeDefined();
    });
    expect(capturedSignal?.aborted).toBe(false);

    unmount();
    expect(capturedSignal?.aborted).toBe(true);
  });
});

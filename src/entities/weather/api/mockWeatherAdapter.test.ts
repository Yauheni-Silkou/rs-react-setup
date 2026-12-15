import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  MOCK_CITIES,
  MOCK_ERROR_TRIGGER_QUERY,
  MOCK_NETWORK_DELAY_MS,
} from '../../../shared/config';
import { mockWeatherAdapter } from './mockWeatherAdapter';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('mockWeatherAdapter.searchCityWeather — success cases', () => {
  it('resolves city weather case-insensitively with expected coordinates and units', async () => {
    const sampleCity = MOCK_CITIES[0];
    const mixedCaseQuery = sampleCity.name
      .split('')
      .map((char, idx) => (idx % 2 === 0 ? char.toLowerCase() : char.toUpperCase()))
      .join('');

    const searchPromise = mockWeatherAdapter.searchCityWeather(mixedCaseQuery, 'imperial');
    await vi.advanceTimersByTimeAsync(MOCK_NETWORK_DELAY_MS);
    const result = await searchPromise;

    expect(result.id).toBe(sampleCity.id);
    expect(result.name).toBe(sampleCity.name);
    expect(result.latitude).toBe(sampleCity.latitude);
    expect(result.longitude).toBe(sampleCity.longitude);
    expect(result.units).toBe('imperial');
    expect(result.weather?.tempC).toBe(sampleCity.baseTempC);
    expect(result.weather?.code).toBe(sampleCity.code);
    expect(typeof result.weather?.fetchedAt).toBe('number');
  });
});

describe('mockWeatherAdapter.searchCityWeather — validation and errors', () => {
  it('rejects with readable error when query is empty or whitespace', async () => {
    const searchPromise = mockWeatherAdapter.searchCityWeather('   ', 'metric');
    const assertion = expect(searchPromise).rejects.toThrow('Please enter a city name.');
    await vi.advanceTimersByTimeAsync(MOCK_NETWORK_DELAY_MS);
    await assertion;
  });

  it('rejects with service unavailable error when query matches MOCK_ERROR_TRIGGER_QUERY', async () => {
    const searchPromise = mockWeatherAdapter.searchCityWeather(
      MOCK_ERROR_TRIGGER_QUERY.toUpperCase(),
      'metric',
    );
    const assertion = expect(searchPromise).rejects.toThrow(
      'Weather service is temporarily unavailable. Please try again.',
    );
    await vi.advanceTimersByTimeAsync(MOCK_NETWORK_DELAY_MS);
    await assertion;
  });

  it('rejects with not found error for an unknown city name', async () => {
    const searchPromise = mockWeatherAdapter.searchCityWeather('Atlantis', 'metric');
    const assertion = expect(searchPromise).rejects.toThrow('City "Atlantis" not found.');
    await vi.advanceTimersByTimeAsync(MOCK_NETWORK_DELAY_MS);
    await assertion;
  });
});

describe('mockWeatherAdapter — AbortSignal handling', () => {
  it('rejects immediately with AbortError when signal is already aborted', async () => {
    const sampleCity = MOCK_CITIES[0];
    const controller = new AbortController();
    controller.abort();

    await expect(
      mockWeatherAdapter.searchCityWeather(sampleCity.name, 'metric', controller.signal),
    ).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('aborts in-flight request when controller.abort() is called before delay completes', async () => {
    const sampleCity = MOCK_CITIES[0];
    const controller = new AbortController();

    const searchPromise = mockWeatherAdapter.searchCityWeather(
      sampleCity.name,
      'metric',
      controller.signal,
    );
    const assertion = expect(searchPromise).rejects.toMatchObject({ name: 'AbortError' });

    await vi.advanceTimersByTimeAsync(Math.floor(MOCK_NETWORK_DELAY_MS / 2));
    controller.abort();
    await assertion;
  });
});

describe('mockWeatherAdapter.refetchLocationWeather', () => {
  it('returns fresh weather data for a known location id', async () => {
    const sampleCity = MOCK_CITIES[0];
    vi.setSystemTime(new Date('2026-12-15T12:00:00Z'));

    const refetchPromise = mockWeatherAdapter.refetchLocationWeather({
      id: sampleCity.id,
      latitude: sampleCity.latitude,
      longitude: sampleCity.longitude,
      units: 'metric',
    });

    await vi.advanceTimersByTimeAsync(MOCK_NETWORK_DELAY_MS);
    const weather = await refetchPromise;

    expect(weather).toEqual({
      tempC: sampleCity.baseTempC,
      code: sampleCity.code,
      fetchedAt: Date.now(),
    });
  });

  it('rejects with readable error when location id does not exist in MOCK_CITIES', async () => {
    const refetchPromise = mockWeatherAdapter.refetchLocationWeather({
      id: 'unknown-location-id',
      latitude: 0,
      longitude: 0,
      units: 'metric',
    });

    const assertion = expect(refetchPromise).rejects.toThrow(
      'Unable to refresh weather for location "unknown-location-id".',
    );
    await vi.advanceTimersByTimeAsync(MOCK_NETWORK_DELAY_MS);
    await assertion;
  });
});

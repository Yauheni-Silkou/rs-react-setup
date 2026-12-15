import { describe, expect, it } from 'vitest';
import { savedLocationsReducer } from './savedLocationsReducer';
import type {
  NewSavedLocationPayload,
  SavedLocation,
  SavedLocationsAction,
  WeatherData,
} from './types';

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

describe('savedLocationsReducer — HYDRATE', () => {
  it('restores saved locations and resets stale loading status to idle', () => {
    const initialState: SavedLocation[] = [];
    const hydratedPayload: SavedLocation[] = [
      createMockLocation({ id: '1', name: 'Minsk', status: 'loading' }),
      createMockLocation({ id: '2', name: 'London', units: 'imperial', status: 'success' }),
      createMockLocation({ id: '3', name: 'Paris', status: 'error', error: 'Network timeout' }),
    ];

    const action: SavedLocationsAction = { type: 'HYDRATE', payload: hydratedPayload };
    const nextState = savedLocationsReducer(initialState, action);

    expect(nextState).toHaveLength(3);
    expect(nextState[0].status).toBe('idle');
    expect(nextState[1].status).toBe('success');
    expect(nextState[1].units).toBe('imperial');
    expect(nextState[2].status).toBe('error');
    expect(nextState[2].error).toBe('Network timeout');
    expect(nextState).not.toBe(hydratedPayload);
    expect(nextState[0]).not.toBe(hydratedPayload[0]);
  });
});

describe('savedLocationsReducer — ADD_LOCATION', () => {
  it('adds a new location with status success and preserves selected units', () => {
    const existing = createMockLocation({ id: '1', name: 'Minsk' });
    const newWeather = createMockWeather({ tempC: 24, code: 0, fetchedAt: 1700000100000 });
    const payload: NewSavedLocationPayload = {
      id: '2',
      name: 'New York',
      latitude: 40.7128,
      longitude: -74.006,
      units: 'imperial',
      weather: newWeather,
    };

    const nextState = savedLocationsReducer([existing], { type: 'ADD_LOCATION', payload });

    expect(nextState).toHaveLength(2);
    expect(nextState[0]).toBe(existing);
    expect(nextState[1]).toEqual({ ...payload, status: 'success' });
  });

  it('updates an existing location without creating duplicates when id matches', () => {
    const existing = createMockLocation({
      id: '1',
      name: 'Minsk',
      status: 'error',
      error: 'Previous error',
    });
    const sibling = createMockLocation({ id: '2', name: 'London' });
    const updatedWeather = createMockWeather({ tempC: 21, fetchedAt: 1700000500000 });
    const payload: NewSavedLocationPayload = {
      id: '1',
      name: 'Minsk',
      latitude: 53.9,
      longitude: 27.5667,
      units: 'imperial',
      weather: updatedWeather,
    };

    const nextState = savedLocationsReducer([existing, sibling], {
      type: 'ADD_LOCATION',
      payload,
    });

    expect(nextState).toHaveLength(2);
    expect(nextState[0]).toEqual({ ...payload, status: 'success' });
    expect(nextState[0].error).toBeUndefined();
    expect(nextState[1]).toBe(sibling);
  });
});

describe('savedLocationsReducer — REMOVE_LOCATION', () => {
  it('removes an existing location by id immutably', () => {
    const first = createMockLocation({ id: '1', name: 'Minsk' });
    const second = createMockLocation({ id: '2', name: 'London' });

    const nextState = savedLocationsReducer([first, second], {
      type: 'REMOVE_LOCATION',
      payload: { id: '1' },
    });

    expect(nextState).toEqual([second]);
    expect(nextState[0]).toBe(second);
  });

  it('preserves state items when removing a non-existent id', () => {
    const existing = createMockLocation({ id: '1', name: 'Minsk' });
    const initialState: SavedLocation[] = [existing];

    const nextState = savedLocationsReducer(initialState, {
      type: 'REMOVE_LOCATION',
      payload: { id: 'unknown-id' },
    });

    expect(nextState).toEqual(initialState);
    expect(nextState[0]).toBe(existing);
  });
});

describe('savedLocationsReducer — REFETCH_START -> REFETCH_SUCCESS', () => {
  it('transitions a single item to loading and then success without affecting siblings', () => {
    const target = createMockLocation({
      id: 'target-id',
      status: 'error',
      error: 'Previous error',
    });
    const sibling = createMockLocation({ id: 'sibling-id', name: 'Berlin', status: 'success' });

    const loadingState = savedLocationsReducer([target, sibling], {
      type: 'REFETCH_START',
      payload: { id: 'target-id' },
    });

    expect(loadingState[0].status).toBe('loading');
    expect('error' in loadingState[0]).toBe(false);
    expect(loadingState[1]).toBe(sibling);

    const updatedWeather = createMockWeather({ tempC: 19, code: 2, fetchedAt: 1700000999000 });
    const successState = savedLocationsReducer(loadingState, {
      type: 'REFETCH_SUCCESS',
      payload: { id: 'target-id', weather: updatedWeather },
    });

    expect(successState[0].status).toBe('success');
    expect('error' in successState[0]).toBe(false);
    expect(successState[0].weather).toEqual(updatedWeather);
    expect(successState[1]).toBe(sibling);
  });
});

describe('savedLocationsReducer — REFETCH_START -> REFETCH_ERROR', () => {
  it('transitions a single item to error and keeps previous weather data', () => {
    const previousWeather = createMockWeather({ tempC: 15 });
    const target = createMockLocation({
      id: 'target-id',
      status: 'success',
      weather: previousWeather,
    });
    const sibling = createMockLocation({ id: 'sibling-id', status: 'success' });

    const loadingState = savedLocationsReducer([target, sibling], {
      type: 'REFETCH_START',
      payload: { id: 'target-id' },
    });
    const errorState = savedLocationsReducer(loadingState, {
      type: 'REFETCH_ERROR',
      payload: { id: 'target-id', error: 'Failed to fetch weather data' },
    });

    expect(errorState[0].status).toBe('error');
    expect(errorState[0].error).toBe('Failed to fetch weather data');
    expect(errorState[0].weather).toEqual(previousWeather);
    expect(errorState[1]).toBe(sibling);
  });
});

describe('savedLocationsReducer — Race condition protection', () => {
  it('ignores REFETCH_START, REFETCH_SUCCESS, and REFETCH_ERROR for a removed location id', () => {
    const target = createMockLocation({ id: 'removed-id', status: 'loading' });
    const remaining = createMockLocation({ id: 'active-id', name: 'London', status: 'success' });

    const afterRemove = savedLocationsReducer([target, remaining], {
      type: 'REMOVE_LOCATION',
      payload: { id: 'removed-id' },
    });

    const afterLateStart = savedLocationsReducer(afterRemove, {
      type: 'REFETCH_START',
      payload: { id: 'removed-id' },
    });
    const afterLateSuccess = savedLocationsReducer(afterRemove, {
      type: 'REFETCH_SUCCESS',
      payload: { id: 'removed-id', weather: createMockWeather({ tempC: 30 }) },
    });
    const afterLateError = savedLocationsReducer(afterRemove, {
      type: 'REFETCH_ERROR',
      payload: { id: 'removed-id', error: 'Late error' },
    });

    expect(afterLateStart).toEqual(afterRemove);
    expect(afterLateSuccess).toEqual(afterRemove);
    expect(afterLateError).toEqual(afterRemove);
  });
});

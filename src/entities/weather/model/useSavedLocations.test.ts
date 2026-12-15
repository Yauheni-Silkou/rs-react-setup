import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '../../../shared/config';
import type { NewSavedLocationPayload, SavedLocation, WeatherData } from './types';
import { useSavedLocations } from './useSavedLocations';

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

    const { result } = renderHook(() => useSavedLocations());

    expect(result.current.locations).toHaveLength(2);
    expect(result.current.locations[0].status).toBe('idle');
    expect(result.current.locations[1].status).toBe('success');
    expect(result.current.locations[1].units).toBe('imperial');
  });

  it('does not write to localStorage on initial render before dispatch is called', () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');

    renderHook(() => useSavedLocations());

    expect(setItemSpy).not.toHaveBeenCalled();
  });
});

describe('useSavedLocations — state synchronization with localStorage', () => {
  it('persists changes to localStorage after ADD_LOCATION, REFETCH_SUCCESS, and REMOVE_LOCATION', () => {
    const { result } = renderHook(() => useSavedLocations());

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

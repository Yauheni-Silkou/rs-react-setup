import type {
  NewSavedLocationPayload,
  SavedLocation,
  SavedLocationsAction,
  WeatherData,
} from './types';

function hydrateLocations(locations: readonly SavedLocation[]): SavedLocation[] {
  return locations.map((location) =>
    location.status === 'loading' ? { ...location, status: 'idle' } : { ...location },
  );
}

function addOrUpdateLocation(
  state: readonly SavedLocation[],
  payload: NewSavedLocationPayload,
): SavedLocation[] {
  const nextLocation: SavedLocation = {
    ...payload,
    status: 'success',
  };
  const exists = state.some((item) => item.id === nextLocation.id);

  if (exists) {
    return state.map((item) => (item.id === nextLocation.id ? nextLocation : item));
  }

  return [...state, nextLocation];
}

function removeLocation(state: readonly SavedLocation[], id: string): SavedLocation[] {
  return state.filter((item) => item.id !== id);
}

function setLocationLoading(state: readonly SavedLocation[], id: string): SavedLocation[] {
  return state.map((item) => {
    if (item.id !== id) {
      return item;
    }

    const { error: _ignoredError, ...rest } = item;
    return { ...rest, status: 'loading' };
  });
}

function setLocationSuccess(
  state: readonly SavedLocation[],
  id: string,
  weather: WeatherData,
): SavedLocation[] {
  return state.map((item) => {
    if (item.id !== id) {
      return item;
    }

    const { error: _ignoredError, ...rest } = item;
    return { ...rest, weather, status: 'success' };
  });
}

function setLocationError(
  state: readonly SavedLocation[],
  id: string,
  error: string,
): SavedLocation[] {
  return state.map((item) => (item.id === id ? { ...item, status: 'error', error } : item));
}

export function savedLocationsReducer(
  state: readonly SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'HYDRATE':
      return hydrateLocations(action.payload);
    case 'ADD_LOCATION':
      return addOrUpdateLocation(state, action.payload);
    case 'REMOVE_LOCATION':
      return removeLocation(state, action.payload.id);
    case 'REFETCH_START':
      return setLocationLoading(state, action.payload.id);
    case 'REFETCH_SUCCESS':
      return setLocationSuccess(state, action.payload.id, action.payload.weather);
    case 'REFETCH_ERROR':
      return setLocationError(state, action.payload.id, action.payload.error);
  }
}

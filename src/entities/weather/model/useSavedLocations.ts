import { useEffect, useReducer, useRef, type Dispatch } from 'react';
import { STORAGE_KEYS } from '../../../shared/config';
import { useLocalStorage } from '../../../shared/lib/hooks';
import { savedLocationsReducer } from './savedLocationsReducer';
import type { SavedLocation, SavedLocationsAction, WeatherApiPort } from './types';

function createInitialLocationsState(initial: readonly SavedLocation[]): SavedLocation[] {
  return savedLocationsReducer([], { type: 'HYDRATE', payload: initial });
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

function toReadableErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return 'Failed to refresh weather data.';
}

function abortStaleControllers(
  controllers: Map<string, AbortController>,
  locations: readonly SavedLocation[],
): void {
  const activeIds = new Set(locations.map((item) => item.id));

  for (const [id, controller] of controllers.entries()) {
    if (!activeIds.has(id)) {
      controller.abort();
      controllers.delete(id);
    }
  }
}

function startPendingRefetches(
  api: WeatherApiPort,
  locations: readonly SavedLocation[],
  controllers: Map<string, AbortController>,
  dispatch: Dispatch<SavedLocationsAction>,
): void {
  for (const item of locations) {
    if (item.status !== 'loading' || controllers.has(item.id)) {
      continue;
    }

    const controller = new AbortController();
    controllers.set(item.id, controller);

    api
      .refetchLocationWeather(item, controller.signal)
      .then((weather) => {
        controllers.delete(item.id);
        if (!controller.signal.aborted) {
          dispatch({
            type: 'REFETCH_SUCCESS',
            payload: { id: item.id, weather },
          });
        }
      })
      .catch((error: unknown) => {
        controllers.delete(item.id);
        if (!controller.signal.aborted && !isAbortError(error)) {
          dispatch({
            type: 'REFETCH_ERROR',
            payload: {
              id: item.id,
              error: toReadableErrorMessage(error),
            },
          });
        }
      });
  }
}

export interface UseSavedLocationsResult {
  readonly locations: readonly SavedLocation[];
  readonly dispatch: Dispatch<SavedLocationsAction>;
}

export function useSavedLocations(api: WeatherApiPort): UseSavedLocationsResult {
  const [storedLocations, setStoredLocations] = useLocalStorage<readonly SavedLocation[]>(
    STORAGE_KEYS.SAVED_LOCATIONS,
    [],
  );

  const [state, dispatch] = useReducer(
    savedLocationsReducer,
    storedLocations,
    createInitialLocationsState,
  );

  const isFirstRenderRef = useRef(true);
  const controllersRef = useRef<Map<string, AbortController>>(new Map());

  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    setStoredLocations(state);
  }, [state, setStoredLocations]);

  useEffect(() => {
    const controllers = controllersRef.current;
    abortStaleControllers(controllers, state);
    startPendingRefetches(api, state, controllers, dispatch);
  }, [api, state]);

  useEffect(() => {
    const controllers = controllersRef.current;
    return () => {
      for (const controller of controllers.values()) {
        controller.abort();
      }
      controllers.clear();
    };
  }, []);

  return {
    locations: state,
    dispatch,
  };
}

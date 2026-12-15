import { useEffect, useReducer, useRef, type Dispatch } from 'react';
import { STORAGE_KEYS } from '../../../shared/config';
import { useLocalStorage } from '../../../shared/lib/hooks';
import { savedLocationsReducer } from './savedLocationsReducer';
import type { SavedLocation, SavedLocationsAction } from './types';

function createInitialLocationsState(initial: readonly SavedLocation[]): SavedLocation[] {
  return savedLocationsReducer([], { type: 'HYDRATE', payload: initial });
}

export interface UseSavedLocationsResult {
  readonly locations: readonly SavedLocation[];
  readonly dispatch: Dispatch<SavedLocationsAction>;
}

export function useSavedLocations(): UseSavedLocationsResult {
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

  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    setStoredLocations(state);
  }, [state, setStoredLocations]);

  return {
    locations: state,
    dispatch,
  };
}

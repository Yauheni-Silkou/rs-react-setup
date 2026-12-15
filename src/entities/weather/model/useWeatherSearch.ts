import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import type { NewSavedLocationPayload, Status, Units, WeatherApiPort } from './types';

interface SearchTrigger {
  readonly query: string;
  readonly units: Units;
  readonly requestId: number;
}

interface SearchState {
  readonly status: Status;
  readonly result?: NewSavedLocationPayload;
  readonly error?: string;
}

export interface UseWeatherSearchResult {
  readonly status: Status;
  readonly result?: NewSavedLocationPayload;
  readonly error?: string;
  readonly search: (query: string, units: Units) => void;
  readonly reset: () => void;
}

const INITIAL_SEARCH_STATE: SearchState = {
  status: 'idle',
};

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

function toReadableErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return 'Failed to fetch city weather.';
}

function executeCitySearch(
  api: WeatherApiPort,
  trigger: SearchTrigger,
  signal: AbortSignal,
  setState: Dispatch<SetStateAction<SearchState>>,
): void {
  setState({ status: 'loading' });

  api
    .searchCityWeather(trigger.query, trigger.units, signal)
    .then((payload) => {
      if (!signal.aborted) {
        setState({ status: 'success', result: payload });
      }
    })
    .catch((error: unknown) => {
      if (!signal.aborted && !isAbortError(error)) {
        setState({
          status: 'error',
          error: toReadableErrorMessage(error),
        });
      }
    });
}

export function useWeatherSearch(api: WeatherApiPort): UseWeatherSearchResult {
  const [trigger, setTrigger] = useState<SearchTrigger | null>(null);
  const [state, setState] = useState<SearchState>(INITIAL_SEARCH_STATE);

  useEffect(() => {
    if (trigger === null) {
      return;
    }

    const controller = new AbortController();
    executeCitySearch(api, trigger, controller.signal, setState);

    return () => {
      controller.abort();
    };
  }, [api, trigger]);

  const search = useCallback((query: string, units: Units) => {
    setTrigger((prev) => ({
      query,
      units,
      requestId: (prev?.requestId ?? 0) + 1,
    }));
  }, []);

  const reset = useCallback(() => {
    setTrigger(null);
    setState(INITIAL_SEARCH_STATE);
  }, []);

  return {
    status: state.status,
    result: state.result,
    error: state.error,
    search,
    reset,
  };
}

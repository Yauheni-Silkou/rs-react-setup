import {
  MOCK_CITIES,
  MOCK_ERROR_TRIGGER_QUERY,
  MOCK_NETWORK_DELAY_MS,
  type MockCityRecord,
} from '../../../shared/config';
import type {
  NewSavedLocationPayload,
  RefetchLocationTarget,
  Units,
  WeatherApiPort,
  WeatherData,
} from '../model/types';

function createAbortError(): DOMException {
  return new DOMException('Aborted', 'AbortError');
}

function delayWithAbort(delayMs: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(createAbortError());
  }

  return new Promise<void>((resolve, reject) => {
    const onAbort = (): void => {
      clearTimeout(timerId);
      reject(createAbortError());
    };

    const timerId = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, delayMs);

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function findCityByName(normalizedQuery: string): MockCityRecord | undefined {
  return MOCK_CITIES.find((city) => city.name.toLowerCase() === normalizedQuery);
}

function findCityById(id: string): MockCityRecord | undefined {
  return MOCK_CITIES.find((city) => city.id === id);
}

async function searchCityWeather(
  query: string,
  units: Units,
  signal?: AbortSignal,
): Promise<NewSavedLocationPayload> {
  await delayWithAbort(MOCK_NETWORK_DELAY_MS, signal);

  const trimmedQuery = query.trim();
  if (trimmedQuery.length === 0) {
    throw new Error('Please enter a city name.');
  }

  const normalizedQuery = trimmedQuery.toLowerCase();
  if (normalizedQuery === MOCK_ERROR_TRIGGER_QUERY) {
    throw new Error('Weather service is temporarily unavailable. Please try again.');
  }

  const matchedCity = findCityByName(normalizedQuery);
  if (!matchedCity) {
    throw new Error(`City "${trimmedQuery}" not found.`);
  }

  return {
    id: matchedCity.id,
    name: matchedCity.name,
    latitude: matchedCity.latitude,
    longitude: matchedCity.longitude,
    units,
    weather: {
      tempC: matchedCity.baseTempC,
      code: matchedCity.code,
      fetchedAt: Date.now(),
    },
  };
}

async function refetchLocationWeather(
  location: RefetchLocationTarget,
  signal?: AbortSignal,
): Promise<WeatherData> {
  await delayWithAbort(MOCK_NETWORK_DELAY_MS, signal);

  const matchedCity = findCityById(location.id);
  if (!matchedCity) {
    throw new Error(`Unable to refresh weather for location "${location.id}".`);
  }

  return {
    tempC: matchedCity.baseTempC,
    code: matchedCity.code,
    fetchedAt: Date.now(),
  };
}

export const mockWeatherAdapter: WeatherApiPort = {
  searchCityWeather,
  refetchLocationWeather,
};

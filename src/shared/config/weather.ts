export const STORAGE_KEYS = {
  SAVED_LOCATIONS: 'weather_dashboard_saved_locations',
} as const;

export const MOCK_NETWORK_DELAY_MS = 400;

export const MOCK_ERROR_TRIGGER_QUERY = 'error';

export interface MockCityRecord {
  readonly id: string;
  readonly name: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly baseTempC: number;
  readonly code: number;
}

export const MOCK_CITIES: readonly MockCityRecord[] = [
  {
    id: 'minsk',
    name: 'Minsk',
    latitude: 53.9,
    longitude: 27.5667,
    baseTempC: 18,
    code: 2,
  },
  {
    id: 'london',
    name: 'London',
    latitude: 51.5074,
    longitude: -0.1278,
    baseTempC: 15,
    code: 61,
  },
  {
    id: 'new-york',
    name: 'New York',
    latitude: 40.7128,
    longitude: -74.006,
    baseTempC: 22,
    code: 0,
  },
  {
    id: 'tokyo',
    name: 'Tokyo',
    latitude: 35.6762,
    longitude: 139.6503,
    baseTempC: 24,
    code: 1,
  },
  {
    id: 'berlin',
    name: 'Berlin',
    latitude: 52.52,
    longitude: 13.405,
    baseTempC: 17,
    code: 3,
  },
  {
    id: 'paris',
    name: 'Paris',
    latitude: 48.8566,
    longitude: 2.3522,
    baseTempC: 19,
    code: 0,
  },
  {
    id: 'warsaw',
    name: 'Warsaw',
    latitude: 52.2297,
    longitude: 21.0122,
    baseTempC: 16,
    code: 2,
  },
  {
    id: 'prague',
    name: 'Prague',
    latitude: 50.0755,
    longitude: 14.4378,
    baseTempC: 17,
    code: 1,
  },
  {
    id: 'madrid',
    name: 'Madrid',
    latitude: 40.4168,
    longitude: -3.7038,
    baseTempC: 27,
    code: 0,
  },
  {
    id: 'rome',
    name: 'Rome',
    latitude: 41.9028,
    longitude: 12.4964,
    baseTempC: 25,
    code: 0,
  },
  {
    id: 'sydney',
    name: 'Sydney',
    latitude: -33.8688,
    longitude: 151.2093,
    baseTempC: 21,
    code: 2,
  },
  {
    id: 'toronto',
    name: 'Toronto',
    latitude: 43.651,
    longitude: -79.347,
    baseTempC: 14,
    code: 71,
  },
] as const;

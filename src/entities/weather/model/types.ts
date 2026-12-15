export type Units = 'metric' | 'imperial';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface WeatherData {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: WeatherData;
  status: Status;
  error?: string;
}

export type NewSavedLocationPayload = Omit<SavedLocation, 'status' | 'error'>;

export type RefetchLocationTarget = Pick<SavedLocation, 'id' | 'latitude' | 'longitude' | 'units'>;

export interface WeatherApiPort {
  searchCityWeather(
    query: string,
    units: Units,
    signal?: AbortSignal,
  ): Promise<NewSavedLocationPayload>;
  refetchLocationWeather(
    location: RefetchLocationTarget,
    signal?: AbortSignal,
  ): Promise<WeatherData>;
}

export type SavedLocationsAction =
  | { type: 'HYDRATE'; payload: readonly SavedLocation[] }
  | { type: 'ADD_LOCATION'; payload: NewSavedLocationPayload }
  | { type: 'REMOVE_LOCATION'; payload: { id: string } }
  | { type: 'REFETCH_START'; payload: { id: string } }
  | { type: 'REFETCH_SUCCESS'; payload: { id: string; weather: WeatherData } }
  | { type: 'REFETCH_ERROR'; payload: { id: string; error: string } };

import type { JSX } from 'react';
import { formatTemperature } from '../model/temperature';
import type { Status, Units, WeatherData } from '../model/types';

export interface WeatherCardLocation {
  name: string;
  units: Units;
  status: Status;
  weather?: WeatherData;
  error?: string;
}

export interface WeatherCardProps {
  location: WeatherCardLocation;
  onSave?: () => void;
  isSaved?: boolean;
  onRefetch?: () => void;
  onRemove?: () => void;
}

type WeatherVisualTheme = 'clear' | 'cloudy' | 'overcast' | 'rain' | 'snow' | 'thunderstorm';

const WMO_WEATHER_LABELS: Readonly<Record<number, string>> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Slight snow fall',
  73: 'Moderate snow fall',
  75: 'Heavy snow fall',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  95: 'Thunderstorm',
};

function getWeatherDescription(code: number): string {
  return WMO_WEATHER_LABELS[code] ?? `Weather code ${String(code)}`;
}

function getWeatherVisualTheme(code?: number): WeatherVisualTheme | undefined {
  if (code === undefined) {
    return undefined;
  }
  if (code === 0 || code === 1) {
    return 'clear';
  }
  if (code === 2) {
    return 'cloudy';
  }
  if (code === 3 || code === 45 || code === 48) {
    return 'overcast';
  }
  if (code >= 71 && code <= 77) {
    return 'snow';
  }
  if (code >= 95) {
    return 'thunderstorm';
  }
  return 'rain';
}

function formatFetchedTime(timestamp?: number): string | null {
  if (typeof timestamp !== 'number' || !Number.isFinite(timestamp)) {
    return null;
  }

  return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

interface WeatherCardBodyProps {
  units: Units;
  weather: WeatherData;
}

function WeatherCardBody({ units, weather }: WeatherCardBodyProps): JSX.Element {
  const formattedTime = formatFetchedTime(weather.fetchedAt);

  return (
    <div className="weather-card__body">
      <p className="weather-card__temp">{formatTemperature(weather.tempC, units)}</p>
      <p className="weather-card__condition">{getWeatherDescription(weather.code)}</p>
      {formattedTime ? <p className="weather-card__updated">Updated at {formattedTime}</p> : null}
    </div>
  );
}

interface WeatherCardActionsProps {
  cityName: string;
  isLoading: boolean;
  onSave?: () => void;
  isSaved: boolean;
  onRefetch?: () => void;
  onRemove?: () => void;
}

function WeatherCardActions({
  cityName,
  isLoading,
  onSave,
  isSaved,
  onRefetch,
  onRemove,
}: WeatherCardActionsProps): JSX.Element | null {
  if (!onSave && !onRefetch && !onRemove) {
    return null;
  }

  return (
    <div className="weather-card__actions">
      {onSave ? (
        <button
          type="button"
          className="btn btn-primary"
          onClick={onSave}
          disabled={isSaved || isLoading}
        >
          {isSaved ? 'Saved' : 'Save location'}
        </button>
      ) : null}

      {onRefetch ? (
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onRefetch}
          disabled={isLoading}
          aria-label={`Refresh ${cityName}`}
        >
          Refresh
        </button>
      ) : null}

      {onRemove ? (
        <button
          type="button"
          className="btn btn-danger-outline"
          onClick={onRemove}
          aria-label={`Remove ${cityName}`}
        >
          Remove
        </button>
      ) : null}
    </div>
  );
}

export function WeatherCard({
  location,
  onSave,
  isSaved = false,
  onRefetch,
  onRemove,
}: WeatherCardProps): JSX.Element {
  const { name, units, status, weather, error } = location;
  const isLoading = status === 'loading';
  const weatherTheme = getWeatherVisualTheme(weather?.code);

  return (
    <article className="weather-card" aria-busy={isLoading} data-weather={weatherTheme}>
      <header className="weather-card__header">
        <h3 className="weather-card__title">{name}</h3>
        <span className="weather-card__badge">{units === 'metric' ? '°C' : '°F'}</span>
      </header>

      {isLoading ? (
        <output className="weather-card__status" aria-live="polite">
          Loading weather for {name}...
        </output>
      ) : null}

      {status === 'error' ? (
        <p className="weather-card__error" role="alert">
          {error ?? `Failed to load weather for ${name}.`}
        </p>
      ) : null}

      {weather ? <WeatherCardBody units={units} weather={weather} /> : null}

      <WeatherCardActions
        cityName={name}
        isLoading={isLoading}
        onSave={onSave}
        isSaved={isSaved}
        onRefetch={onRefetch}
        onRemove={onRemove}
      />
    </article>
  );
}

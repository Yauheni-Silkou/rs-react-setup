import { useState, type JSX } from 'react';
import {
  mockWeatherAdapter,
  useSavedLocations,
  useWeatherSearch,
  WeatherCard,
  type NewSavedLocationPayload,
  type SavedLocation,
  type Status,
  type Units,
  type WeatherApiPort,
} from '../entities/weather';
import { SearchBar } from '../features/search-weather';
import logoUrl from '../shared/assets/logo-no-bg.png';
import { CrashTrigger, ErrorBoundary } from '../shared/ui';
import { SavedLocations } from '../widgets/saved-locations';
import './App.css';

export interface AppProps {
  weatherApi?: WeatherApiPort;
}

function DashboardHeader(): JSX.Element {
  return (
    <header className="dashboard__header">
      <div className="dashboard__brand">
        <img src={logoUrl} alt="" aria-hidden="true" className="dashboard__logo" />
        <div>
          <h1 className="dashboard__title">Weather Dashboard</h1>
          <p className="dashboard__subtitle">
            Search current conditions and track your saved cities
          </p>
        </div>
      </div>
      <CrashTrigger />
    </header>
  );
}

interface SearchResultViewProps {
  status: Status;
  result?: NewSavedLocationPayload;
  error?: string;
  isSaved: boolean;
  onSave: () => void;
}

function SearchResultView({
  status,
  result,
  error,
  isSaved,
  onSave,
}: SearchResultViewProps): JSX.Element {
  return (
    <div className="search-result">
      {status === 'loading' ? (
        <output className="search-result__loading" aria-live="polite">
          Loading weather...
        </output>
      ) : null}

      {status === 'error' ? (
        <p className="search-result__error" role="alert">
          {error ?? 'Failed to fetch weather data.'}
        </p>
      ) : null}

      {status === 'success' && result ? (
        <WeatherCard
          location={{
            name: result.name,
            units: result.units,
            status: 'success',
            weather: result.weather,
          }}
          onSave={onSave}
          isSaved={isSaved}
        />
      ) : null}
    </div>
  );
}

interface CitySearchSectionProps {
  status: Status;
  result?: NewSavedLocationPayload;
  error?: string;
  locations: readonly SavedLocation[];
  onSearch: (query: string, units: Units) => void;
  onSaveLocation: (payload: NewSavedLocationPayload) => void;
}

function CitySearchSection({
  status,
  result,
  error,
  locations,
  onSearch,
  onSaveLocation,
}: CitySearchSectionProps): JSX.Element {
  const isCurrentSaved =
    status === 'success' &&
    result !== undefined &&
    locations.some(
      (item) =>
        item.id === result.id ||
        (item.name.toLowerCase() === result.name.toLowerCase() && item.units === result.units),
    );

  return (
    <section className="search-section" aria-labelledby="search-section-heading">
      <h2 id="search-section-heading" className="section-title">
        City Search
      </h2>
      <SearchBar onSearch={onSearch} isLoading={status === 'loading'} />
      <SearchResultView
        status={status}
        result={result}
        error={error}
        isSaved={isCurrentSaved}
        onSave={() => {
          if (status === 'success' && result) {
            onSaveLocation(result);
          }
        }}
      />
    </section>
  );
}

interface DashboardContentProps {
  weatherApi: WeatherApiPort;
}

function DashboardContent({ weatherApi }: DashboardContentProps): JSX.Element {
  const { status, result, error, search } = useWeatherSearch(weatherApi);
  const { locations, dispatch } = useSavedLocations(weatherApi);

  return (
    <div className="dashboard">
      <DashboardHeader />
      <main className="dashboard__main">
        <CitySearchSection
          status={status}
          result={result}
          error={error}
          locations={locations}
          onSearch={search}
          onSaveLocation={(payload) => {
            dispatch({ type: 'ADD_LOCATION', payload });
          }}
        />
        <SavedLocations
          locations={locations}
          onRefetch={(id) => {
            dispatch({ type: 'REFETCH_START', payload: { id } });
          }}
          onRemove={(id) => {
            dispatch({ type: 'REMOVE_LOCATION', payload: { id } });
          }}
        />
      </main>
    </div>
  );
}

export function App({ weatherApi = mockWeatherAdapter }: AppProps): JSX.Element {
  const [resetCounter, setResetCounter] = useState(0);

  return (
    <ErrorBoundary
      key={resetCounter}
      onReset={() => {
        setResetCounter((count) => count + 1);
      }}
    >
      <DashboardContent weatherApi={weatherApi} />
    </ErrorBoundary>
  );
}

export default App;

import { useId, useState, type FormEvent, type JSX } from 'react';
import type { Units } from '../../../entities/weather';

export interface SearchBarProps {
  onSearch: (query: string, units: Units) => void;
  isLoading?: boolean;
}

interface SearchControlsProps {
  selectId: string;
  units: Units;
  isLoading: boolean;
  onUnitsChange: (units: Units) => void;
}

function SearchControls({
  selectId,
  units,
  isLoading,
  onUnitsChange,
}: SearchControlsProps): JSX.Element {
  return (
    <div className="search-bar__controls">
      <div className="search-bar__units">
        <label htmlFor={selectId} className="search-bar__label">
          Units
        </label>
        <select
          id={selectId}
          className="search-bar__select"
          value={units}
          onChange={(event) => {
            onUnitsChange(event.target.value as Units);
          }}
        >
          <option value="metric">Metric (°C)</option>
          <option value="imperial">Imperial (°F)</option>
        </select>
      </div>

      <button type="submit" className="btn btn-primary" disabled={isLoading}>
        {isLoading ? 'Searching...' : 'Search'}
      </button>
    </div>
  );
}

export function SearchBar({ onSearch, isLoading = false }: SearchBarProps): JSX.Element {
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const inputId = useId();
  const selectId = useId();

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      onSearch(trimmed, units);
    }
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit} aria-label="Search weather by city">
      <div className="search-bar__field">
        <label htmlFor={inputId} className="search-bar__label">
          City name
        </label>
        <input
          id={inputId}
          type="text"
          className="search-bar__input"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
          }}
          placeholder="e.g. Minsk, London, Tokyo"
          autoComplete="off"
        />
      </div>

      <SearchControls
        selectId={selectId}
        units={units}
        isLoading={isLoading}
        onUnitsChange={setUnits}
      />
    </form>
  );
}

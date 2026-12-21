import { useState } from 'react';
import type { ChangeEvent, FormEvent, ReactElement } from 'react';

export interface SearchBarProps {
  readonly initialSearch: string;
  readonly onSearchSubmit: (nextSearch: string) => void;
}

interface SearchActionsProps {
  readonly hasText: boolean;
  readonly onClear: () => void;
}

function SearchActions({ hasText, onClear }: SearchActionsProps): ReactElement {
  return (
    <>
      <button type="submit" className="btn btn--primary">
        Search
      </button>
      {hasText ? (
        <button type="button" className="btn btn--secondary" onClick={onClear}>
          Clear
        </button>
      ) : null}
    </>
  );
}

export function SearchBar({ initialSearch, onSearchSubmit }: SearchBarProps): ReactElement {
  const [inputValue, setInputValue] = useState(initialSearch);
  const [syncedInitial, setSyncedInitial] = useState(initialSearch);

  if (syncedInitial !== initialSearch) {
    setSyncedInitial(initialSearch);
    setInputValue(initialSearch);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    setInputValue(event.target.value);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    onSearchSubmit(inputValue);
  }

  function handleClear(): void {
    setInputValue('');
    onSearchSubmit('');
  }

  const hasText = inputValue.trim().length > 0 || initialSearch.length > 0;

  return (
    <search>
      <form className="search-bar" onSubmit={handleSubmit}>
        <label htmlFor="character-search-input" className="visually-hidden">
          Search characters by name
        </label>
        <input
          id="character-search-input"
          type="search"
          className="search-bar__input"
          placeholder="Search characters by name..."
          value={inputValue}
          onChange={handleChange}
        />
        <SearchActions hasText={hasText} onClear={handleClear} />
      </form>
    </search>
  );
}

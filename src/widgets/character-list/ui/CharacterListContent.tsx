import type { ReactElement } from 'react';
import { CharacterCard } from '../../../entities/character';
import type { CharacterPageResponse } from '../../../entities/character';
import { CharacterPagination } from '../../../features/character-pagination';
import { ErrorMessage, Spinner } from '../../../shared/ui';
import type { CharactersQueryResult } from '../model/useCharactersQuery';

export interface CharacterListContentProps {
  readonly query: CharactersQueryResult;
  readonly page: number;
  readonly search: string;
  readonly serializedSearch: string;
  readonly selectedCharacterId: number | null;
  readonly onPageChange: (nextPage: number) => void;
  readonly onRetry: () => void;
}

interface CharacterGridSectionProps {
  readonly data: CharacterPageResponse;
  readonly page: number;
  readonly serializedSearch: string;
  readonly selectedCharacterId: number | null;
  readonly onPageChange: (nextPage: number) => void;
}

function CharacterGridSection({
  data,
  page,
  serializedSearch,
  selectedCharacterId,
  onPageChange,
}: CharacterGridSectionProps): ReactElement {
  return (
    <>
      <p className="catalog-list-panel__summary">
        Showing {data.results.length} of {data.info.count} characters
      </p>
      <ul className="character-grid">
        {data.results.map((character) => (
          <li key={character.id} className="character-grid__item">
            <CharacterCard
              character={character}
              searchQueryString={serializedSearch}
              isSelected={character.id === selectedCharacterId}
            />
          </li>
        ))}
      </ul>
      <CharacterPagination
        currentPage={page}
        totalPages={data.info.pages}
        hasPrevPage={data.info.prevPage !== null}
        hasNextPage={data.info.nextPage !== null}
        onPageChange={onPageChange}
      />
    </>
  );
}

export function CharacterListContent({
  query,
  page,
  search,
  serializedSearch,
  selectedCharacterId,
  onPageChange,
  onRetry,
}: CharacterListContentProps): ReactElement {
  if (query.status === 'loading') {
    return <Spinner label="Loading characters..." />;
  }

  if (query.status === 'error') {
    return (
      <ErrorMessage title="Failed to load characters" message={query.message} onRetry={onRetry} />
    );
  }

  if (query.data.results.length === 0) {
    const trimmed = search.trim();
    return (
      <output className="empty-state">
        <p>
          No characters found
          {trimmed.length > 0 ? ` for "${trimmed}"` : ''}.
        </p>
      </output>
    );
  }

  return (
    <CharacterGridSection
      data={query.data}
      page={page}
      serializedSearch={serializedSearch}
      selectedCharacterId={selectedCharacterId}
      onPageChange={onPageChange}
    />
  );
}

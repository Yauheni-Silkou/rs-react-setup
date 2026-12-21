import { useEffect } from 'react';
import type { ReactElement } from 'react';
import { useParams, useSearchParams } from 'react-router';
import { SearchBar } from '../../../features/character-search';
import { parseCharacterId } from '../../../shared/lib/router';
import {
  buildCatalogSearchParams,
  buildSearchResetParams,
  parseCatalogSearchParams,
} from '../../../shared/lib/url';
import { useCharactersQuery } from '../model/useCharactersQuery';
import { CharacterListContent } from './CharacterListContent';

export function CharacterListPanel(): ReactElement {
  const [searchParams, setSearchParams] = useSearchParams();
  const routeParams = useParams();
  const selectedCharacterId = parseCharacterId(routeParams.id);

  const { page, search, needsNormalization } = parseCatalogSearchParams(searchParams);

  useEffect(() => {
    if (needsNormalization) {
      setSearchParams(buildCatalogSearchParams({ page, search }), {
        replace: true,
      });
    }
  }, [needsNormalization, page, search, setSearchParams]);

  const query = useCharactersQuery(page, search, !needsNormalization);
  const serializedSearch = `?${buildCatalogSearchParams({ page, search }).toString()}`;

  function handleSearchSubmit(nextSearch: string): void {
    setSearchParams(buildSearchResetParams(nextSearch));
  }

  function handlePageChange(nextPage: number): void {
    setSearchParams(buildCatalogSearchParams({ page: nextPage, search }));
  }

  return (
    <section className="catalog-list-panel" aria-label="Character catalog">
      <div className="catalog-list-panel__toolbar">
        <h1 className="page-title">Characters</h1>
        <SearchBar initialSearch={search} onSearchSubmit={handleSearchSubmit} />
      </div>
      <CharacterListContent
        query={query}
        page={page}
        search={search}
        serializedSearch={serializedSearch}
        selectedCharacterId={selectedCharacterId}
        onPageChange={handlePageChange}
        onRetry={query.retry}
      />
    </section>
  );
}

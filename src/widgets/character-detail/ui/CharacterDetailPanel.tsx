import type { ReactElement } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { CharacterDetailsCard } from '../../../entities/character';
import { APP_ROUTES } from '../../../shared/config';
import { parseCharacterId } from '../../../shared/lib/router';
import { buildCatalogSearchParams, parseCatalogSearchParams } from '../../../shared/lib/url';
import { ErrorMessage, Spinner } from '../../../shared/ui';
import { useCharacterDetailQuery } from '../model/useCharacterDetailQuery';
import type { CharacterDetailQueryResult } from '../model/useCharacterDetailQuery';

interface DetailBodyProps {
  readonly characterId: number | null;
  readonly query: CharacterDetailQueryResult;
  readonly onRetry: () => void;
}

function DetailBody({ characterId, query, onRetry }: DetailBodyProps): ReactElement {
  if (characterId === null) {
    return (
      <ErrorMessage
        title="Invalid character ID"
        message="Character ID must be a positive integer."
      />
    );
  }

  if (query.status === 'loading') {
    return <Spinner label="Loading character details..." />;
  }

  if (query.status === 'error') {
    return (
      <ErrorMessage title="Failed to load character" message={query.message} onRetry={onRetry} />
    );
  }

  return <CharacterDetailsCard character={query.character} />;
}

export function CharacterDetailPanel(): ReactElement {
  const routeParams = useParams();
  const [searchParams] = useSearchParams();
  const characterId = parseCharacterId(routeParams.id);

  const { page, search } = parseCatalogSearchParams(searchParams);
  const closeDestination = {
    pathname: APP_ROUTES.root,
    search: `?${buildCatalogSearchParams({ page, search }).toString()}`,
  };

  const query = useCharacterDetailQuery(characterId);

  return (
    <aside className="detail-panel" aria-label="Character details">
      <div className="detail-panel__header">
        <span className="detail-panel__eyebrow">Character Details</span>
        <Link
          to={closeDestination}
          className="btn btn--secondary"
          aria-label="Close character details"
        >
          Close
        </Link>
      </div>
      <DetailBody characterId={characterId} query={query} onRetry={query.retry} />
    </aside>
  );
}

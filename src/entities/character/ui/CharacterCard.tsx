import type { ReactElement } from 'react';
import { Link } from 'react-router';
import { buildCharacterDetailPath } from '../../../shared/config';
import type { Character } from '../model';

export interface CharacterCardProps {
  readonly character: Character;
  readonly searchQueryString: string;
  readonly isSelected: boolean;
}

function getStatusModifier(status: Character['status']): string {
  if (status === 'Alive') {
    return 'status-badge--alive';
  }
  if (status === 'Dead') {
    return 'status-badge--dead';
  }
  return 'status-badge--unknown';
}

export function CharacterCard({
  character,
  searchQueryString,
  isSelected,
}: CharacterCardProps): ReactElement {
  const targetUrl = {
    pathname: buildCharacterDetailPath(character.id),
    search: searchQueryString,
  };

  return (
    <article className={isSelected ? 'character-card character-card--selected' : 'character-card'}>
      <Link
        to={targetUrl}
        className="character-card__link"
        aria-current={isSelected ? 'page' : undefined}
      >
        <img
          src={character.image}
          alt={character.name}
          className="character-card__image"
          loading="lazy"
        />
        <div className="character-card__body">
          <h3 className="character-card__name">{character.name}</h3>
          <p className="character-card__status">
            <span
              className={`status-badge ${getStatusModifier(character.status)}`}
              aria-hidden="true"
            />
            <span>
              {character.status} — {character.species}
            </span>
          </p>
          <p className="character-card__meta">Last known location: {character.location.name}</p>
        </div>
      </Link>
    </article>
  );
}

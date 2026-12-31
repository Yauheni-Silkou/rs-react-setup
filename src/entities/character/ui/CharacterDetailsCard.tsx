import type { ReactElement } from 'react';
import type { Character } from '../model';

export interface CharacterDetailsCardProps {
  readonly character: Character;
}

export function CharacterDetailsCard({ character }: CharacterDetailsCardProps): ReactElement {
  return (
    <div className="detail-card">
      <img src={character.image} alt={character.name} className="detail-card__image" />
      <div className="detail-card__content">
        <h2 className="detail-card__name">{character.name}</h2>
        <dl className="detail-card__list">
          <div className="detail-card__row">
            <dt>Status</dt>
            <dd>{character.status}</dd>
          </div>
          <div className="detail-card__row">
            <dt>Species</dt>
            <dd>{character.species}</dd>
          </div>
          {character.type.length > 0 ? (
            <div className="detail-card__row">
              <dt>Type</dt>
              <dd>{character.type}</dd>
            </div>
          ) : null}
          <div className="detail-card__row">
            <dt>Gender</dt>
            <dd>{character.gender}</dd>
          </div>
          <div className="detail-card__row">
            <dt>Origin</dt>
            <dd>{character.origin.name}</dd>
          </div>
          <div className="detail-card__row">
            <dt>Last location</dt>
            <dd>{character.location.name}</dd>
          </div>
          <div className="detail-card__row">
            <dt>Episodes</dt>
            <dd>{character.episodeCount}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

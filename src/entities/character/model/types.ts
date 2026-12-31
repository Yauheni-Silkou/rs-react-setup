export type CharacterStatus = 'Alive' | 'Dead' | 'unknown';

export interface CharacterLocation {
  readonly name: string;
  readonly url: string;
}

export interface Character {
  readonly id: number;
  readonly name: string;
  readonly status: CharacterStatus;
  readonly species: string;
  readonly type: string;
  readonly gender: string;
  readonly origin: CharacterLocation;
  readonly location: CharacterLocation;
  readonly image: string;
  readonly episodeCount: number;
}

export interface PaginationInfo {
  readonly count: number;
  readonly pages: number;
  readonly nextPage: number | null;
  readonly prevPage: number | null;
}

export interface CharacterPageResponse {
  readonly info: PaginationInfo;
  readonly results: readonly Character[];
}

export interface FetchCharactersQuery {
  readonly page: number;
  readonly search: string;
  readonly signal: AbortSignal;
}

export interface FetchCharacterByIdQuery {
  readonly id: number;
  readonly signal: AbortSignal;
}

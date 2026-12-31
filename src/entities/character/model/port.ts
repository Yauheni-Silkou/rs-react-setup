import type {
  Character,
  CharacterPageResponse,
  FetchCharacterByIdQuery,
  FetchCharactersQuery,
} from './types';

export interface CharacterApiPort {
  fetchCharacters(query: FetchCharactersQuery): Promise<CharacterPageResponse>;
  fetchCharacterById(query: FetchCharacterByIdQuery): Promise<Character>;
}

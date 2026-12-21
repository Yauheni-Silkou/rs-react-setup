import {
  API_ENDPOINTS,
  HTTP_STATUS,
  RICK_AND_MORTY_API_BASE_URL,
  SEARCH_PARAM_KEYS,
} from '../../../shared/config';
import { HttpError } from '../../../shared/lib/http';
import type {
  Character,
  CharacterApiPort,
  CharacterPageResponse,
  FetchCharacterByIdQuery,
  FetchCharactersQuery,
} from '../model';
import { parseCharacterDto, parseCharacterPageDto } from './characterGuards';

const EMPTY_PAGE_RESPONSE: CharacterPageResponse = {
  info: {
    count: 0,
    pages: 0,
    nextPage: null,
    prevPage: null,
  },
  results: [],
};

const API_SEARCH_NAME_KEY = 'name';

function createCharactersUrl(baseUrl: string, page: number, search: string): string {
  const url = new URL(`${baseUrl}${API_ENDPOINTS.characters}`);
  url.searchParams.set(SEARCH_PARAM_KEYS.page, String(page));

  const trimmedSearch = search.trim();
  if (trimmedSearch.length > 0) {
    url.searchParams.set(API_SEARCH_NAME_KEY, trimmedSearch);
  }

  return url.toString();
}

export function createRickAndMortyAdapter(
  baseUrl: string = RICK_AND_MORTY_API_BASE_URL,
): CharacterApiPort {
  return {
    async fetchCharacters(query: FetchCharactersQuery): Promise<CharacterPageResponse> {
      const requestUrl = createCharactersUrl(baseUrl, query.page, query.search);
      const response = await fetch(requestUrl, { signal: query.signal });

      if (response.status === HTTP_STATUS.notFound) {
        return EMPTY_PAGE_RESPONSE;
      }

      if (!response.ok) {
        throw new HttpError(
          response.status,
          `Failed to load characters (HTTP ${response.status}).`,
        );
      }

      const data: unknown = await response.json();
      return parseCharacterPageDto(data);
    },

    async fetchCharacterById(query: FetchCharacterByIdQuery): Promise<Character> {
      const requestUrl = `${baseUrl}${API_ENDPOINTS.characters}/${query.id}`;
      const response = await fetch(requestUrl, { signal: query.signal });

      if (response.status === HTTP_STATUS.notFound) {
        throw new HttpError(HTTP_STATUS.notFound, `Character #${query.id} was not found.`);
      }

      if (!response.ok) {
        throw new HttpError(
          response.status,
          `Failed to load character #${query.id} (HTTP ${response.status}).`,
        );
      }

      const data: unknown = await response.json();
      return parseCharacterDto(data);
    },
  };
}

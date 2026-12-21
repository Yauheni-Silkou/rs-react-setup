import {
  API_ENDPOINTS,
  HTTP_STATUS,
  RICK_AND_MORTY_API_BASE_URL,
  buildCharactersApiUrl,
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

async function fetchCharactersFromApi(
  baseUrl: string,
  query: FetchCharactersQuery,
): Promise<CharacterPageResponse> {
  const requestUrl = buildCharactersApiUrl(baseUrl, query.page, query.search);
  const response = await fetch(requestUrl, { signal: query.signal });

  if (response.status === HTTP_STATUS.notFound) {
    return EMPTY_PAGE_RESPONSE;
  }

  if (!response.ok) {
    throw new HttpError(response.status, `Failed to load characters (HTTP ${response.status}).`);
  }

  const data: unknown = await response.json();
  return parseCharacterPageDto(data);
}

async function fetchCharacterByIdFromApi(
  baseUrl: string,
  query: FetchCharacterByIdQuery,
): Promise<Character> {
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
}

export function createRickAndMortyAdapter(
  baseUrl: string = RICK_AND_MORTY_API_BASE_URL,
): CharacterApiPort {
  return {
    fetchCharacters(query) {
      return fetchCharactersFromApi(baseUrl, query);
    },
    fetchCharacterById(query) {
      return fetchCharacterByIdFromApi(baseUrl, query);
    },
  };
}

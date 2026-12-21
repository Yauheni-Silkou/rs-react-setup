import { SEARCH_PARAM_KEYS } from '../../../shared/config';
import { isRecord } from '../../../shared/lib/http';
import { parsePositiveInteger } from '../../../shared/lib/url';
import type {
  Character,
  CharacterLocation,
  CharacterPageResponse,
  CharacterStatus,
  PaginationInfo,
} from '../model';

function parseCharacterStatus(value: unknown): CharacterStatus {
  if (value === 'Alive' || value === 'Dead' || value === 'unknown') {
    return value;
  }

  return 'unknown';
}

function parseLocation(value: unknown): CharacterLocation {
  if (!isRecord(value)) {
    return { name: 'Unknown', url: '' };
  }

  return {
    name: typeof value.name === 'string' ? value.name : 'Unknown',
    url: typeof value.url === 'string' ? value.url : '',
  };
}

function extractPageFromUrl(value: unknown): number | null {
  if (typeof value !== 'string' || value.length === 0) {
    return null;
  }

  try {
    const parsedUrl = new URL(value);
    return parsePositiveInteger(parsedUrl.searchParams.get(SEARCH_PARAM_KEYS.page));
  } catch {
    return null;
  }
}

export function parseCharacterDto(payload: unknown): Character {
  if (!isRecord(payload)) {
    throw new TypeError('Invalid character payload received from API.');
  }

  const { id, name, species, image } = payload;

  if (
    typeof id !== 'number' ||
    typeof name !== 'string' ||
    typeof species !== 'string' ||
    typeof image !== 'string'
  ) {
    throw new TypeError('Character payload is missing required fields.');
  }

  const episodes = Array.isArray(payload.episode) ? payload.episode : [];

  return {
    id,
    name,
    status: parseCharacterStatus(payload.status),
    species,
    type: typeof payload.type === 'string' ? payload.type : '',
    gender: typeof payload.gender === 'string' ? payload.gender : 'unknown',
    origin: parseLocation(payload.origin),
    location: parseLocation(payload.location),
    image,
    episodeCount: episodes.length,
  };
}

function parsePaginationInfoDto(payload: unknown): PaginationInfo {
  if (!isRecord(payload)) {
    throw new TypeError('Invalid pagination info payload received from API.');
  }

  const { count, pages } = payload;

  if (typeof count !== 'number' || typeof pages !== 'number') {
    throw new TypeError('Pagination info is missing count or pages.');
  }

  return {
    count,
    pages,
    nextPage: extractPageFromUrl(payload.next),
    prevPage: extractPageFromUrl(payload.prev),
  };
}

export function parseCharacterPageDto(payload: unknown): CharacterPageResponse {
  if (!isRecord(payload) || !Array.isArray(payload.results)) {
    throw new TypeError('Invalid character list payload received from API.');
  }

  return {
    info: parsePaginationInfoDto(payload.info),
    results: payload.results.map(parseCharacterDto),
  };
}

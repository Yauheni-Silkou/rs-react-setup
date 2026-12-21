import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  API_ENDPOINTS,
  RICK_AND_MORTY_API_BASE_URL,
  buildCharactersApiUrl,
} from '../../../shared/config';
import { HttpError } from '../../../shared/lib/http';
import { createRickAndMortyAdapter } from './rickAndMortyAdapter';

const SAMPLE_AVATAR_URL = `${RICK_AND_MORTY_API_BASE_URL}${API_ENDPOINTS.characters}/avatar/1.jpeg`;
const SAMPLE_EPISODE_URL = `${RICK_AND_MORTY_API_BASE_URL}/api/episode/1`;

const RAW_CHARACTER_DTO = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth (C-137)', url: RICK_AND_MORTY_API_BASE_URL },
  location: { name: 'Citadel of Ricks', url: RICK_AND_MORTY_API_BASE_URL },
  image: SAMPLE_AVATAR_URL,
  episode: [SAMPLE_EPISODE_URL],
};

function createJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('createRickAndMortyAdapter - fetchCharacters', () => {
  it('parses paginated character list and normalizes next/prev page numbers', async () => {
    const expectedRequestUrl = buildCharactersApiUrl(RICK_AND_MORTY_API_BASE_URL, 2, 'rick');
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      createJsonResponse({
        info: {
          count: 826,
          pages: 42,
          next: buildCharactersApiUrl(RICK_AND_MORTY_API_BASE_URL, 3, 'rick'),
          prev: buildCharactersApiUrl(RICK_AND_MORTY_API_BASE_URL, 1, 'rick'),
        },
        results: [RAW_CHARACTER_DTO],
      }),
    );

    const adapter = createRickAndMortyAdapter(RICK_AND_MORTY_API_BASE_URL);
    const controller = new AbortController();
    const result = await adapter.fetchCharacters({
      page: 2,
      search: '  rick  ',
      signal: controller.signal,
    });

    expect(fetchSpy).toHaveBeenCalledWith(expectedRequestUrl, {
      signal: controller.signal,
    });
    expect(result.info).toEqual({
      count: 826,
      pages: 42,
      nextPage: 3,
      prevPage: 1,
    });
    expect(result.results[0]).toMatchObject({
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      episodeCount: 1,
    });
  });
});

describe('createRickAndMortyAdapter - fetchCharacters errors', () => {
  it('treats HTTP 404 on list search as valid empty results', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      createJsonResponse({ error: 'There is nothing here' }, 404),
    );

    const adapter = createRickAndMortyAdapter();
    const result = await adapter.fetchCharacters({
      page: 1,
      search: 'nonexistent-character',
      signal: new AbortController().signal,
    });

    expect(result).toEqual({
      info: { count: 0, pages: 0, nextPage: null, prevPage: null },
      results: [],
    });
  });

  it('throws HttpError on non-404 HTTP failure and rethrows AbortError', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    fetchSpy.mockResolvedValueOnce(createJsonResponse({ error: 'Server error' }, 500));

    const adapter = createRickAndMortyAdapter();
    await expect(
      adapter.fetchCharacters({
        page: 1,
        search: '',
        signal: new AbortController().signal,
      }),
    ).rejects.toBeInstanceOf(HttpError);

    const abortError = new DOMException('Aborted', 'AbortError');
    fetchSpy.mockRejectedValueOnce(abortError);
    await expect(
      adapter.fetchCharacters({
        page: 1,
        search: '',
        signal: new AbortController().signal,
      }),
    ).rejects.toBe(abortError);
  });
});

describe('createRickAndMortyAdapter - fetchCharacterById', () => {
  it('parses single character details and handles fallback fields', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      createJsonResponse({
        ...RAW_CHARACTER_DTO,
        status: 'UnexpectedStatus',
        origin: null,
        location: { name: 123 },
      }),
    );

    const adapter = createRickAndMortyAdapter();
    const character = await adapter.fetchCharacterById({
      id: 1,
      signal: new AbortController().signal,
    });

    expect(character.status).toBe('unknown');
    expect(character.origin).toEqual({ name: 'Unknown', url: '' });
    expect(character.location).toEqual({ name: 'Unknown', url: '' });
  });

  it('throws HttpError on 404 and TypeError on malformed JSON payload', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    fetchSpy.mockResolvedValueOnce(createJsonResponse({ error: 'Character not found' }, 404));

    const adapter = createRickAndMortyAdapter();
    await expect(
      adapter.fetchCharacterById({
        id: 999999,
        signal: new AbortController().signal,
      }),
    ).rejects.toThrow('Character #999999 was not found.');

    fetchSpy.mockResolvedValueOnce(createJsonResponse({ invalid: true }, 200));
    await expect(
      adapter.fetchCharacterById({ id: 1, signal: new AbortController().signal }),
    ).rejects.toBeInstanceOf(TypeError);
  });
});

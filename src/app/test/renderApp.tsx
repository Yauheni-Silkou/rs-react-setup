import { render } from '@testing-library/react';
import type { RenderResult } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter, useLocation } from 'react-router';
import { vi } from 'vitest';
import { CharacterApiProvider } from '../../entities/character';
import type { Character, CharacterApiPort, CharacterPageResponse } from '../../entities/character';
import { API_ENDPOINTS, RICK_AND_MORTY_API_BASE_URL } from '../../shared/config';
import { AppRouter } from '../router/AppRouter';

const AVATAR_BASE = `${RICK_AND_MORTY_API_BASE_URL}${API_ENDPOINTS.characters}/avatar`;

export const MOCK_CHARACTERS: readonly Character[] = [
  {
    id: 1,
    name: 'Rick Sanchez',
    status: 'Alive',
    species: 'Human',
    type: 'Scientist',
    gender: 'Male',
    origin: { name: 'Earth (C-137)', url: '' },
    location: { name: 'Citadel of Ricks', url: '' },
    image: `${AVATAR_BASE}/1.jpeg`,
    episodeCount: 51,
  },
  {
    id: 2,
    name: 'Morty Smith',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'unknown', url: '' },
    location: { name: 'Citadel of Ricks', url: '' },
    image: `${AVATAR_BASE}/2.jpeg`,
    episodeCount: 51,
  },
];

export const MOCK_PAGE_RESPONSE: CharacterPageResponse = {
  info: {
    count: 40,
    pages: 2,
    nextPage: 2,
    prevPage: null,
  },
  results: MOCK_CHARACTERS,
};

export interface MockCharacterApi {
  readonly adapter: CharacterApiPort;
  readonly fetchCharacters: ReturnType<typeof vi.fn<CharacterApiPort['fetchCharacters']>>;
  readonly fetchCharacterById: ReturnType<typeof vi.fn<CharacterApiPort['fetchCharacterById']>>;
}

export function createMockCharacterApi(): MockCharacterApi {
  const fetchCharacters = vi
    .fn<CharacterApiPort['fetchCharacters']>()
    .mockResolvedValue(MOCK_PAGE_RESPONSE);
  const fetchCharacterById = vi
    .fn<CharacterApiPort['fetchCharacterById']>()
    .mockResolvedValue(MOCK_CHARACTERS[0]);

  return {
    adapter: { fetchCharacters, fetchCharacterById },
    fetchCharacters,
    fetchCharacterById,
  };
}

function LocationProbe(): ReactElement {
  const location = useLocation();
  return <span data-testid="current-location">{`${location.pathname}${location.search}`}</span>;
}

export function renderAppWithRouter(
  initialEntries: readonly string[],
  api: MockCharacterApi = createMockCharacterApi(),
): RenderResult & { readonly api: MockCharacterApi } {
  const result = render(
    <CharacterApiProvider adapter={api.adapter}>
      <MemoryRouter initialEntries={[...initialEntries]}>
        <AppRouter />
        <LocationProbe />
      </MemoryRouter>
    </CharacterApiProvider>,
  );

  return { ...result, api };
}

import type { Page, Route } from '@playwright/test';
import { API_ENDPOINTS, RICK_AND_MORTY_API_BASE_URL } from '../../src/shared/config';

interface RawCharacterFixture {
  readonly id: number;
  readonly name: string;
  readonly status: 'Alive' | 'Dead' | 'unknown';
  readonly species: string;
  readonly type: string;
  readonly gender: string;
  readonly origin: { readonly name: string; readonly url: string };
  readonly location: { readonly name: string; readonly url: string };
  readonly image: string;
  readonly episode: readonly string[];
}

export interface MockCharacterApiOptions {
  readonly detailDelayMs?: number;
}

const CHARACTER_ENDPOINT = `${RICK_AND_MORTY_API_BASE_URL}${API_ENDPOINTS.characters}`;
const AVATAR_PLACEHOLDER =
  'data:image/svg+xml;utf8,<svg xmlns="http://w3.org" width="120" height="120"><rect width="120" height="120" fill="%230f766e"/></svg>';
const CHARACTER_BY_ID_PATTERN = /\/api\/character\/(\d+)$/u;

const FIXTURE_CHARACTERS: readonly RawCharacterFixture[] = [
  {
    id: 1,
    name: 'Rick Sanchez',
    status: 'Alive',
    species: 'Human',
    type: 'Scientist',
    gender: 'Male',
    origin: { name: 'Earth (C-137)', url: RICK_AND_MORTY_API_BASE_URL },
    location: { name: 'Citadel of Ricks', url: RICK_AND_MORTY_API_BASE_URL },
    image: AVATAR_PLACEHOLDER,
    episode: [`${RICK_AND_MORTY_API_BASE_URL}/api/episode/1`],
  },
  {
    id: 2,
    name: 'Morty Smith',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'unknown', url: '' },
    location: { name: 'Citadel of Ricks', url: RICK_AND_MORTY_API_BASE_URL },
    image: AVATAR_PLACEHOLDER,
    episode: [
      `${RICK_AND_MORTY_API_BASE_URL}/api/episode/1`,
      `${RICK_AND_MORTY_API_BASE_URL}/api/episode/2`,
    ],
  },
  {
    id: 3,
    name: 'Summer Smith',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Female',
    origin: {
      name: 'Earth (Replacement Dimension)',
      url: RICK_AND_MORTY_API_BASE_URL,
    },
    location: {
      name: 'Earth (Replacement Dimension)',
      url: RICK_AND_MORTY_API_BASE_URL,
    },
    image: AVATAR_PLACEHOLDER,
    episode: [`${RICK_AND_MORTY_API_BASE_URL}/api/episode/6`],
  },
  {
    id: 4,
    name: 'Pickle Rick',
    status: 'Alive',
    species: 'unknown',
    type: 'Pickle',
    gender: 'Male',
    origin: { name: 'Earth (C-137)', url: RICK_AND_MORTY_API_BASE_URL },
    location: {
      name: 'Earth (Replacement Dimension)',
      url: RICK_AND_MORTY_API_BASE_URL,
    },
    image: AVATAR_PLACEHOLDER,
    episode: [`${RICK_AND_MORTY_API_BASE_URL}/api/episode/24`],
  },
];

const PAGE_SIZE = 2;

function fulfillJson(route: Route, body: unknown, status = 200): Promise<void> {
  return route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body),
  });
}

async function handleDetailRequest(
  route: Route,
  characterId: number,
  delayMs: number,
): Promise<void> {
  if (delayMs > 0) {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, delayMs);
    });
  }

  const found = FIXTURE_CHARACTERS.find((item) => item.id === characterId);
  if (found === undefined) {
    await fulfillJson(route, { error: 'Character not found' }, 404);
    return;
  }

  await fulfillJson(route, found);
}

function handleListRequest(route: Route, url: URL): Promise<void> {
  const pageParam = Number(url.searchParams.get('page') ?? '1');
  const currentPage = Number.isInteger(pageParam) && pageParam >= 1 ? pageParam : 1;
  const searchQuery = (url.searchParams.get('name') ?? '').trim().toLowerCase();

  const filtered =
    searchQuery.length > 0
      ? FIXTURE_CHARACTERS.filter((item) => item.name.toLowerCase().includes(searchQuery))
      : FIXTURE_CHARACTERS;

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pageResults = filtered.slice(startIndex, startIndex + PAGE_SIZE);

  if (pageResults.length === 0) {
    return fulfillJson(route, { error: 'There is nothing here' }, 404);
  }

  const nameSuffix = searchQuery.length > 0 ? `&name=${encodeURIComponent(searchQuery)}` : '';
  const nextUrl =
    currentPage < totalPages ? `${CHARACTER_ENDPOINT}?page=${currentPage + 1}${nameSuffix}` : null;
  const prevUrl =
    currentPage > 1 ? `${CHARACTER_ENDPOINT}?page=${currentPage - 1}${nameSuffix}` : null;

  return fulfillJson(route, {
    info: {
      count: filtered.length,
      pages: totalPages,
      next: nextUrl,
      prev: prevUrl,
    },
    results: pageResults,
  });
}

export async function mockCharacterApi(
  page: Page,
  options: MockCharacterApiOptions = {},
): Promise<void> {
  const detailDelayMs = options.detailDelayMs ?? 0;

  await page.route('**/api/character**', async (route) => {
    const requestUrl = new URL(route.request().url());
    const idMatch = CHARACTER_BY_ID_PATTERN.exec(requestUrl.pathname);

    if (idMatch !== null) {
      await handleDetailRequest(route, Number(idMatch[1]), detailDelayMs);
      return;
    }

    await handleListRequest(route, requestUrl);
  });
}

export const RICK_AND_MORTY_API_BASE_URL = 'https://rickandmortyapi.com';

export const API_ENDPOINTS = {
  characters: '/api/character',
} as const;

export const HTTP_STATUS = {
  notFound: 404,
} as const;

export function buildCharactersApiUrl(
  baseUrl: string = RICK_AND_MORTY_API_BASE_URL,
  page?: number,
  search?: string,
): string {
  const url = new URL(`${baseUrl}${API_ENDPOINTS.characters}`);

  if (page !== undefined) {
    url.searchParams.set('page', String(page));
  }

  const trimmedSearch = search?.trim() ?? '';
  if (trimmedSearch.length > 0) {
    url.searchParams.set('name', trimmedSearch);
  }

  return url.toString();
}

export const APP_ROUTES = {
  root: '/',
  characterDetail: 'character/:id',
  about: '/about',
  notFound: '*',
} as const;

export const SEARCH_PARAM_KEYS = {
  page: 'page',
  search: 'search',
} as const;

export const DEFAULT_PAGE = 1;

export function buildCharacterDetailPath(id: number): string {
  return `/character/${id}`;
}

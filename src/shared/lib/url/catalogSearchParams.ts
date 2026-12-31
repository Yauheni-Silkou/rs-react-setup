import { DEFAULT_PAGE, SEARCH_PARAM_KEYS } from '../../config';

export interface ParsedCatalogParams {
  readonly page: number;
  readonly search: string;
  readonly needsNormalization: boolean;
}

export interface CatalogParamsInput {
  readonly page?: number;
  readonly search?: string;
}

const POSITIVE_INTEGER_PATTERN = /^[1-9]\d*$/u;

export function parsePositiveInteger(rawValue: string | null): number | null {
  if (rawValue === null || !POSITIVE_INTEGER_PATTERN.test(rawValue)) {
    return null;
  }

  const parsed = Number(rawValue);

  if (!Number.isSafeInteger(parsed) || parsed < DEFAULT_PAGE) {
    return null;
  }

  return parsed;
}

export function parseCatalogSearchParams(searchParams: URLSearchParams): ParsedCatalogParams {
  const rawPage = searchParams.get(SEARCH_PARAM_KEYS.page);
  const parsedPage = parsePositiveInteger(rawPage);
  const rawSearch = searchParams.get(SEARCH_PARAM_KEYS.search) ?? '';

  return {
    page: parsedPage ?? DEFAULT_PAGE,
    search: rawSearch,
    needsNormalization: parsedPage === null,
  };
}

export function buildCatalogSearchParams(input: CatalogParamsInput): URLSearchParams {
  const nextParams = new URLSearchParams();
  const normalizedPage =
    input.page !== undefined && Number.isSafeInteger(input.page) && input.page >= DEFAULT_PAGE
      ? input.page
      : DEFAULT_PAGE;

  nextParams.set(SEARCH_PARAM_KEYS.page, String(normalizedPage));

  const trimmedSearch = input.search?.trim() ?? '';
  if (trimmedSearch.length > 0) {
    nextParams.set(SEARCH_PARAM_KEYS.search, trimmedSearch);
  }

  return nextParams;
}

export function buildSearchResetParams(nextSearch: string): URLSearchParams {
  return buildCatalogSearchParams({
    page: DEFAULT_PAGE,
    search: nextSearch,
  });
}

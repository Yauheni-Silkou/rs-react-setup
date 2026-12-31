import { describe, expect, it } from 'vitest';
import {
  buildCatalogSearchParams,
  buildSearchResetParams,
  parseCatalogSearchParams,
  parsePositiveInteger,
} from './catalogSearchParams';

describe('parsePositiveInteger', () => {
  it('parses valid positive integers', () => {
    expect(parsePositiveInteger('1')).toBe(1);
    expect(parsePositiveInteger('42')).toBe(42);
  });

  it('returns null for missing, zero, negative, decimal, or non-numeric values', () => {
    expect(parsePositiveInteger(null)).toBeNull();
    expect(parsePositiveInteger('')).toBeNull();
    expect(parsePositiveInteger('0')).toBeNull();
    expect(parsePositiveInteger('-3')).toBeNull();
    expect(parsePositiveInteger('1.5')).toBeNull();
    expect(parsePositiveInteger('abc')).toBeNull();
    expect(parsePositiveInteger('999999999999999999999')).toBeNull();
  });
});

describe('parseCatalogSearchParams', () => {
  it('reads valid page and search parameters without normalization', () => {
    const params = new URLSearchParams('page=2&search=rick');

    expect(parseCatalogSearchParams(params)).toEqual({
      page: 2,
      search: 'rick',
      needsNormalization: false,
    });
  });

  it('defaults page to 1 and marks needsNormalization when page is missing or invalid', () => {
    expect(parseCatalogSearchParams(new URLSearchParams())).toEqual({
      page: 1,
      search: '',
      needsNormalization: true,
    });
    expect(parseCatalogSearchParams(new URLSearchParams('page=abc'))).toEqual({
      page: 1,
      search: '',
      needsNormalization: true,
    });
    expect(parseCatalogSearchParams(new URLSearchParams('page=0'))).toEqual({
      page: 1,
      search: '',
      needsNormalization: true,
    });
    expect(parseCatalogSearchParams(new URLSearchParams('page=-3&search=morty'))).toEqual({
      page: 1,
      search: 'morty',
      needsNormalization: true,
    });
  });
});

describe('buildCatalogSearchParams and buildSearchResetParams', () => {
  it('always writes page and includes trimmed non-empty search', () => {
    expect(buildCatalogSearchParams({}).toString()).toBe('page=1');
    expect(buildCatalogSearchParams({ page: 3, search: '  summer  ' }).toString()).toBe(
      'page=3&search=summer',
    );
    expect(buildCatalogSearchParams({ page: 2, search: '   ' }).toString()).toBe('page=2');
    expect(buildCatalogSearchParams({ page: 0 }).toString()).toBe('page=1');
  });

  it('resets page to 1 when search changes', () => {
    expect(buildSearchResetParams('beth').toString()).toBe('page=1&search=beth');
    expect(buildSearchResetParams('  ').toString()).toBe('page=1');
  });
});

import { describe, expect, it } from 'vitest';
import { parseCharacterId } from './parseCharacterId';

describe('parseCharacterId', () => {
  it('returns positive integer for valid route id strings', () => {
    expect(parseCharacterId('1')).toBe(1);
    expect(parseCharacterId('42')).toBe(42);
  });

  it('returns null for missing, zero, negative, or non-numeric route ids', () => {
    const missingId: string | undefined = [][0];

    expect(parseCharacterId(missingId)).toBeNull();
    expect(parseCharacterId('0')).toBeNull();
    expect(parseCharacterId('-5')).toBeNull();
    expect(parseCharacterId('abc')).toBeNull();
  });
});

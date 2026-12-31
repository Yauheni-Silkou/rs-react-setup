import { parsePositiveInteger } from '../url';

export function parseCharacterId(rawId: string | undefined): number | null {
  if (rawId === undefined) {
    return null;
  }

  return parsePositiveInteger(rawId);
}

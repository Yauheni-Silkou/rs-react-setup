import { createContext, useContext } from 'react';
import type { CharacterApiPort } from '../model';

export const CharacterApiContext = createContext<CharacterApiPort | null>(null);

export function useCharacterApi(): CharacterApiPort {
  const api = useContext(CharacterApiContext);

  if (api === null) {
    throw new Error('useCharacterApi must be used within a CharacterApiProvider.');
  }

  return api;
}

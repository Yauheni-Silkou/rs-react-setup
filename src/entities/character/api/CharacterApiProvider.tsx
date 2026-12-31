import { useMemo } from 'react';
import type { ReactElement, ReactNode } from 'react';
import type { CharacterApiPort } from '../model';
import { CharacterApiContext } from './characterApiContext';
import { createRickAndMortyAdapter } from './rickAndMortyAdapter';

export interface CharacterApiProviderProps {
  readonly adapter?: CharacterApiPort;
  readonly children: ReactNode;
}

export function CharacterApiProvider({
  adapter,
  children,
}: CharacterApiProviderProps): ReactElement {
  const resolvedAdapter = useMemo(() => adapter ?? createRickAndMortyAdapter(), [adapter]);

  return (
    <CharacterApiContext.Provider value={resolvedAdapter}>{children}</CharacterApiContext.Provider>
  );
}

import { useEffect, useState } from 'react';
import { useCharacterApi } from '../../../entities/character';
import type { Character } from '../../../entities/character';
import { isAbortError } from '../../../shared/lib/http';

export type CharacterDetailQueryResult =
  | { readonly status: 'loading' }
  | { readonly status: 'error'; readonly message: string }
  | { readonly status: 'success'; readonly character: Character };

type SettledDetailState =
  | { readonly key: string; readonly status: 'error'; readonly message: string }
  | {
      readonly key: string;
      readonly status: 'success';
      readonly character: Character;
    };

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to load character details.';
}

export function useCharacterDetailQuery(
  characterId: number | null,
): CharacterDetailQueryResult & { readonly retry: () => void } {
  const api = useCharacterApi();
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<SettledDetailState | null>(null);
  const requestKey = `${characterId ?? 'invalid'}|${attempt}`;

  useEffect(() => {
    if (characterId === null) {
      return;
    }
    const controller = new AbortController();
    const activeKey = `${characterId}|${attempt}`;
    api
      .fetchCharacterById({ id: characterId, signal: controller.signal })
      .then((character) => {
        if (!controller.signal.aborted) {
          setSettled({ key: activeKey, status: 'success', character });
        }
      })
      .catch((error: unknown) => {
        if (!isAbortError(error) && !controller.signal.aborted) {
          setSettled({
            key: activeKey,
            status: 'error',
            message: toErrorMessage(error),
          });
        }
      });
    return () => {
      controller.abort();
    };
  }, [api, attempt, characterId]);

  const retry = (): void => {
    setAttempt((prev) => prev + 1);
  };

  if (characterId === null || settled === null || settled.key !== requestKey) {
    return { status: 'loading', retry };
  }
  return settled.status === 'error'
    ? { status: 'error', message: settled.message, retry }
    : { status: 'success', character: settled.character, retry };
}

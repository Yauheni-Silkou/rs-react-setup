import { useEffect, useState } from 'react';
import { useCharacterApi } from '../../../entities/character';
import type { CharacterPageResponse } from '../../../entities/character';
import { isAbortError } from '../../../shared/lib/http';

export type CharactersQueryResult =
  | { readonly status: 'loading' }
  | { readonly status: 'error'; readonly message: string }
  | { readonly status: 'success'; readonly data: CharacterPageResponse };

type SettledCharactersState =
  | { readonly key: string; readonly status: 'error'; readonly message: string }
  | {
      readonly key: string;
      readonly status: 'success';
      readonly data: CharacterPageResponse;
    };

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to load characters. Please try again.';
}

export function useCharactersQuery(
  page: number,
  search: string,
  enabled: boolean,
): CharactersQueryResult & { readonly retry: () => void } {
  const api = useCharacterApi();
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<SettledCharactersState | null>(null);
  const requestKey = `${page}|${search}|${attempt}`;

  useEffect(() => {
    if (!enabled) {
      return;
    }
    const controller = new AbortController();
    const activeKey = `${page}|${search}|${attempt}`;
    api
      .fetchCharacters({ page, search, signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setSettled({ key: activeKey, status: 'success', data });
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
  }, [api, attempt, enabled, page, search]);

  const retry = (): void => {
    setAttempt((prev) => prev + 1);
  };

  if (!enabled || settled === null || settled.key !== requestKey) {
    return { status: 'loading', retry };
  }
  return settled.status === 'error'
    ? { status: 'error', message: settled.message, retry }
    : { status: 'success', data: settled.data, retry };
}

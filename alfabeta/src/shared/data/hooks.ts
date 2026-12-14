import { useCallback, useEffect, useRef, useState } from 'react';
import { repository, operationId } from '@/shared/http/repository';
import { ApiError } from '@/shared/http/errors';
import { useFocusEffect } from '@react-navigation/native';
import { AppState } from 'react-native';
import {
  cacheGeneration,
  cacheOwner,
  invalidateCache,
  readCache,
  shareRequest,
  writeCache,
} from './cache';

/** Access was refused or removed: nothing held on screen or in memory may remain. */
export const accessLost = (error: unknown) =>
  error instanceof ApiError && [401, 403, 404].includes(error.status);

type State<T> = { key: string; data: T | null; error: string; fetching: boolean };

export function useResource<T>(path: string | null) {
  const key = cacheOwner() + '\n' + (path ?? '');
  const [state, setState] = useState<State<T>>({ key: '', data: null, error: '', fetching: false });
  const epoch = useRef(0);
  const currentPath = useRef(path);
  currentPath.current = path;
  const focused = useRef(false);
  const refusedKey = useRef('');
  const load = useCallback(
    async (force: boolean) => {
      if (path !== currentPath.current) return;
      const current = ++epoch.current;
      if (!path) return;
      const requestKey = cacheOwner() + '\n' + path;
      const hit = readCache<T>(path);
      if (!force && hit?.fresh) {
        setState({ key: requestKey, data: hit.value, error: '', fetching: false });
        return;
      }
      // Data this screen still holds is not reused after the server refused it.
      const refused = refusedKey.current === requestKey;
      refusedKey.current = '';
      setState((previous) => ({
        key: requestKey,
        data: hit ? hit.value : !refused && previous.key === requestKey ? previous.data : null,
        error: '',
        fetching: true,
      }));
      const since = cacheGeneration();
      try {
        const result = await shareRequest(path, () => repository.get<T>(path));
        const stored = writeCache(path, result, since);
        if (current === epoch.current && path === currentPath.current)
          setState({ key: requestKey, data: stored, error: '', fetching: false });
      } catch (e) {
        // A refusal counts even if nobody is looking at the screen any more.
        const lost = accessLost(e);
        if (lost) invalidateCache();
        if (current !== epoch.current || path !== currentPath.current) {
          if (lost) refusedKey.current = requestKey;
          return;
        }
        // A network failure keeps what was already shown, with the reason and a retry.
        setState((previous) => ({
          key: requestKey,
          data: !lost && previous.key === requestKey ? previous.data : null,
          error: (e as Error).message,
          fetching: false,
        }));
      }
    },
    [path],
  );
  const reload = useCallback(() => load(true), [load]);
  useEffect(() => {
    // Only the screen in front revalidates when the app returns, and only if its data aged.
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active' && focused.current) void load(false);
    });
    return () => {
      epoch.current++;
      subscription.remove();
    };
  }, [load]);
  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      void load(false);
      return () => {
        focused.current = false;
        epoch.current++;
      };
    }, [load]),
  );
  let data: T | null = null;
  let error = '';
  let fetching = !!path;
  if (path && state.key === key) ({ data, error, fetching } = state);
  else if (path) {
    const hit = readCache<T>(path);
    data = hit ? hit.value : null;
    fetching = !hit?.fresh;
  }
  return {
    data,
    error,
    loading: fetching && data === null,
    refreshing: fetching && data !== null,
    reload,
  };
}

export function useCommand() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const pending = useRef({ fingerprint: '', key: '' });
  const running = useRef(false);
  async function run<T>(
    path: string,
    body: object,
    after?: (result: T) => void | Promise<void>,
    method = 'POST',
  ) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError('');
    setMessage('Salvando…');
    const fingerprint = JSON.stringify([path, body, method]);
    if (pending.current.fingerprint !== fingerprint)
      pending.current = { fingerprint, key: operationId() };
    try {
      const result = await repository.command<T>(path, body, pending.current.key, method);
      pending.current = { fingerprint: '', key: '' };
      setMessage('Salvo.');
      try {
        await after?.(result);
      } catch {
        setMessage('Salvo. Não foi possível atualizar a tela; recarregue para consultar.');
      }
    } catch (e) {
      setError((e as Error).message);
      // A rule refusal will not change by repeating the same request.
      const refused =
        e instanceof ApiError &&
        e.status >= 400 &&
        e.status < 500 &&
        ![408, 429].includes(e.status);
      setMessage(
        refused
          ? 'Não foi salvo. Seu formulário foi preservado.'
          : 'Salvamento não confirmado. Seu formulário foi preservado. Tente novamente para conferir sem duplicar.',
      );
    } finally {
      running.current = false;
      setBusy(false);
    }
  }
  return { run, busy, message, error };
}

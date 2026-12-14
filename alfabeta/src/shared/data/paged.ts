import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { repository } from '@/shared/http/repository';
import {
  cacheGeneration,
  cacheOwner,
  invalidateCache,
  readCache,
  shareRequest,
  writeCache,
} from './cache';
import { accessLost } from './hooks';
export type PageResult<T> = { items: T[]; total: number; next_offset: number | null };
export function useDebounced<T>(value: T, delay = 300) {
  const [result, setResult] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setResult(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return result;
}
type State<T> = {
  key: string;
  page: PageResult<T> | null;
  error: string;
  fetching: 'no' | 'refresh' | 'more';
};
export function usePaged<T>(path: string | null) {
  const key = cacheOwner() + '\n' + (path ?? '');
  const cacheKey = 'paged:' + path;
  const [state, setState] = useState<State<T>>({ key: '', page: null, error: '', fetching: 'no' });
  const epoch = useRef(0);
  const currentPath = useRef(path);
  currentPath.current = path;
  const focused = useRef(false);
  const running = useRef(false);
  // Only the newest request may fill the cache, even after the screen has lost focus.
  const latest = useRef(0);
  // The loaded pages of the current path, readable by callbacks without re-creating them.
  const held = useRef<{ key: string; page: PageResult<T> } | null>(null);
  const load = useCallback(
    async (mode: 'focus' | 'reload' | 'more') => {
      if (!path || path !== currentPath.current || !focused.current) return;
      const requestKey = cacheOwner() + '\n' + path;
      const mine = held.current?.key === requestKey ? held.current.page : null;
      if (mode === 'more' && (running.current || !mine || mine.next_offset === null)) return;
      const hit = readCache<PageResult<T>>('paged:' + path);
      const current = mode === 'more' ? epoch.current : ++epoch.current;
      if (mode === 'focus' && hit?.fresh) {
        running.current = false;
        held.current = { key: requestKey, page: hit.value };
        setState({ key: requestKey, page: hit.value, error: '', fetching: 'no' });
        return;
      }
      const shown = hit?.value ?? mine;
      running.current = true;
      setState({
        key: requestKey,
        page: shown,
        error: '',
        fetching: mode === 'more' ? 'more' : 'refresh',
      });
      const offset = mode === 'more' ? (mine!.next_offset as number) : 0;
      // Revalidating keeps as many rows as were on screen (the server caps a page at 50).
      const limit = mode === 'more' ? 20 : Math.min(50, Math.max(20, shown?.items.length ?? 0));
      const url =
        path + (path.includes('?') ? '&' : '?') + 'offset=' + offset + '&limit=' + limit;
      const since = cacheGeneration();
      const sequence = ++latest.current;
      const valid = () =>
        current === epoch.current && path === currentPath.current && focused.current;
      try {
        const result = await shareRequest(url, () => repository.get<PageResult<T>>(url));
        const received =
          mode === 'more' ? { ...result, items: [...mine!.items, ...result.items] } : result;
        // Stored before the visual guard; writeCache itself rejects a previous account or scope.
        const page =
          sequence === latest.current ? writeCache('paged:' + path, received, since) : received;
        if (!valid()) return;
        held.current = { key: requestKey, page };
        running.current = false;
        setState({ key: requestKey, page, error: '', fetching: 'no' });
      } catch (e) {
        // A refusal counts even if nobody is looking at the screen any more.
        const lost = accessLost(e);
        if (lost) {
          invalidateCache();
          held.current = null;
        }
        if (!valid()) return;
        running.current = false;
        setState({
          key: requestKey,
          page: lost ? null : shown,
          error: (e as Error).message,
          fetching: 'no',
        });
      }
    },
    [path],
  );
  const reload = useCallback(() => load('reload'), [load]);
  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      void load('focus');
      return () => {
        focused.current = false;
        epoch.current++;
        running.current = false;
      };
    }, [load]),
  );
  let page: PageResult<T> | null = null;
  let error = '';
  let fetching: State<T>['fetching'] = path ? 'refresh' : 'no';
  if (path && state.key === key) ({ page, error, fetching } = state);
  else if (path) page = readCache<PageResult<T>>(cacheKey)?.value ?? null;
  return {
    items: page?.items ?? [],
    total: page?.total ?? 0,
    next: page?.next_offset ?? null,
    loading: fetching === 'more' || (fetching !== 'no' && !page),
    refreshing: fetching === 'refresh' && !!page,
    error,
    reload,
    more: () => load('more'),
  };
}

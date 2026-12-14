import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useResource } from './hooks';
import { usePaged } from './paged';
import { FRESH_MS, invalidateCache, setCacheScope } from './cache';
import { repository } from '@/shared/http/repository';
import { ApiError } from '@/shared/http/errors';

// Focus is driven by hand so a test can leave a screen and come back to it.
const mockScreens: { run: () => void | (() => void); leave?: void | (() => void) }[] = [];
jest.mock('@react-navigation/native', () => ({
  useFocusEffect: (callback: () => void | (() => void)) => {
    const react = jest.requireActual('react');
    react.useEffect(() => {
      const screen = { run: callback, leave: callback() };
      mockScreens.push(screen);
      return () => {
        screen.leave?.();
        mockScreens.splice(mockScreens.indexOf(screen), 1);
      };
    }, [callback]);
  },
}));
jest.mock('@/shared/http/repository', () => ({
  repository: { get: jest.fn(), command: jest.fn() },
  operationId: () => 'operation',
}));

const get = jest.mocked(repository.get) as jest.Mock;
let account = 'adult-1';
let now = 1_000_000;

beforeEach(() => {
  get.mockReset();
  mockScreens.length = 0;
  account = 'adult-1';
  setCacheScope(() => account);
  invalidateCache();
  jest.spyOn(Date, 'now').mockImplementation(() => now);
});
afterEach(() => jest.restoreAllMocks());

async function leaveAndReturn() {
  await act(async () => {
    mockScreens.forEach((screen) => screen.leave?.());
  });
  await act(async () => {
    mockScreens.forEach((screen) => (screen.leave = screen.run()));
  });
}

test('returning to a screen within the fresh window makes no request and shows no loading', async () => {
  get.mockResolvedValue({ name: 'Lia' });
  const { result } = renderHook(() => useResource<{ name: string }>('/students/1'));
  await waitFor(() => expect(result.current.data?.name).toBe('Lia'));
  const first = result.current.data;
  await leaveAndReturn();
  expect(get).toHaveBeenCalledTimes(1);
  expect(result.current.loading).toBe(false);
  expect(result.current.data).toBe(first);
});

test('aged data stays visible while revalidating, and unchanged answers keep the same object', async () => {
  get.mockResolvedValueOnce({ name: 'Lia' });
  const { result } = renderHook(() => useResource<{ name: string }>('/students/1'));
  await waitFor(() => expect(result.current.data?.name).toBe('Lia'));
  const first = result.current.data;
  let answer: (value: unknown) => void = () => {};
  get.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
  now += FRESH_MS + 1;
  await leaveAndReturn();
  expect(result.current.data).toBe(first);
  expect(result.current.loading).toBe(false);
  expect(result.current.refreshing).toBe(true);
  await act(async () => answer({ name: 'Lia' }));
  expect(result.current.data).toBe(first);
});

test('two screens asking for the same resource share one request', async () => {
  get.mockResolvedValue({ name: 'Lia' });
  const first = renderHook(() => useResource('/me'));
  const second = renderHook(() => useResource('/me'));
  await waitFor(() => expect(second.result.current.data).not.toBeNull());
  expect(first.result.current.data).not.toBeNull();
  expect(get).toHaveBeenCalledTimes(1);
});

test('another account never sees what the previous one loaded', async () => {
  get.mockResolvedValueOnce({ name: 'Turma da primeira conta' });
  const first = renderHook(() => useResource<{ name: string }>('/classrooms'));
  await waitFor(() => expect(first.result.current.data).not.toBeNull());
  first.unmount();
  account = 'adult-2';
  get.mockReturnValueOnce(new Promise(() => {}));
  const second = renderHook(() => useResource<{ name: string }>('/classrooms'));
  expect(second.result.current.data).toBeNull();
  expect(second.result.current.loading).toBe(true);
  expect(get).toHaveBeenCalledTimes(2);
});

test('a write empties the cache so the next visit asks the server again', async () => {
  get.mockResolvedValueOnce({ total: 1 }).mockResolvedValueOnce({ total: 2 });
  const { result } = renderHook(() => useResource<{ total: number }>('/lessons'));
  await waitFor(() => expect(result.current.data?.total).toBe(1));
  invalidateCache();
  await leaveAndReturn();
  expect(result.current.data?.total).toBe(2);
});

test('removed access clears the data; a network failure keeps it with a retry reason', async () => {
  get.mockResolvedValueOnce({ name: 'Lia' });
  const { result } = renderHook(() => useResource<{ name: string }>('/students/1'));
  await waitFor(() => expect(result.current.data?.name).toBe('Lia'));
  get.mockRejectedValueOnce(new Error('Sem conexão'));
  await act(() => result.current.reload());
  expect(result.current.data?.name).toBe('Lia');
  expect(result.current.error).toBe('Sem conexão');
  get.mockRejectedValueOnce(new ApiError(404, 'Recurso indisponível para esta conta'));
  await act(() => result.current.reload());
  expect(result.current.data).toBeNull();
  expect(result.current.error).toContain('indisponível');
});

test('a paginated list keeps its loaded pages when the person comes back', async () => {
  get.mockImplementation(async (path: string) =>
    path.includes('offset=0')
      ? { items: ['a'], total: 2, next_offset: 1 }
      : { items: ['b'], total: 2, next_offset: null },
  );
  const { result } = renderHook(() => usePaged<string>('/students-page?q='));
  await waitFor(() => expect(result.current.items).toEqual(['a']));
  await act(() => result.current.more());
  expect(result.current.items).toEqual(['a', 'b']);
  await leaveAndReturn();
  expect(result.current.items).toEqual(['a', 'b']);
  expect(result.current.loading).toBe(false);
  expect(get).toHaveBeenCalledTimes(2);
});

type AnyHook = () => { loading: boolean };
async function blur() {
  await act(async () => {
    mockScreens.forEach((screen) => screen.leave?.());
  });
}
async function focus() {
  await act(async () => {
    mockScreens.forEach((screen) => (screen.leave = screen.run()));
  });
}
function deferred() {
  let resolve: (value: unknown) => void = () => {};
  let reject: (error: unknown) => void = () => {};
  const promise = new Promise((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}
const firstPage = { items: ['a'], total: 1, next_offset: null };

test.each([
  ['resource', () => useResource<unknown>('/lessons/1'), { name: 'Lia' }],
  ['paginated list', () => usePaged<string>('/lessons?scope=mine'), firstPage],
])(
  'a %s answer that arrives while the screen is away is kept for the return',
  async (_, hook: AnyHook, answer: object) => {
    const request = deferred();
    get.mockReturnValue(request.promise);
    const { result } = renderHook(hook);
    await blur();
    await act(async () => request.resolve(answer));
    await focus();
    expect(get).toHaveBeenCalledTimes(1);
    expect(result.current.loading).toBe(false);
    expect(JSON.stringify(result.current)).toContain(JSON.stringify(Object.values(answer)[0]));
  },
);

test.each([
  ['resource', () => useResource<unknown>('/classrooms')],
  ['paginated list', () => usePaged<string>('/students-page?q=')],
])(
  'a late %s answer for the previous account is never stored for the next one',
  async (_, hook: AnyHook) => {
    const old = deferred();
    get.mockReturnValueOnce(old.promise).mockReturnValue(new Promise(() => {}));
    const first = renderHook(hook);
    await blur();
    account = 'adult-2';
    await act(async () =>
      old.resolve({ items: ['primeira conta'], total: 1, next_offset: null }),
    );
    first.unmount();
    const second = renderHook(hook);
    expect(JSON.stringify(second.result.current)).not.toContain('primeira conta');
    expect(second.result.current.loading).toBe(true);
    expect(get).toHaveBeenCalledTimes(2);
  },
);

test.each([
  ['resource', () => useResource<unknown>('/students/9'), { name: 'Lia' }],
  ['paginated list', () => usePaged<string>('/students-page?q=l'), firstPage],
])(
  'access refused to a %s while the screen is away empties what was cached',
  async (_, hook: AnyHook, answer: object) => {
    get.mockResolvedValueOnce(answer);
    const { result } = renderHook(hook);
    await act(async () => {});
    now += FRESH_MS + 1;
    const refused = deferred();
    get.mockReturnValueOnce(refused.promise).mockReturnValue(new Promise(() => {}));
    await blur();
    await focus();
    await blur();
    await act(async () => refused.reject(new ApiError(404, 'Recurso indisponível')));
    await focus();
    expect(JSON.stringify(result.current)).not.toContain(JSON.stringify(Object.values(answer)[0]));
  },
);

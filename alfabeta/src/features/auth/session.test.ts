jest.mock('react-native', () => ({ Platform: { OS: 'web' } }));
jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));
import { betterAuthSession } from './session';

const previousFetch = global.fetch;
afterEach(() => { global.fetch = previousFetch; });

test('a verification-required signup creates no authenticated identity', async () => {
  const fetcher = jest.fn().mockResolvedValue({
    ok: true,
    headers: { get: () => null },
    json: async () => ({ token: null, user: { id: 'synthetic-pending', name: 'Teste' } }),
  });
  global.fetch = fetcher;
  expect(await betterAuthSession.signUp('Teste', 'test@example.invalid', 'only-a-test-password')).toBeNull();
  expect(JSON.parse(fetcher.mock.calls[0][1].body).callbackURL).toBeTruthy();
  expect(await betterAuthSession.headers()).toEqual({});
});

test('local signup with a real returned session remains usable', async () => {
  const user = { id: 'synthetic-signed', name: 'Teste' };
  global.fetch = jest.fn().mockResolvedValue({
    ok: true, headers: { get: () => null }, json: async () => ({ token: 'test-session', user }),
  });
  expect(await betterAuthSession.signUp('Teste', 'test@example.invalid', 'only-a-test-password')).toEqual(user);
});

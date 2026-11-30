jest.mock('react-native', () => ({ Platform: { OS: 'android' } }));
jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(async () => {}),
  getItemAsync: jest.fn(async () => null),
  deleteItemAsync: jest.fn(async () => {}),
}));
jest.mock('@react-native-async-storage/async-storage', () => {
  const values = new Map<string, string>();
  return {
    getItem: jest.fn(async (key: string) => values.get(key) || null),
    setItem: jest.fn(async (key: string, value: string) => {
      values.set(key, value);
    }),
    removeItem: jest.fn(async (key: string) => {
      values.delete(key);
    }),
  };
});
jest.mock('@/features/auth/session', () => ({
  betterAuthSession: { logout: jest.fn(async () => {}), headers: jest.fn(async () => ({})) },
  sessionGeneration: () => 0,
  expireSession: jest.fn(),
}));
jest.mock('@/shared/http/config', () => ({ apiBase: 'https://api.example.invalid' }));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'test-operation' }));
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { betterAuthSession } from '@/features/auth/session';
import { ApiRepository } from '@/shared/http/repository';
import { learnerSession, learnerActive, learnerHeaders } from './session';

const originalFetch = global.fetch;
const student = {
  id: 'student-test',
  name: 'Lia',
  role: 'learner',
  supports: [],
  confirmed_level: null,
  version: 1,
};
const response = {
  token: 'learner.only-a-disposable-test-token',
  student,
  expires_at: '2099-01-01T00:00:00Z',
};
beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(betterAuthSession.logout).mockResolvedValue(undefined);
  global.fetch = jest.fn(
    async () => ({ ok: true, status: 200, text: async () => JSON.stringify(response) }) as Response,
  );
});
afterEach(async () => {
  await learnerSession.expire();
  global.fetch = originalFetch;
});

test('hand-off revokes adult first and stores the native token only in SecureStore', async () => {
  await learnerSession.redeem('TESTCODEAAAA');
  expect(jest.mocked(betterAuthSession.logout).mock.invocationCallOrder[0]).toBeLessThan(
    jest.mocked(global.fetch).mock.invocationCallOrder[0],
  );
  expect(SecureStore.setItemAsync).toHaveBeenCalledWith('eleva.learner', response.token);
  expect(AsyncStorage.setItem).not.toHaveBeenCalledWith(
    expect.any(String),
    expect.stringContaining(response.token),
  );
  expect(learnerHeaders()).toEqual({ Authorization: 'Bearer ' + response.token });
  expect(learnerActive()).toBe(true);
  await learnerSession.exit();
  expect(learnerActive()).toBe(false);
  expect(await learnerSession.blocksAdultRestore()).toBe(true);
  expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('eleva.learner');
  await learnerSession.clearForAdult();
  expect(await learnerSession.blocksAdultRestore()).toBe(false);
});

test('failed adult revocation prevents activating a student access', async () => {
  jest.mocked(betterAuthSession.logout).mockRejectedValue(new Error('Identity unavailable'));
  await expect(learnerSession.redeem('TESTCODEAAAA')).rejects.toThrow('Identity unavailable');
  expect(global.fetch).not.toHaveBeenCalled();
  expect(learnerActive()).toBe(false);
});

test('a response from an expired learner session is discarded instead of crossing workspaces', async () => {
  await learnerSession.redeem('TESTCODEAAAA');
  let resolve!: (value: Response) => void;
  global.fetch = jest.fn(
    () =>
      new Promise<Response>((done) => {
        resolve = done;
      }),
  );
  const pending = new ApiRepository().get('/home');
  await learnerSession.expire();
  resolve({
    ok: true,
    status: 200,
    text: async () => JSON.stringify({ next_task: null }),
  } as Response);
  await expect(pending).rejects.toThrow('Conta alterada');
});

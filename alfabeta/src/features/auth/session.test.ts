jest.mock('react-native', () => ({ Platform: { OS: 'web' } }));
jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));
import {
  betterAuthSession,
  AuthError,
  resendVerification,
  verificationLinkNotice,
} from './session';

const previousFetch = global.fetch;
afterEach(() => {
  global.fetch = previousFetch;
});

test('a verification-required signup creates no authenticated identity', async () => {
  const fetcher = jest.fn().mockResolvedValue({
    ok: true,
    headers: { get: () => null },
    text: async () =>
      JSON.stringify({ token: null, user: { id: 'synthetic-pending', name: 'Teste' } }),
  });
  global.fetch = fetcher;
  expect(
    await betterAuthSession.signUp('Teste', 'test@example.invalid', 'only-a-test-password'),
  ).toBeNull();
  expect(JSON.parse(fetcher.mock.calls[0][1].body).callbackURL).toBeTruthy();
  expect(await betterAuthSession.headers()).toEqual({});
});

test('local signup with a real returned session remains usable', async () => {
  const user = { id: 'synthetic-signed', name: 'Teste' };
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    headers: { get: () => null },
    text: async () => JSON.stringify({ token: 'test-session', user }),
  });
  expect(
    await betterAuthSession.signUp('Teste', 'test@example.invalid', 'only-a-test-password'),
  ).toEqual(user);
});

test('unverified email stays unauthenticated with an actionable Portuguese error', async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: false,
    headers: { get: () => null },
    text: async () => JSON.stringify({ code: 'EMAIL_NOT_VERIFIED', message: 'Email not verified' }),
  });
  await expect(
    betterAuthSession.signIn('test@example.invalid', 'only-a-test-password'),
  ).rejects.toMatchObject({
    name: 'AuthError',
    code: 'EMAIL_NOT_VERIFIED',
    message: expect.stringContaining('Confirme seu e-mail'),
  });
});

test('resend uses provider verification endpoint with the safe callback', async () => {
  const fetcher = jest
    .fn()
    .mockResolvedValue({
      ok: true,
      headers: { get: () => null },
      text: async () => JSON.stringify({ status: true }),
    });
  global.fetch = fetcher;
  await resendVerification('test@example.invalid');
  expect(fetcher.mock.calls[0][0]).toMatch(/\/api\/auth\/send-verification-email$/);
  expect(JSON.parse(fetcher.mock.calls[0][1].body)).toMatchObject({
    email: 'test@example.invalid',
    callbackURL: expect.any(String),
  });
});

test.each(['', '{"user":', '<html>private upstream failure</html>'])(
  'sign-in handles empty/truncated/non-JSON bodies without parser text: %s',
  async (body) => {
    global.fetch = jest
      .fn()
      .mockResolvedValue({
        ok: true,
        status: 200,
        headers: { get: () => null },
        text: async () => body,
      });
    await expect(
      betterAuthSession.signIn('test@example.invalid', 'only-a-test-password'),
    ).rejects.toThrow('Nenhuma gravação ou envio foi confirmado');
  },
);
test('server mail restrictions are actionable without exposing provider messages', async () => {
  global.fetch = jest
    .fn()
    .mockResolvedValue({
      ok: false,
      status: 503,
      headers: { get: () => null },
      text: async () =>
        JSON.stringify({ code: 'REGISTRATION_UNAVAILABLE', message: 'private provider details' }),
    });
  await expect(
    betterAuthSession.signUp('Teste', 'test@example.invalid', 'only-a-test-password'),
  ).rejects.toMatchObject({
    message: expect.stringContaining('cadastro por e-mail ainda não está liberado'),
  });
});

test('known verification callback failures are explained without echoing URL input', () => {
  expect(
    verificationLinkNotice('https://app.example.org/?flow=verify-email&error=TOKEN_EXPIRED'),
  ).toContain('expirou');
  expect(
    verificationLinkNotice('https://app.example.org/?flow=verify-email&error=INVALID_TOKEN'),
  ).toContain('mais recente');
  expect(
    verificationLinkNotice(
      'https://app.example.org/?flow=verify-email&error=untrusted-private-value',
    ),
  ).toBeNull();
  expect(verificationLinkNotice('https://app.example.org/?error=INVALID_TOKEN')).toBeNull();
  expect(verificationLinkNotice('not-a-url')).toBeNull();
  expect(new AuthError('TEST', 'Teste')).toBeInstanceOf(Error);
});

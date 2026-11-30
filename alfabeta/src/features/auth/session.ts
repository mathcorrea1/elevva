import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { readJson } from '@/shared/http/readJson';

const base =
  process.env.EXPO_PUBLIC_AUTH_URL ||
  (__DEV__ && Platform.OS === 'web' ? 'http://localhost:3001' : '');
let nativeToken: string | null = null;
let generation = 0;
export const sessionGeneration = () => generation;
const expiryListeners = new Set<() => void>();
export function onSessionExpired(listener: () => void) {
  expiryListeners.add(listener);
  return () => {
    expiryListeners.delete(listener);
  };
}
export function expireSession() {
  generation++;
  nativeToken = null;
  if (Platform.OS !== 'web') void SecureStore.deleteItemAsync('eleva.auth');
  expiryListeners.forEach((listener) => listener());
}
export type Identity = { id: string; name: string };
export class AuthError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = 'AuthError';
  }
}
export const verificationCallbackURL = () =>
  Platform.OS === 'web'
    ? ((typeof window !== 'undefined' && window.location?.origin) || base) + '/?flow=verify-email'
    : 'alfabeta://';
export function verificationLinkNotice(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.searchParams.get('flow') !== 'verify-email') return null;
    const code = parsed.searchParams.get('error');
    if (code === 'TOKEN_EXPIRED')
      return 'O link de confirmação expirou. Solicite um novo link abaixo.';
    if (code === 'INVALID_TOKEN')
      return 'Não foi possível confirmar esse link. Solicite um novo e-mail e use o link mais recente.';
  } catch {
    // Only known provider codes produce a message; never display arbitrary URL content.
  }
  return null;
}
export async function resendVerification(email: string) {
  await authRequest('/send-verification-email', { email, callbackURL: verificationCallbackURL() });
}
export interface SessionAdapter {
  restore(): Promise<Identity | null>;
  signIn(email: string, password: string): Promise<Identity>;
  signUp(name: string, email: string, password: string): Promise<Identity | null>;
  logout(): Promise<void>;
  headers(): Promise<Record<string, string>>;
}
export async function authRequest(path: string, data?: object) {
  if (!base) throw new Error('Configure EXPO_PUBLIC_AUTH_URL com endereço acessível ao aparelho.');
  if (Platform.OS !== 'web' && /localhost|127\.0\.0\.1/.test(base))
    throw new Error('O Android precisa de EXPO_PUBLIC_AUTH_URL acessível pela rede.');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(base + '/api/auth' + path, {
      signal: controller.signal,
      method: data ? 'POST' : 'GET',
      credentials: Platform.OS === 'web' ? 'include' : 'omit',
      headers: {
        'Content-Type': 'application/json',
        ...(nativeToken ? { Authorization: 'Bearer ' + nativeToken } : {}),
      },
      ...(data ? { body: JSON.stringify(data) } : {}),
    });
    const result = await readJson(response, path === '/sign-out');
    if (!response.ok) {
      const code = typeof result?.code === 'string' ? result.code : '';
      const messages: Record<string, string> = {
        EMAIL_NOT_VERIFIED:
          'Confirme seu e-mail antes de entrar. Você pode solicitar um novo link abaixo.',
        INVALID_EMAIL_OR_PASSWORD: 'E-mail ou senha inválidos. Confira os dados e tente novamente.',
        INVALID_EMAIL: 'Confira o formato do e-mail.',
        PASSWORD_TOO_SHORT: 'A senha precisa ter pelo menos 10 caracteres.',
        PASSWORD_TOO_LONG: 'Use uma senha com até 128 caracteres.',
        USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
          'Não foi possível criar outra conta com estes dados. Tente entrar ou recuperar o acesso.',
        INVALID_TOKEN: 'Este link não está mais disponível. Solicite um novo link.',
        TOKEN_EXPIRED: 'Este link expirou. Solicite um novo link.',
        REGISTRATION_UNAVAILABLE:
          'O cadastro por e-mail ainda não está liberado neste ambiente. A escola pode fornecer seu acesso. Contas existentes continuam funcionando.',
        EMAIL_DELIVERY_UNAVAILABLE:
          'O envio de e-mail ainda não está disponível para este destinatário. Nenhum envio foi confirmado. Entre em contato com a equipe da escola.',
      };
      const message =
        messages[code] ||
        (response.status === 429
          ? 'Muitas tentativas. Aguarde um pouco e tente novamente.'
          : response.status >= 500
            ? 'O serviço de conta está temporariamente indisponível. Nenhum envio foi confirmado. Tente novamente.'
            : 'Não foi possível concluir. Confira os dados e tente novamente.');
      throw new AuthError(code, message);
    }
    if (
      (path === '/sign-in/email' || path === '/sign-up/email') &&
      (!result?.user || typeof result.user.id !== 'string')
    )
      throw new Error('O serviço de conta não confirmou o acesso. Tente novamente.');
    const token = response.headers.get('set-auth-token') || result?.token;
    if (Platform.OS !== 'web' && token) {
      nativeToken = token;
      await SecureStore.setItemAsync('eleva.auth', token);
    }
    return result;
  } catch (error) {
    if ((error as Error).name === 'AbortError')
      throw new Error('O serviço de conta demorou a responder. Tente novamente.');
    if (error instanceof TypeError)
      throw new Error('Não foi possível conectar ao serviço de conta. Confira a rede.');
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
export const betterAuthSession: SessionAdapter = {
  async restore() {
    if (Platform.OS !== 'web') nativeToken = await SecureStore.getItemAsync('eleva.auth');
    const result = await authRequest('/get-session');
    return result?.user ? { id: result.user.id, name: result.user.name } : null;
  },
  async signIn(email, password) {
    const result = await authRequest('/sign-in/email', { email, password });
    generation++;
    return result.user;
  },
  async signUp(name, email, password) {
    const result = await authRequest('/sign-up/email', {
      name,
      email,
      password,
      callbackURL: verificationCallbackURL(),
    });
    generation++;
    // Production requires email verification: an account is not an authenticated session.
    return result.token === null ? null : result.user;
  },
  async logout() {
    generation++;
    try {
      await authRequest('/sign-out', {});
    } finally {
      generation++;
      nativeToken = null;
      if (Platform.OS !== 'web') await SecureStore.deleteItemAsync('eleva.auth');
    }
  },
  async headers(): Promise<Record<string, string>> {
    return nativeToken ? { Authorization: 'Bearer ' + nativeToken } : {};
  },
};

import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiBase } from '@/shared/http/config';
import { readJson } from '@/shared/http/readJson';
import { betterAuthSession } from '@/features/auth/session';
import type { Student } from '@/shared/contracts';
import type { Preferences } from '@/shared/theme/ThemeProvider';

export type LearnerIdentity = {
  student: Student;
  expires_at: string;
  preferences?: Partial<Preferences>;
};
let active: LearnerIdentity | null = null;
let token: string | null = null;
let generation = 0;
const listeners = new Set<(identity: LearnerIdentity | null) => void>();
const marker = 'eleva.learner-device';
const secureKey = 'eleva.learner';
export const learnerGeneration = () => generation;
export const learnerActive = () => !!active;
export const learnerHeaders = (): Record<string, string> =>
  Platform.OS !== 'web' && token ? { Authorization: 'Bearer ' + token } : {};
export function onLearnerChanged(listener: (value: LearnerIdentity | null) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function notify(value: LearnerIdentity | null) {
  generation++;
  active = value;
  listeners.forEach((listener) => listener(value));
}
async function request(path: string, body?: object) {
  if (!apiBase || (Platform.OS !== 'web' && /localhost|127\.0\.0\.1/.test(apiBase)))
    throw new Error('O acesso do estudante precisa de um servidor acessível ao aparelho.');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(apiBase + '/learner' + path, {
      method: body ? 'POST' : 'GET',
      credentials: Platform.OS === 'web' ? 'include' : 'omit',
      headers: { 'Content-Type': 'application/json', ...learnerHeaders() },
      signal: controller.signal,
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const value = await readJson(response);
    if (!response.ok)
      throw new Error(
        typeof value.detail === 'string' ? value.detail : 'Confira o código e tente novamente.',
      );
    return value;
  } catch (error) {
    if ((error as Error).name === 'AbortError' || error instanceof TypeError)
      throw new Error('Não foi possível conectar. Confira a internet e tente novamente.');
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
export const learnerSession = {
  async blocksAdultRestore() {
    return !!(await AsyncStorage.getItem(marker));
  },
  async restore(): Promise<LearnerIdentity | null> {
    if (Platform.OS === 'web' && (await AsyncStorage.getItem(marker)) !== 'active') return null;
    if (Platform.OS !== 'web') token = await SecureStore.getItemAsync(secureKey);
    if (Platform.OS !== 'web' && !token) return null;
    try {
      const value: LearnerIdentity = await request('/me');
      await AsyncStorage.setItem(marker, 'active');
      notify(value);
      return value;
    } catch {
      return null;
    }
  },
  async redeem(code: string) {
    await this.enter('/redeem', { code });
  },
  async login(username: string, password: string) {
    await this.enter('/login', { username, password });
  },
  async enter(path: string, body: object) {
    // A hand-off never leaves a valid adult credential in the student's browser/device.
    await betterAuthSession.logout();
    const result = await request(path, body);
    token = Platform.OS !== 'web' ? result.token : null;
    if (token) await SecureStore.setItemAsync(secureKey, token);
    await AsyncStorage.setItem(marker, 'active');
    notify({
      student: result.student,
      expires_at: result.expires_at,
      preferences: result.preferences,
    });
  },
  async exit() {
    try {
      await request('/logout', {});
    } finally {
      token = null;
      if (Platform.OS !== 'web') await SecureStore.deleteItemAsync(secureKey);
      await AsyncStorage.setItem(marker, 'login-required');
      notify(null);
    }
  },
  async clearForAdult() {
    if (Platform.OS === 'web' && (active || (await AsyncStorage.getItem(marker))))
      await request('/exit', {});
    token = null;
    if (Platform.OS !== 'web') await SecureStore.deleteItemAsync(secureKey);
    await AsyncStorage.removeItem(marker);
    notify(null);
  },
  async expire() {
    token = null;
    if (Platform.OS !== 'web') await SecureStore.deleteItemAsync(secureKey);
    await AsyncStorage.setItem(marker, 'login-required');
    notify(null);
  },
};

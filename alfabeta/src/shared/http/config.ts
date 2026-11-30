import { Platform } from 'react-native';
export const apiBase =
  process.env.EXPO_PUBLIC_API_URL ||
  (__DEV__ && Platform.OS === 'web' ? 'http://localhost:8100' : '');

import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const KEY = 'bovicontrol.session.v1';

export async function readToken(): Promise<string|null> {
  if (Platform.OS === 'web') return typeof window === 'undefined' ? null : window.sessionStorage.getItem(KEY);
  return SecureStore.getItemAsync(KEY);
}
export async function writeToken(token: string|null): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') return;
    if (token) window.sessionStorage.setItem(KEY,token);
    else window.sessionStorage.removeItem(KEY);
    return;
  }
  if (token) await SecureStore.setItemAsync(KEY,token);
  else await SecureStore.deleteItemAsync(KEY);
}

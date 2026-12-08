import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { StorageKeys } from '@/constants';
import { User, userFromJson } from '@/types/user';

/**
 * Token + cached user live in the platform Keychain/Keystore (`expo-secure-store`).
 * SecureStore has no web implementation, so web falls back to localStorage.
 * (The previous build called `localStorage` unconditionally, which does not
 * exist in React Native and crashed the app on the first screen.)
 */
const kv = {
  async get(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      try {
        return globalThis.localStorage?.getItem(key) ?? null;
      } catch {
        return null;
      }
    }
    return SecureStore.getItemAsync(key);
  },
  async set(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      try {
        globalThis.localStorage?.setItem(key, value);
      } catch {}
      return;
    }
    await SecureStore.setItemAsync(key, value);
  },
  async remove(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      try {
        globalThis.localStorage?.removeItem(key);
      } catch {}
      return;
    }
    await SecureStore.deleteItemAsync(key);
  },
};

export const storage = {
  saveToken: (token: string) => kv.set(StorageKeys.token, token),
  getToken: () => kv.get(StorageKeys.token),

  async saveUser(user: User) {
    await kv.set(StorageKeys.user, JSON.stringify(user));
  },

  async getUser(): Promise<User | null> {
    try {
      const raw = await kv.get(StorageKeys.user);
      return raw ? userFromJson(JSON.parse(raw)) : null;
    } catch {
      return null;
    }
  },

  async clearAll() {
    await kv.remove(StorageKeys.token);
    await kv.remove(StorageKeys.user);
  },

  async isLoggedIn(): Promise<boolean> {
    return (await kv.get(StorageKeys.token)) != null;
  },
};

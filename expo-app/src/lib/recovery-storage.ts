import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const key = 'taekwondo.passwordRecoveryUserId';
let writes = Promise.resolve();

export async function readRecoveryUserId(): Promise<string | null> {
  await writes;
  try {
    return Platform.OS === 'web' ? window.sessionStorage.getItem(key) : await AsyncStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeRecoveryUserId(userId: string | null): Promise<void> {
  // Keep a late write from restoring a marker after logout has removed it.
  writes = writes.then(async () => {
    try {
      if (Platform.OS === 'web') {
        if (userId) window.sessionStorage.setItem(key, userId);
        else window.sessionStorage.removeItem(key);
      } else if (userId) await AsyncStorage.setItem(key, userId);
      else await AsyncStorage.removeItem(key);
    } catch { /* The current in-memory recovery still works without persistence. */ }
  });
  return writes;
}

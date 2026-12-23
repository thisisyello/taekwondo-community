import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, processLock } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabase = url && key
  ? createClient(url, key, {
      auth: {
        ...(Platform.OS !== 'web' ? { storage: AsyncStorage, lock: processLock } : {}),
        persistSession: true,
        autoRefreshToken: true,
        // The callback route handles email tokens on both web and native.
        detectSessionInUrl: false,
      },
    })
  : null;

export function getSupabase() {
  if (!supabase) {
    throw new Error('로그인 연결 설정이 없습니다. 관리자에게 문의해주세요.');
  }

  return supabase;
}

// Public board reads must not wait for session initialization or token refresh.
const publicSupabase = url && key
  ? createClient(url, key, { accessToken: async () => null })
  : null;

export function getPublicSupabase() {
  if (!publicSupabase) throw new Error('게시판 연결 설정이 없습니다. 관리자에게 문의해주세요.');
  return publicSupabase;
}

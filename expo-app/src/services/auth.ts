import { getSupabase } from '@/lib/supabase';
import { getAuthErrorMessage } from '@/utils/auth-errors';

export async function signIn(email: string, password: string) {
  const { data, error } = await getSupabase().auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw new Error(getAuthErrorMessage(error));
  if (!data.session) throw new Error('로그인 정보를 확인하지 못했습니다. 다시 시도해주세요.');
}

export async function signOut() {
  const { error } = await getSupabase().auth.signOut({ scope: 'local' });
  if (error) throw new Error(getAuthErrorMessage(error));
}

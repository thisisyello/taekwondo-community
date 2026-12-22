import { createURL } from 'expo-linking';

import { getSupabase } from '@/lib/supabase';
import type { SignupFormValues } from '@/types/auth';
import { getAuthErrorMessage } from '@/utils/auth-errors';
import { getSignupErrors } from '@/utils/auth-validation';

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

export async function signUp(values: SignupFormValues) {
  const errors = getSignupErrors(values);
  const firstError = Object.values(errors).find(Boolean);
  if (firstError) throw new Error(firstError);

  const { data, error } = await getSupabase().auth.signUp({
    email: values.email.trim(),
    password: values.password,
    options: {
      emailRedirectTo: createURL('auth/callback'),
      data: {
        name: values.name.trim(),
        birth_date: values.birthDate,
        phone_number: values.phoneNumber.trim(),
        nickname: values.nickname.trim(),
      },
    },
  });
  if (error) throw new Error(getAuthErrorMessage(error));
  if (!data.user && !data.session) throw new Error('가입 결과를 확인하지 못했습니다. 다시 시도해주세요.');
  return { needsEmailConfirmation: !data.session };
}

export async function completeSignupCallback(accessToken: string, refreshToken: string) {
  const { data, error } = await getSupabase().auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });
  if (error || !data.session) throw new Error('이메일 인증을 확인하지 못했습니다. 다시 로그인해주세요.');
}

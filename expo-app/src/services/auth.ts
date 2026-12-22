import { createURL } from 'expo-linking';

import { getSupabase } from '@/lib/supabase';
import type { SignupFormValues } from '@/types/auth';
import { getAuthErrorMessage } from '@/utils/auth-errors';
import { getEmailError, getResetPasswordErrors, getSignupErrors } from '@/utils/auth-validation';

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

export async function requestPasswordReset(email: string) {
  const validation = getEmailError(email);
  if (validation) throw new Error(validation);
  const { error } = await getSupabase().auth.resetPasswordForEmail(email.trim(), {
    redirectTo: createURL('reset-password'),
  });
  if (error && error.code !== 'user_not_found') throw new Error(getAuthErrorMessage(error));
}

export async function completeRecoveryCallback(accessToken: string, refreshToken: string) {
  const { data, error } = await getSupabase().auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
  if (error || !data.session) throw new Error('재설정 링크를 확인하지 못했습니다. 메일을 다시 요청해주세요.');
  return data.session;
}

export async function resetPassword(password: string, passwordConfirm: string, recoveryUserId: string) {
  const errors = getResetPasswordErrors(password, passwordConfirm);
  const firstError = Object.values(errors).find(Boolean);
  if (firstError) throw new Error(firstError);
  const client = getSupabase();
  const { data: userData, error: userError } = await client.auth.getUser();
  const { data: sessionData, error: sessionError } = await client.auth.getSession();
  if (userError || sessionError || !recoveryUserId || userData.user?.id !== recoveryUserId || sessionData.session?.user.id !== recoveryUserId) {
    throw new Error('인증이 만료되었습니다. 재설정 메일을 다시 요청해주세요.');
  }
  const { error } = await client.auth.updateUser({ password });
  if (!error) return;
  if (error.code === 'same_password') throw new Error('기존 비밀번호와 다른 비밀번호를 입력해주세요.');
  if (['session_not_found', 'refresh_token_not_found', 'bad_jwt'].includes(error.code ?? '') || error.status === 401 || error.status === 403) {
    throw new Error('인증이 만료되었습니다. 재설정 메일을 다시 요청해주세요.');
  }
  throw new Error(getAuthErrorMessage(error));
}

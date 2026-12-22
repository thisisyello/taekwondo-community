import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

import { resetPassword, signOut } from '@/services/auth';
import { getResetPasswordErrors } from '@/utils/auth-validation';

export function useResetPasswordForm(recoveryUserId: string | null) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [touched, setTouched] = useState({ password: false, passwordConfirm: false });
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [hasChanged, setHasChanged] = useState(false);
  const lock = useRef(false);
  const logoutLock = useRef(false);
  const mounted = useRef(true);
  const errors = getResetPasswordErrors(password, passwordConfirm);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const finishReset = async () => {
    if (logoutLock.current) return;
    logoutLock.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await signOut();
      if (mounted.current) router.replace({ pathname: '/login', params: { notice: 'password-reset-complete' } });
    } catch {
      if (mounted.current) setSubmitError('비밀번호는 변경되었지만 로그아웃하지 못했습니다. 다시 시도해주세요.');
    } finally {
      logoutLock.current = false;
      if (mounted.current) setIsSubmitting(false);
    }
  };

  const submit = async () => {
    if (lock.current || logoutLock.current || hasChanged || !recoveryUserId) return;
    setHasSubmitted(true);
    if (errors.password || errors.passwordConfirm) return;
    lock.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await resetPassword(password, passwordConfirm, recoveryUserId);
      if (!mounted.current) return;
      setHasChanged(true);
      setPassword('');
      setPasswordConfirm('');
      await finishReset();
    } catch (cause) {
      if (mounted.current) setSubmitError(cause instanceof Error ? cause.message : '비밀번호를 변경하지 못했습니다. 다시 시도해주세요.');
    } finally {
      lock.current = false;
      if (mounted.current) setIsSubmitting(false);
    }
  };

  return {
    password, passwordConfirm, submit, finishReset, isSubmitting, submitError, hasChanged,
    passwordError: hasSubmitted || touched.password ? errors.password : undefined,
    confirmError: hasSubmitted || touched.passwordConfirm || passwordConfirm ? errors.passwordConfirm : undefined,
    changePassword: (value: string) => { setPassword(value); setSubmitError(null); },
    changeConfirm: (value: string) => { setPasswordConfirm(value); setSubmitError(null); },
    touchPassword: () => setTouched((previous) => ({ ...previous, password: true })),
    touchConfirm: () => setTouched((previous) => ({ ...previous, passwordConfirm: true })),
  };
}

import { useEffect, useRef, useState } from 'react';

import { signIn } from '@/services/auth';
import { getLoginErrors } from '@/utils/auth-validation';

export function useLoginForm(isAuthLoading: boolean) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({ email: false, password: false });
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const submissionLock = useRef(false);
  const mounted = useRef(true);
  const errors = getLoginErrors(email, password);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const changeEmail = (value: string) => {
    setEmail(value);
    setSubmitError(null);
  };
  const changePassword = (value: string) => {
    setPassword(value);
    setSubmitError(null);
  };
  const touchField = (field: 'email' | 'password') => {
    setTouched((previous) => ({ ...previous, [field]: true }));
  };
  const submit = async () => {
    if (isAuthLoading || submissionLock.current) return;
    setHasSubmitted(true);
    if (errors.email || errors.password) return;

    submissionLock.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await signIn(email, password);
      if (mounted.current) setPassword('');
    } catch (cause) {
      if (mounted.current) setSubmitError(cause instanceof Error ? cause.message : '로그인하지 못했습니다. 다시 시도해주세요.');
    } finally {
      submissionLock.current = false;
      if (mounted.current) setIsSubmitting(false);
    }
  };

  return {
    email, password, changeEmail, changePassword, touchField, submit,
    emailError: hasSubmitted || touched.email ? errors.email : undefined,
    passwordError: hasSubmitted || touched.password ? errors.password : undefined,
    isSubmitting, submitError,
  };
}

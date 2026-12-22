import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

import { requestPasswordReset } from '@/services/auth';
import { getEmailError } from '@/utils/auth-validation';

export function useForgotPasswordForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const lock = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const submit = async () => {
    if (lock.current) return;
    setTouched(true);
    if (getEmailError(email)) return;
    lock.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await requestPasswordReset(email);
      if (mounted.current) router.replace({ pathname: '/login', params: { notice: 'reset-email-sent' } });
    } catch (cause) {
      if (mounted.current) setSubmitError(cause instanceof Error ? cause.message : '메일을 요청하지 못했습니다. 다시 시도해주세요.');
    } finally {
      lock.current = false;
      if (mounted.current) setIsSubmitting(false);
    }
  };

  return {
    email, emailError: touched ? getEmailError(email) : undefined, isSubmitting, submitError, submit,
    changeEmail: (value: string) => { setEmail(value); setSubmitError(null); },
    touchEmail: () => setTouched(true),
  };
}

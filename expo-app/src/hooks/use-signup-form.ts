import { useEffect, useRef, useState } from 'react';

import { signUp } from '@/services/auth';
import type { SignupErrors, SignupField, SignupFormValues } from '@/types/auth';
import { getSignupErrors } from '@/utils/auth-validation';
import { formatBirthDate, formatMobilePhoneNumber } from '@/utils/signup-format';

export function useSignupForm(isAuthLoading: boolean) {
  const [values, setValues] = useState<SignupFormValues>({
    name: '', birthDate: '', phoneNumber: '', email: '', nickname: '', password: '', passwordConfirm: '',
  });
  const [touched, setTouched] = useState<Partial<Record<SignupField, boolean>>>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);
  const submissionLock = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const validation = getSignupErrors(values);
  const errors: SignupErrors = {};
  for (const field of Object.keys(validation) as SignupField[]) {
    if (hasSubmitted || touched[field] || (field === 'passwordConfirm' && values.passwordConfirm)) {
      errors[field] = validation[field];
    }
  }

  const changeField = (field: SignupField, value: string) => {
    const formatted = field === 'phoneNumber' ? formatMobilePhoneNumber(value)
      : field === 'birthDate' ? formatBirthDate(value) : value;
    setValues((previous) => ({ ...previous, [field]: formatted }));
    setSubmitError(null);
  };
  const touchField = (field: SignupField) => setTouched((previous) => ({ ...previous, [field]: true }));

  const submit = async () => {
    if (isAuthLoading || submissionLock.current || confirmationEmail) return;
    setHasSubmitted(true);
    if (Object.values(validation).some(Boolean)) return;

    submissionLock.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const result = await signUp(values);
      if (!mounted.current) return;
      setValues((previous) => ({ ...previous, password: '', passwordConfirm: '' }));
      if (result.needsEmailConfirmation) setConfirmationEmail(values.email.trim());
    } catch (cause) {
      if (mounted.current) setSubmitError(cause instanceof Error ? cause.message : '회원가입하지 못했습니다. 다시 시도해주세요.');
    } finally {
      submissionLock.current = false;
      if (mounted.current) setIsSubmitting(false);
    }
  };

  return { values, errors, changeField, touchField, submit, isSubmitting, submitError, confirmationEmail };
}

import { useState } from 'react';

import type { SignupErrors, SignupField, SignupFormValues } from '@/types/auth';
import { getSignupErrors } from '@/utils/auth-validation';
import { formatBirthDate, formatMobilePhoneNumber } from '@/utils/signup-format';

export function useSignupForm() {
  const [values, setValues] = useState<SignupFormValues>({
    name: '', birthDate: '', phoneNumber: '', email: '', nickname: '', password: '', passwordConfirm: '',
  });
  const [touched, setTouched] = useState<Partial<Record<SignupField, boolean>>>({});
  const validation = getSignupErrors(values);
  const errors: SignupErrors = {};
  for (const field of Object.keys(validation) as SignupField[]) {
    if (touched[field] || (field === 'passwordConfirm' && values.passwordConfirm)) {
      errors[field] = validation[field];
    }
  }

  const changeField = (field: SignupField, value: string) => {
    const formatted = field === 'phoneNumber' ? formatMobilePhoneNumber(value)
      : field === 'birthDate' ? formatBirthDate(value) : value;
    setValues((previous) => ({ ...previous, [field]: formatted }));
  };
  const touchField = (field: SignupField) => setTouched((previous) => ({ ...previous, [field]: true }));

  return { values, errors, changeField, touchField };
}

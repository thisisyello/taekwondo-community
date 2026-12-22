import type { SignupErrors, SignupFormValues } from '../types/auth';

export function getEmailError(email: string): string | undefined {
  if (!email.trim()) return '이메일을 입력해주세요.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return '올바른 이메일 주소를 입력해주세요.';
  }
}

export function getLoginErrors(email: string, password: string) {
  const errors: { email?: string; password?: string } = {};
  const emailError = getEmailError(email);
  if (emailError) errors.email = emailError;
  if (!password.trim()) errors.password = '비밀번호를 입력해주세요.';

  return errors;
}

export function getResetPasswordErrors(password: string, passwordConfirm: string) {
  const errors: { password?: string; passwordConfirm?: string } = {};
  if (!password.trim() || password.length < 8) errors.password = '비밀번호는 8자 이상 입력해주세요.';
  if (!passwordConfirm) errors.passwordConfirm = '비밀번호 확인을 입력해주세요.';
  else if (passwordConfirm !== password) errors.passwordConfirm = '비밀번호가 일치하지 않습니다.';
  return errors;
}

export function getSignupErrors(values: SignupFormValues, today = new Date()): SignupErrors {
  const errors: SignupErrors = { ...getLoginErrors(values.email, values.password) };
  if (!values.name.trim()) errors.name = '이름을 입력해주세요.';
  else if (values.name.trim().length > 80) errors.name = '이름은 80자 이내로 입력해주세요.';
  if (!values.nickname.trim()) errors.nickname = '공용 닉네임을 입력해주세요.';
  else if (values.nickname.trim().length > 30) errors.nickname = '공용 닉네임은 30자 이내로 입력해주세요.';

  // Match the existing member form; entering a phone number is not identity verification.
  if (!/^\+?[\d\s()-]+$/.test(values.phoneNumber.trim()) ||
      !/^\d{8,15}$/.test(values.phoneNumber.replace(/\D/g, ''))) {
    errors.phoneNumber = '올바른 전화번호를 입력해주세요.';
  }

  const date = new Date(`${values.birthDate}T00:00:00`);
  const limit = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.birthDate) || Number.isNaN(date.getTime()) ||
      date.getFullYear() !== Number(values.birthDate.slice(0, 4)) ||
      date.getMonth() + 1 !== Number(values.birthDate.slice(5, 7)) ||
      date.getDate() !== Number(values.birthDate.slice(8, 10)) || date > limit) {
    errors.birthDate = '올바른 생년월일을 입력해주세요.';
  }
  if (!values.password.trim() || values.password.length < 8) errors.password = '비밀번호는 8자 이상 입력해주세요.';
  if (!values.passwordConfirm) errors.passwordConfirm = '비밀번호 확인을 입력해주세요.';
  else if (values.passwordConfirm !== values.password) errors.passwordConfirm = '비밀번호가 일치하지 않습니다.';
  return errors;
}

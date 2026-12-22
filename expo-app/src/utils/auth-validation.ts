export function getLoginErrors(email: string, password: string) {
  const errors: { email?: string; password?: string } = {};

  if (!email.trim()) errors.email = '이메일을 입력해주세요.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = '올바른 이메일 주소를 입력해주세요.';
  }
  if (!password.trim()) errors.password = '비밀번호를 입력해주세요.';

  return errors;
}

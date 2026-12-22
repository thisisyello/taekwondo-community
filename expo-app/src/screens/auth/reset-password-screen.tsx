import { useState } from 'react';

import AuthField from '@/components/auth/auth-field';
import PasswordResetLayout, { PasswordResetAction } from '@/components/auth/password-reset-layout';
import { getResetPasswordErrors } from '@/utils/auth-validation';

export default function ResetPasswordScreen() {
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [touched, setTouched] = useState({ password: false, passwordConfirm: false });
  const errors = getResetPasswordErrors(password, passwordConfirm);

  return (
    <PasswordResetLayout title="새 비밀번호 설정" description="새로 사용할 비밀번호를 입력해주세요." testID="reset-password-screen">
      <AuthField
        id="new-password"
        label="새 비밀번호"
        placeholder="8자 이상"
        isPassword
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        textContentType="newPassword"
        value={password}
        onChangeText={setPassword}
        onBlur={() => setTouched((previous) => ({ ...previous, password: true }))}
        error={touched.password ? errors.password : undefined}
      />
      <AuthField
        id="new-password-confirm"
        label="새 비밀번호 확인"
        placeholder="비밀번호를 다시 입력해주세요"
        isPassword
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="done"
        value={passwordConfirm}
        onChangeText={setPasswordConfirm}
        onBlur={() => setTouched((previous) => ({ ...previous, passwordConfirm: true }))}
        onSubmitEditing={() => setTouched({ password: true, passwordConfirm: true })}
        error={touched.passwordConfirm || passwordConfirm ? errors.passwordConfirm : undefined}
        successMessage={passwordConfirm && !errors.passwordConfirm ? '비밀번호가 일치합니다.' : undefined}
      />
      <PasswordResetAction label="비밀번호 변경" />
    </PasswordResetLayout>
  );
}

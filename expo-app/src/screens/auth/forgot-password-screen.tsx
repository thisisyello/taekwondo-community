import { useState } from 'react';

import AuthField from '@/components/auth/auth-field';
import PasswordResetLayout, { PasswordResetAction } from '@/components/auth/password-reset-layout';
import { getEmailError } from '@/utils/auth-validation';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);

  return (
    <PasswordResetLayout title="비밀번호 재설정" description="가입한 이메일을 입력해주세요." testID="forgot-password-screen">
      <AuthField
        id="reset-email"
        label="이메일"
        placeholder="example@email.com"
        value={email}
        onChangeText={setEmail}
        onBlur={() => setTouched(true)}
        onSubmitEditing={() => setTouched(true)}
        error={touched ? getEmailError(email) : undefined}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="done"
      />
      <PasswordResetAction label="재설정 메일 보내기" />
    </PasswordResetLayout>
  );
}

import { Text, StyleSheet } from 'react-native';

import AuthField from '@/components/auth/auth-field';
import PasswordResetLayout, { PasswordResetAction } from '@/components/auth/password-reset-layout';
import { AuthColors } from '@/constants/auth-theme';
import { useForgotPasswordForm } from '@/hooks/use-forgot-password-form';

export default function ForgotPasswordScreen() {
  const { email, emailError, changeEmail, touchEmail, submit, isSubmitting, submitError } = useForgotPasswordForm();

  return (
    <PasswordResetLayout title="비밀번호 재설정" description="가입한 이메일을 입력해주세요." testID="forgot-password-screen" isBusy={isSubmitting}>
      <AuthField
        id="reset-email"
        label="이메일"
        placeholder="example@email.com"
        value={email}
        onChangeText={changeEmail}
        onBlur={touchEmail}
        onSubmitEditing={() => void submit()}
        editable={!isSubmitting}
        error={emailError}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="done"
      />
      {submitError && <Text role="alert" style={styles.error}>{submitError}</Text>}
      <PasswordResetAction label={isSubmitting ? '메일 요청 중…' : '재설정 메일 보내기'} disabled={isSubmitting} busy={isSubmitting} onPress={() => void submit()} />
    </PasswordResetLayout>
  );
}

const styles = StyleSheet.create({
  error: { color: AuthColors.error, fontSize: 14, lineHeight: 22 },
});

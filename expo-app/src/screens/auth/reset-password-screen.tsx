import { Link } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';

import AuthField from '@/components/auth/auth-field';
import PasswordResetLayout, { PasswordResetAction } from '@/components/auth/password-reset-layout';
import { AuthColors } from '@/constants/auth-theme';
import { useRecoverySession } from '@/hooks/use-recovery-session';
import { useResetPasswordForm } from '@/hooks/use-reset-password-form';

export default function ResetPasswordScreen() {
  const { recoveryUserId, isPending } = useRecoverySession();
  const {
    password, passwordConfirm, changePassword, changeConfirm, touchPassword, touchConfirm,
    passwordError, confirmError, isSubmitting, submitError, hasChanged, submit, finishReset,
  } = useResetPasswordForm(recoveryUserId);

  if (hasChanged) {
    return (
      <PasswordResetLayout title="비밀번호 변경 완료" description="새 비밀번호로 다시 로그인해주세요." testID="reset-password-screen" showLoginLink={false}>
        {submitError && <Text role="alert" style={styles.error}>{submitError}</Text>}
        <PasswordResetAction label={isSubmitting ? '로그아웃 중…' : '로그아웃 후 로그인'} disabled={isSubmitting} busy={isSubmitting} onPress={() => void finishReset()} />
      </PasswordResetLayout>
    );
  }
  if (isPending) {
    return (
      <PasswordResetLayout title="재설정 링크 확인 중" description="잠시만 기다려주세요." testID="reset-password-screen" showLoginLink={false}>
        <ActivityIndicator color={AuthColors.primary} accessibilityLabel="재설정 링크 확인 중" />
      </PasswordResetLayout>
    );
  }
  if (!recoveryUserId) {
    return (
      <PasswordResetLayout title="유효하지 않은 재설정 링크" description="링크가 만료되었거나 인증을 확인할 수 없습니다. 재설정 메일을 다시 요청해주세요." testID="reset-password-screen">
        <Link href="/forgot-password" replace style={styles.link}>재설정 메일 다시 요청</Link>
      </PasswordResetLayout>
    );
  }

  return (
    <PasswordResetLayout title="새 비밀번호 설정" description="새로 사용할 비밀번호를 입력해주세요." testID="reset-password-screen" isBusy={isSubmitting}>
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
        onChangeText={changePassword}
        onBlur={touchPassword}
        editable={!isSubmitting}
        error={passwordError}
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
        onChangeText={changeConfirm}
        onBlur={touchConfirm}
        onSubmitEditing={() => void submit()}
        editable={!isSubmitting}
        error={confirmError}
        successMessage={passwordConfirm && !confirmError ? '비밀번호가 일치합니다.' : undefined}
      />
      {submitError && <Text role="alert" style={styles.error}>{submitError}</Text>}
      <PasswordResetAction label={isSubmitting ? '비밀번호 변경 중…' : '비밀번호 변경'} disabled={isSubmitting} busy={isSubmitting} onPress={() => void submit()} />
    </PasswordResetLayout>
  );
}

const styles = StyleSheet.create({
  error: { color: AuthColors.error, fontSize: 14, lineHeight: 22 },
  link: { color: AuthColors.primary, fontSize: 14, lineHeight: 22, fontWeight: '600', paddingVertical: 12 },
});

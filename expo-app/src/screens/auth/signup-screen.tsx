import { Link, Redirect } from 'expo-router';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AuthField from '@/components/auth/auth-field';
import { AuthColors as colors } from '@/constants/auth-theme';
import { useAuthSession } from '@/hooks/use-auth-session';
import { useSignupForm } from '@/hooks/use-signup-form';
import type { SignupField } from '@/types/auth';

export default function SignupScreen() {
  const { session, isLoading, isRecovering, recoveryUserId } = useAuthSession();
  const { values, errors, changeField, touchField, submit, isSubmitting, submitError, confirmationEmail } = useSignupForm(isLoading || isRecovering);
  const isBusy = isLoading || isSubmitting || isRecovering;
  const fieldProps = (field: SignupField) => ({
    id: `signup-${field}`,
    value: values[field],
    error: errors[field],
    editable: !isBusy,
    onChangeText: (value: string) => changeField(field, value),
    onBlur: () => touchField(field),
  });

  if (!isLoading && session && !isRecovering) return <Redirect href={recoveryUserId ? '/reset-password' : '/'} />;

  if (confirmationEmail) {
    return (
      <SafeAreaView style={styles.screen}>
        <ScrollView contentContainerStyle={[styles.scrollContent, styles.confirmationContent]}>
          <View style={styles.content}>
            <Text role="heading" aria-level={1} style={styles.title}>이메일 인증을 완료해주세요</Text>
            <Text style={styles.confirmationEmail}>{confirmationEmail}</Text>
            <Text style={styles.muted}>메일의 인증 링크를 눌러 가입을 완료해주세요. 메일이 보이지 않으면 스팸함도 확인해주세요.</Text>
            <Link href="/login" replace style={styles.confirmationLink}>로그인으로 돌아가기</Link>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView testID="signup-screen" style={styles.screen}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" contentInsetAdjustmentBehavior="automatic">
          <View style={styles.content}>
            <View style={styles.heading}>
              <Text style={styles.brand}>태권도 커뮤니티</Text>
              <Text role="heading" aria-level={1} style={styles.title}>회원가입</Text>
            </View>
            <View style={styles.section}>
              <Text role="heading" aria-level={2} style={styles.sectionTitle}>개인정보</Text>
              <AuthField {...fieldProps('name')} label="이름" placeholder="이름을 입력해주세요" autoComplete="name" textContentType="name" maxLength={80} />
              <AuthField {...fieldProps('birthDate')} label="생년월일" placeholder="1990-01-01" keyboardType="number-pad" autoComplete="birthdate-full" maxLength={10} />
              <AuthField {...fieldProps('phoneNumber')} label="휴대전화 번호" placeholder="010-1234-5678" keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" maxLength={13} />
            </View>
            <View style={[styles.section, styles.accountSection]}>
              <Text role="heading" aria-level={2} style={styles.sectionTitle}>계정정보</Text>
              <AuthField {...fieldProps('email')} label="이메일" placeholder="example@email.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress" />
              <AuthField {...fieldProps('nickname')} label="공용 닉네임" placeholder="공용 닉네임을 입력해주세요" autoComplete="nickname" maxLength={30} />
              <AuthField {...fieldProps('password')} label="비밀번호" placeholder="8자 이상" isPassword autoCapitalize="none" autoCorrect={false} autoComplete="new-password" textContentType="newPassword" />
              <AuthField
                {...fieldProps('passwordConfirm')}
                label="비밀번호 확인"
                placeholder="비밀번호를 다시 입력해주세요"
                isPassword
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                successMessage={values.passwordConfirm && values.password === values.passwordConfirm ? '비밀번호가 일치합니다.' : undefined}
              />
            </View>
            {submitError && <Text role="alert" style={styles.submitError}>{submitError}</Text>}
            <Pressable
              disabled={isBusy}
              accessibilityRole="button"
              accessibilityLabel="회원가입"
              accessibilityState={{ disabled: isBusy, busy: isBusy }}
              onPress={() => void submit()}
              style={({ pressed }) => [styles.signupButton, isBusy && styles.disabled, pressed && styles.pressed]}>
              <Text style={styles.buttonText}>{isLoading ? '로그인 확인 중…' : isSubmitting ? '가입 요청 중…' : '회원가입'}</Text>
            </Pressable>
            <View style={styles.loginRow}>
              <Text style={styles.muted}>이미 계정이 있으신가요?</Text>
              <Link href="/login" replace asChild>
                <Pressable disabled={isBusy} accessibilityRole="link" accessibilityState={{ disabled: isBusy }} style={styles.loginLink}>
                  <Text style={styles.loginText}>로그인</Text>
                </Pressable>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingVertical: 32 },
  content: { width: '100%', maxWidth: 440, alignSelf: 'center' },
  heading: { gap: 12, marginBottom: 32 },
  brand: { color: colors.primary, fontSize: 26, lineHeight: 36, fontWeight: '800', flexShrink: 1 },
  title: { color: colors.text, fontSize: 20, lineHeight: 28, fontWeight: '600' },
  section: { gap: 20 },
  sectionTitle: { color: colors.primary, fontSize: 16, lineHeight: 24, fontWeight: '700' },
  accountSection: { marginTop: 28, paddingTop: 28, borderTopWidth: 1, borderTopColor: colors.border },
  signupButton: { minHeight: 52, marginTop: 28, borderRadius: 8, paddingHorizontal: 16, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary },
  disabled: { opacity: 0.55 },
  pressed: { opacity: 0.7 },
  submitError: { color: colors.error, fontSize: 14, lineHeight: 22, marginTop: 16 },
  confirmationContent: { justifyContent: 'center' },
  confirmationEmail: { color: colors.primary, fontSize: 16, lineHeight: 24, fontWeight: '600', marginVertical: 20 },
  confirmationLink: { color: colors.primary, fontSize: 14, lineHeight: 22, fontWeight: '600', paddingVertical: 16, marginTop: 12 },
  buttonText: { color: '#ffffff', fontSize: 16, lineHeight: 24, fontWeight: '700' },
  loginRow: { marginTop: 16, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 4 },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 22 },
  loginLink: { minHeight: 44, paddingHorizontal: 6, paddingVertical: 11 },
  loginText: { color: colors.primary, fontSize: 14, lineHeight: 22, fontWeight: '600' },
});

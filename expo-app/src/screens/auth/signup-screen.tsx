import { Link, Redirect } from 'expo-router';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AuthField from '@/components/auth/auth-field';
import { AuthColors as colors } from '@/constants/auth-theme';
import { useAuthSession } from '@/hooks/use-auth-session';
import { useSignupForm } from '@/hooks/use-signup-form';
import type { SignupField } from '@/types/auth';

export default function SignupScreen() {
  const { session, isLoading } = useAuthSession();
  const { values, errors, changeField, touchField } = useSignupForm();
  const fieldProps = (field: SignupField) => ({
    id: `signup-${field}`,
    value: values[field],
    error: errors[field],
    editable: !isLoading,
    onChangeText: (value: string) => changeField(field, value),
    onBlur: () => touchField(field),
  });

  if (!isLoading && session) return <Redirect href="/" />;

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
            <Pressable disabled accessibilityRole="button" accessibilityLabel="회원가입" accessibilityState={{ disabled: true }} style={styles.signupButton}>
              <Text style={styles.buttonText}>회원가입</Text>
            </Pressable>
            <View style={styles.loginRow}>
              <Text style={styles.muted}>이미 계정이 있으신가요?</Text>
              <Link href="/login" replace style={styles.loginLink}>로그인</Link>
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
  signupButton: { minHeight: 52, marginTop: 28, borderRadius: 8, paddingHorizontal: 16, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, opacity: 0.55 },
  buttonText: { color: '#ffffff', fontSize: 16, lineHeight: 24, fontWeight: '700' },
  loginRow: { marginTop: 16, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 4 },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 22 },
  loginLink: { minHeight: 44, paddingHorizontal: 6, paddingVertical: 11, color: colors.primary, fontSize: 14, lineHeight: 22, fontWeight: '600' },
});

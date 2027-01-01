import { SymbolView } from 'expo-symbols';
import { Link, Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuthSession } from '@/hooks/use-auth-session';
import { useLoginForm } from '@/hooks/use-login-form';
import { AuthColors as colors } from '@/constants/auth-theme';
import { isPostId } from '@/utils/board-data';
import { BOARD_LABELS, type BoardType } from '@/types/board';

export default function LoginScreen() {
  const { session, isLoading: isAuthLoading, isRecovering, recoveryUserId } = useAuthSession();
  const { notice, postId, action, board } = useLocalSearchParams<{ notice?: string; postId?: string | string[]; action?: string | string[]; board?: string | string[] }>();
  const noticeMessage = notice === 'reset-email-sent' ? '비밀번호 재설정 메일을 보냈습니다. 메일함과 스팸함을 확인해주세요.'
    : notice === 'password-reset-complete' ? '비밀번호가 변경되었습니다. 새 비밀번호로 로그인해주세요.' : null;
  const {
    email, password, changeEmail, changePassword, touchField,
    emailError, passwordError, isSubmitting, submitError, submit,
  } = useLoginForm(isAuthLoading || isRecovering);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(null);
  const isBusy = isAuthLoading || isSubmitting || isRecovering;

  if (!isAuthLoading && session && !isRecovering) {
    if (recoveryUserId) return <Redirect href="/reset-password" />;
    if (action === 'write') return <ReturnToEditor board={typeof board === 'string' && Object.hasOwn(BOARD_LABELS, board) ? board as BoardType : 'free'} />;
    if (action === 'edit' && typeof postId === 'string' && isPostId(postId)) return <ReturnToEditor postId={postId} />;
    if (typeof postId === 'string' && isPostId(postId)) return <ReturnToPost postId={postId} />;
    return <Redirect href="/" />;
  }

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          contentInsetAdjustmentBehavior="automatic">
          <View style={styles.content}>
            <View style={styles.heading}>
              <Text style={styles.brand}>태권도 커뮤니티</Text>
              <Text role="heading" aria-level={1} style={styles.title}>로그인</Text>
              {noticeMessage && <Text role="status" style={styles.notice}>{noticeMessage}</Text>}
            </View>

            <View style={styles.fields}>
              <View style={styles.field}>
                <Text nativeID="login-email-label" style={styles.label}>이메일</Text>
                <TextInput
                  accessibilityLabel="이메일"
                  aria-labelledby="login-email-label"
                  aria-describedby={emailError ? 'login-email-error' : undefined}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="username"
                  keyboardType="email-address"
                  textContentType="username"
                  returnKeyType="next"
                  placeholder="example@email.com"
                  placeholderTextColor={colors.muted}
                  value={email}
                  editable={!isBusy}
                  onChangeText={changeEmail}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => {
                    setFocusedField(null);
                    touchField('email');
                  }}
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  style={[
                    styles.input,
                    focusedField === 'email' && styles.focusedInput,
                    Boolean(emailError) && styles.invalidInput,
                  ]}
                />
                {emailError && <Text nativeID="login-email-error" role="alert" style={styles.error}>{emailError}</Text>}
              </View>

              <View style={styles.field}>
                <Text nativeID="login-password-label" style={styles.label}>비밀번호</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    ref={passwordRef}
                    accessibilityLabel="비밀번호"
                    aria-labelledby="login-password-label"
                    aria-describedby={passwordError ? 'login-password-error' : undefined}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="current-password"
                    textContentType="password"
                    secureTextEntry={!isPasswordVisible}
                    returnKeyType="done"
                    placeholder="비밀번호를 입력해주세요"
                    placeholderTextColor={colors.muted}
                    value={password}
                    editable={!isBusy}
                    onChangeText={changePassword}
                    onSubmitEditing={() => void submit()}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => {
                      setFocusedField(null);
                      touchField('password');
                    }}
                    style={[
                      styles.input,
                      styles.passwordInput,
                      focusedField === 'password' && styles.focusedInput,
                      Boolean(passwordError) && styles.invalidInput,
                    ]}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={isPasswordVisible ? '비밀번호 숨기기' : '비밀번호 보기'}
                    disabled={isBusy}
                    accessibilityState={{ selected: isPasswordVisible, disabled: isBusy }}
                    onPress={() => setIsPasswordVisible((previous) => !previous)}
                    style={({ pressed }) => [styles.visibilityButton, pressed && styles.pressed]}>
                    <SymbolView
                      name={{
                        ios: isPasswordVisible ? 'eye.slash' : 'eye',
                        android: isPasswordVisible ? 'visibility_off' : 'visibility',
                        web: isPasswordVisible ? 'visibility_off' : 'visibility',
                      }}
                      size={22}
                      tintColor={colors.muted}
                    />
                  </Pressable>
                </View>
                {passwordError && <Text nativeID="login-password-error" role="alert" style={styles.error}>{passwordError}</Text>}
              </View>
            </View>

            {submitError && <Text role="alert" style={[styles.error, styles.submitError]}>{submitError}</Text>}
            <Pressable
              disabled={isBusy}
              accessibilityRole="button"
              accessibilityLabel="로그인"
              accessibilityState={{ disabled: isBusy, busy: isBusy }}
              onPress={() => void submit()}
              style={({ pressed }) => [styles.loginButton, isBusy && styles.disabledButton, pressed && styles.pressed]}>
              <Text style={styles.loginButtonText}>{isAuthLoading ? '로그인 확인 중…' : isSubmitting ? '로그인 중…' : '로그인'}</Text>
            </Pressable>
            <View style={styles.links}>
              <Link href="/forgot-password" asChild>
                <Pressable disabled={isBusy} accessibilityRole="link" accessibilityState={{ disabled: isBusy }} style={styles.textButton}>
                  <Text style={styles.resetText}>비밀번호를 잊으셨나요?</Text>
                </Pressable>
              </Link>
              <View style={styles.signupRow}>
                <Text style={styles.resetText}>계정이 없으신가요?</Text>
                <Link href="/signup" asChild>
                  <Pressable disabled={isBusy} accessibilityRole="link" accessibilityState={{ disabled: isBusy }} style={styles.textButton}>
                    <Text style={styles.signupText}>회원가입</Text>
                  </Pressable>
                </Link>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function ReturnToEditor({ postId, board = 'free' }: { postId?: string; board?: BoardType }) {
  const router = useRouter();
  useEffect(() => {
    if (postId) router.dismissTo({ pathname: '/posts/[id]/edit', params: { id: postId } });
    else router.dismissTo({ pathname: '/posts/new', params: { board } });
  }, [postId, board, router]);
  return null;
}

function ReturnToPost({ postId }: { postId: string }) {
  const router = useRouter();
  useEffect(() => { router.dismissTo({ pathname: '/posts/[id]', params: { id: postId } }); }, [postId, router]);
  return null;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 32 },
  content: { width: '100%', maxWidth: 440, alignSelf: 'center' },
  heading: { marginBottom: 32, gap: 12 },
  brand: { fontSize: 26, lineHeight: 36, fontWeight: '800', color: colors.primary, flexShrink: 1 },
  title: { fontSize: 20, lineHeight: 28, fontWeight: '600', color: colors.text },
  notice: { fontSize: 14, lineHeight: 22, color: colors.primary },
  fields: { gap: 20 },
  field: { gap: 8 },
  label: { color: colors.text, fontSize: 14, lineHeight: 20, fontWeight: '600' },
  input: { height: 52, width: '100%', borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 14, backgroundColor: colors.surface, color: colors.text, fontSize: 16 },
  focusedInput: { borderColor: colors.primary },
  invalidInput: { borderColor: colors.error },
  passwordContainer: { position: 'relative' },
  passwordInput: { paddingRight: 56 },
  visibilityButton: { position: 'absolute', right: 4, top: 4, height: 44, width: 44, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  error: { color: colors.error, fontSize: 12, lineHeight: 18 },
  submitError: { marginTop: 16 },
  loginButton: { minHeight: 52, marginTop: 28, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 8, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  disabledButton: { opacity: 0.55 },
  loginButtonText: { color: '#ffffff', fontSize: 16, lineHeight: 24, fontWeight: '700' },
  links: { marginTop: 12, alignItems: 'center', gap: 4 },
  textButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 },
  resetText: { color: colors.muted, fontSize: 14, lineHeight: 22, flexShrink: 1 },
  signupRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: 4 },
  signupText: { color: colors.primary, fontSize: 14, lineHeight: 22, fontWeight: '600' },
});

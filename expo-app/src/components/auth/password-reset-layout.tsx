import { Link } from 'expo-router';
import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthColors as colors } from '@/constants/auth-theme';

type PasswordResetLayoutProps = PropsWithChildren<{
  title: string;
  description: string;
  testID: string;
  isBusy?: boolean;
  showLoginLink?: boolean;
}>;

export default function PasswordResetLayout({ title, description, testID, children, isBusy = false, showLoginLink = true }: PasswordResetLayoutProps) {
  return (
    <SafeAreaView testID={testID} style={styles.screen}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" contentInsetAdjustmentBehavior="automatic">
          <View style={styles.content}>
            <Text role="heading" aria-level={1} style={styles.title}>{title}</Text>
            <Text style={styles.description}>{description}</Text>
            <View style={styles.fields}>{children}</View>
            {showLoginLink && <Link href="/login" replace asChild>
              <Pressable disabled={isBusy} accessibilityRole="link" accessibilityState={{ disabled: isBusy }} style={styles.loginLink}>
                <Text style={styles.linkText}>로그인으로 돌아가기</Text>
              </Pressable>
            </Link>}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function PasswordResetAction({ label, disabled = false, busy = false, onPress }: { label: string; disabled?: boolean; busy?: boolean; onPress: () => void }) {
  return (
    <Pressable disabled={disabled} onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled, busy }} style={({ pressed }) => [styles.button, disabled && styles.disabled, pressed && styles.pressed]}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 32 },
  content: { width: '100%', maxWidth: 440, alignSelf: 'center' },
  title: { color: colors.text, fontSize: 24, lineHeight: 34, fontWeight: '700' },
  description: { color: colors.muted, fontSize: 14, lineHeight: 22, marginTop: 12 },
  fields: { marginTop: 28, gap: 20 },
  button: { minHeight: 52, marginTop: 8, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary },
  disabled: { opacity: 0.55 },
  pressed: { opacity: 0.7 },
  buttonText: { color: '#ffffff', fontSize: 16, lineHeight: 24, fontWeight: '700' },
  loginLink: { minHeight: 44, alignSelf: 'center', marginTop: 16, paddingVertical: 11, paddingHorizontal: 6 },
  linkText: { color: colors.primary, fontSize: 14, lineHeight: 22, fontWeight: '600' },
});

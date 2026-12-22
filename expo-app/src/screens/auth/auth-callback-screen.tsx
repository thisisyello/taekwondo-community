import { Link, Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthColors as colors } from '@/constants/auth-theme';
import { useAuthSession } from '@/hooks/use-auth-session';
import { completeSignupCallback } from '@/services/auth';
import { parseSignupCallback } from '@/utils/auth-callback';

export default function AuthCallbackScreen() {
  const { '#': hash, access_token, refresh_token, error, error_code, error_description, type } = useLocalSearchParams();
  const callback = useMemo(() => parseSignupCallback({ '#': hash, access_token, refresh_token, error, error_code, error_description, type }),
    [hash, access_token, refresh_token, error, error_code, error_description, type]);
  const { isLoading } = useAuthSession();
  const request = useRef<{ source: typeof callback; promise: Promise<void> } | null>(null);
  const [result, setResult] = useState<{ source: typeof callback; success: boolean } | null>(null);

  useEffect(() => {
    if (callback.kind !== 'tokens') return;
    let active = true;
    // Reuse the request when React replays the effect during development.
    if (request.current?.source !== callback) {
      request.current = { source: callback, promise: completeSignupCallback(callback.accessToken, callback.refreshToken) };
    }
    request.current.promise.then(() => {
      if (active) setResult({ source: callback, success: true });
    }).catch(() => {
      if (active) setResult({ source: callback, success: false });
    });
    return () => { active = false; };
  }, [callback]);

  if (result?.source === callback && result.success) return <Redirect href="/" />;
  const isPending = isLoading || (callback.kind === 'tokens' && result?.source !== callback);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        {isPending ? (
          <>
            <ActivityIndicator color={colors.primary} accessibilityLabel="이메일 인증 확인 중" />
            <Text role="status" style={styles.text}>이메일 인증을 확인하고 있습니다.</Text>
          </>
        ) : (
          <>
            <Text role="heading" aria-level={1} style={styles.title}>인증 링크를 확인할 수 없습니다</Text>
            <Text role="alert" style={styles.text}>링크가 만료되었거나 유효하지 않습니다. 이미 인증했다면 로그인해주세요.</Text>
            <Link href="/login" replace style={styles.link}>로그인으로 돌아가기</Link>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 32 },
  content: { width: '100%', maxWidth: 440, alignSelf: 'center', gap: 20 },
  title: { color: colors.text, fontSize: 20, lineHeight: 28, fontWeight: '600' },
  text: { color: colors.muted, fontSize: 14, lineHeight: 22 },
  link: { color: colors.primary, fontSize: 14, lineHeight: 22, paddingVertical: 12, fontWeight: '600' },
});

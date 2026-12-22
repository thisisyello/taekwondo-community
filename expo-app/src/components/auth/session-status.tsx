import { Link } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AuthColors } from '@/constants/auth-theme';
import { useAuthSession } from '@/hooks/use-auth-session';
import { signOut } from '@/services/auth';

export default function SessionStatus({ onNavigate }: { onNavigate?: () => void } = {}) {
  const { session, isLoading } = useAuthSession();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lock = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const logout = async () => {
    if (lock.current) return;
    lock.current = true;
    setIsLoggingOut(true);
    setError(null);
    try {
      await signOut();
    } catch (cause) {
      if (mounted.current) setError(cause instanceof Error ? cause.message : '로그아웃하지 못했습니다.');
    } finally {
      lock.current = false;
      if (mounted.current) setIsLoggingOut(false);
    }
  };

  if (isLoading) return <ActivityIndicator accessibilityLabel="로그인 정보 확인 중" />;
  if (!session) return <Link href="/login" onPress={onNavigate} style={styles.action}><ThemedText type="linkPrimary">로그인</ThemedText></Link>;

  return (
    <View style={styles.container}>
      <ThemedText type="small" numberOfLines={1} style={styles.email}>{session.user.email}</ThemedText>
      {error && <Text role="alert" style={styles.error}>{error}</Text>}
      <Pressable accessibilityRole="button" disabled={isLoggingOut} onPress={() => void logout()} style={styles.action}>
        <ThemedText type="linkPrimary">{isLoggingOut ? '로그아웃 중…' : '로그아웃'}</ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', alignItems: 'center', gap: 4 },
  action: { minHeight: 44, paddingHorizontal: 16, paddingVertical: 8 },
  error: { color: '#d32335', fontSize: 14, lineHeight: 20 },
  email: { color: AuthColors.text },
});

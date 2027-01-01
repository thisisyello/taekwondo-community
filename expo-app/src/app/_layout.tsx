import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { useSupabaseAuthLifecycle } from '@/hooks/use-supabase-auth-lifecycle';
import AuthProvider from '@/providers/auth-provider';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useSupabaseAuthLifecycle();
  const colorScheme = useColorScheme();
  return (
    <AuthProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <AnimatedSplashOverlay />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="search" options={{ title: '검색' }} />
          <Stack.Screen name="posts/[id]" options={{ title: '게시글' }} />
          <Stack.Screen name="posts/new" options={{ title: '글쓰기' }} />
          <Stack.Screen name="posts/[id]/edit" options={{ title: '게시글 수정' }} />
          <Stack.Screen name="login" options={{ title: '로그인' }} />
          <Stack.Screen name="signup" options={{ title: '회원가입' }} />
          <Stack.Screen name="forgot-password" options={{ title: '비밀번호 재설정' }} />
          <Stack.Screen name="reset-password" options={{ title: '새 비밀번호 설정' }} />
          <Stack.Screen name="auth/callback" options={{ title: '이메일 인증' }} />
        </Stack>
      </ThemeProvider>
    </AuthProvider>
  );
}

import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthColors as colors } from '@/constants/auth-theme';

export default function BoardError({ message, onRetry, more = false }: { message: string; onRetry: () => void; more?: boolean }) {
  return (
    <View style={styles.container}>
      <View role="alert">
        {more && <Text style={styles.title}>추가 게시글을 불러오지 못했습니다.</Text>}
        <Text style={styles.message}>{message}</Text>
      </View>
      <Pressable accessibilityRole="button" onPress={onRetry} style={({ pressed }) => [styles.retry, pressed && styles.pressed]}>
        <SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={18} tintColor={colors.primary} />
        <Text style={styles.label}>{more ? '다시 불러오기' : '다시 시도'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingVertical: 24, alignItems: 'center', gap: 12 },
  title: { color: colors.error, fontSize: 14, lineHeight: 22, fontWeight: '700', textAlign: 'center', marginBottom: 4 },
  message: { color: colors.error, fontSize: 14, lineHeight: 22, textAlign: 'center' },
  retry: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, borderWidth: 1, borderColor: colors.border, borderRadius: 6, backgroundColor: colors.surface },
  label: { fontSize: 14, lineHeight: 22, fontWeight: '600', color: colors.primary },
  pressed: { opacity: 0.6 },
});

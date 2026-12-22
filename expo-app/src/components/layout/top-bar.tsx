import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthColors as colors } from '@/constants/auth-theme';

export default function TopBar() {
  return (
    <View style={styles.bar}>
      <View style={styles.content}>
        <Text role="heading" aria-level={1} numberOfLines={1} style={styles.title}>태권도 커뮤니티</Text>
        <Pressable disabled accessibilityRole="button" accessibilityLabel="검색 (이전 예정)" accessibilityState={{ disabled: true }} style={styles.search}>
          <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={23} tintColor={colors.muted} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  content: { width: '100%', maxWidth: 768, alignSelf: 'center', minHeight: 56, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { fontSize: 18, lineHeight: 26, fontWeight: '800', color: colors.text, flex: 1 },
  search: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});

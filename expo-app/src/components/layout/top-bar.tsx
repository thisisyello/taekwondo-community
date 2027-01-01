import { Link } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthColors as colors } from '@/constants/auth-theme';

type TopBarProps = { title?: string; showSearchButton?: boolean; onBack?: () => void };

export default function TopBar({ title = '태권도 커뮤니티', showSearchButton = true, onBack }: TopBarProps) {
  return (
    <View style={styles.bar}>
      <View style={styles.content}>
        {onBack && <Pressable accessibilityRole="button" accessibilityLabel="뒤로가기" onPress={onBack} style={styles.search}>
          <SymbolView name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }} size={23} tintColor={colors.primary} />
        </Pressable>}
        <Text role="heading" aria-level={1} numberOfLines={1} style={styles.title}>{title}</Text>
        {showSearchButton && <Link href="/search" asChild><Pressable accessibilityRole="link" accessibilityLabel="검색" style={styles.search}>
          <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={23} tintColor={colors.muted} />
        </Pressable></Link>}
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

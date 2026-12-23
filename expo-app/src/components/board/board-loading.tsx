import { StyleSheet, View } from 'react-native';

import { AuthColors as colors } from '@/constants/auth-theme';

export default function BoardLoading({ more = false }: { more?: boolean }) {
  return (
    <View testID={more ? 'board-loading-more' : 'board-loading'} accessibilityRole="progressbar" accessibilityLabel={more ? '추가 게시글 불러오는 중' : '게시글 불러오는 중'} accessibilityState={{ busy: true }} style={styles.list}>
      {Array.from({ length: more ? 2 : 5 }, (_, index) => (
        <View key={index} style={styles.card} accessible={false}>
          <View style={[styles.line, styles.category]} />
          <View style={[styles.line, styles.title]} />
          <View style={styles.line} />
          <View style={[styles.line, styles.preview]} />
          <View style={[styles.line, styles.meta]} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { width: '100%', gap: 12, paddingHorizontal: 16 },
  card: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: 16, backgroundColor: colors.surface, gap: 12 },
  line: { height: 12, width: '100%', backgroundColor: '#edeef3', borderRadius: 4 },
  category: { width: 64, height: 10 },
  title: { width: '80%', height: 18 },
  preview: { width: '60%' },
  meta: { width: '45%', marginTop: 4 },
});

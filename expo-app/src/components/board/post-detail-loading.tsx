import { StyleSheet, View } from 'react-native';

export default function PostDetailLoading() {
  return (
    <View testID="post-detail-loading" accessibilityRole="progressbar" accessibilityLabel="게시글 불러오는 중" accessibilityState={{ busy: true }} style={styles.container}>
      <View style={[styles.line, styles.category]} />
      <View style={[styles.line, styles.title]} />
      <View style={[styles.line, styles.meta]} />
      <View style={styles.body}>
        {Array.from({ length: 6 }, (_, index) => <View key={index} style={styles.line} />)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 16 },
  line: { height: 14, backgroundColor: '#edeef3', borderRadius: 4 },
  category: { width: 72, height: 12 },
  title: { width: '85%', height: 28 },
  meta: { width: '55%', height: 12 },
  body: { gap: 18, marginTop: 24 },
});

import { SymbolView } from 'expo-symbols';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthColors as colors } from '@/constants/auth-theme';
import { BOARD_LABELS, type Post } from '@/types/board';
import { formatDate } from '@/utils/date';

export default function PostItem({ post }: { post: Post }) {
  return (
    <Link href={{ pathname: '/posts/[id]', params: { id: post.id } }} asChild>
      <Pressable testID="post-item" accessibilityRole="link" style={styles.card}>
        <Text style={styles.board}>{BOARD_LABELS[post.board]}</Text>
        <Text role="heading" aria-level={2} numberOfLines={1} ellipsizeMode="tail" style={styles.title}>{post.title}</Text>
        <Text numberOfLines={2} ellipsizeMode="tail" style={styles.preview}>{post.content}</Text>
        <View style={styles.metadata}>
          <Text numberOfLines={1} style={styles.author}>{post.author.nickname} · {formatDate(post.createdAt)}{post.createdAt !== post.updatedAt ? ' (수정됨)' : ''}</Text>
          <View style={styles.stats}>
            <View style={styles.stat}>
              <SymbolView name={{ ios: 'eye', android: 'visibility', web: 'visibility' }} size={15} tintColor={colors.primary} />
              <Text style={styles.count}>조회 {post.viewCount}</Text>
            </View>
            <View style={styles.stat}>
              <SymbolView name={{ ios: 'bubble.left', android: 'chat_bubble_outline', web: 'chat_bubble_outline' }} size={15} tintColor={colors.primary} />
              <Text style={styles.count}>댓글 {post.commentCount}</Text>
            </View>
            <View style={styles.stat}>
              <SymbolView name={{ ios: post.isLiked ? 'heart.fill' : 'heart', android: post.isLiked ? 'favorite' : 'favorite_border', web: post.isLiked ? 'favorite' : 'favorite_border' }} size={15} tintColor={colors.error} />
              <Text style={[styles.count, styles.like]}>공감 {post.likeCount}</Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: 16, backgroundColor: colors.surface, minWidth: 0 },
  board: { fontSize: 12, lineHeight: 18, fontWeight: '700', color: colors.error },
  title: { fontSize: 16, lineHeight: 24, fontWeight: '800', color: colors.text, marginTop: 4 },
  preview: { fontSize: 14, lineHeight: 22, color: colors.muted, marginTop: 8 },
  metadata: { marginTop: 12, gap: 8 },
  author: { fontSize: 12, lineHeight: 18, color: colors.muted },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  count: { fontSize: 12, lineHeight: 18, color: colors.primary, fontWeight: '600' },
  like: { color: colors.error },
});

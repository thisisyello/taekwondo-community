import { useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BoardError from '@/components/board/board-error';
import PostDetailLoading from '@/components/board/post-detail-loading';
import PostLikeButton from '@/components/board/post-like-button';
import PostComments from '@/components/board/post-comments';
import PostActionsMenu from '@/components/board/post-actions-menu';
import TopBar from '@/components/layout/top-bar';
import { AuthColors as colors } from '@/constants/auth-theme';
import { usePostDetail } from '@/hooks/use-post-detail';
import { BOARD_LABELS } from '@/types/board';
import { isPostId } from '@/utils/board-data';
import { formatDate } from '@/utils/date';

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const router = useRouter();
  const postId = typeof id === 'string' && isPostId(id) ? id : null;
  const { post, isLoading, error, retry } = usePostDetail(postId);
  const goBack = () => { if (router.canGoBack()) router.back(); else router.replace('/'); };

  return (
    <SafeAreaView style={styles.screen} testID="post-detail-screen">
      <TopBar title="게시글" showSearchButton={false} onBack={goBack} />
      <KeyboardAvoidingView style={styles.scroll} behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}>
        {isLoading || error || !post ? (
          <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
            {isLoading ? <PostDetailLoading /> : error ? <BoardError message={error} onRetry={retry} /> : (
              <View style={styles.missing}>
                <Text role="heading" aria-level={2} style={styles.missingTitle}>게시글을 찾을 수 없습니다.</Text>
                <Text style={styles.missingText}>삭제되었거나 존재하지 않는 게시글입니다.</Text>
                <Pressable accessibilityRole="button" onPress={() => router.dismissTo('/')} style={styles.returnButton}>
                  <Text style={styles.returnLabel}>목록으로</Text>
                </Pressable>
              </View>
            )}
          </ScrollView>
        ) : <PostComments key={post.id} postId={post.id} initialCount={post.commentCount}>
            <View style={styles.article} testID="post-detail-content">
              <Text style={styles.board}>{BOARD_LABELS[post.board]}</Text>
              <View style={styles.titleRow}>
                <Text role="heading" aria-level={2} style={styles.title} selectable>{post.title}</Text>
                <PostActionsMenu key={`${post.id}:${post.author.id}`} post={post} />
              </View>
              <View style={styles.metadata}>
                <Text style={styles.author}>{post.author.nickname}</Text>
                <Text style={styles.date}>{formatDate(post.createdAt)}{post.createdAt !== post.updatedAt ? ' (수정됨)' : ''}</Text>
              </View>
              <Text style={styles.body} selectable>{post.content}</Text>
              <View style={styles.stats}>
                <PostLikeButton key={post.id} post={post}>
                  <View style={styles.stat}>
                    <SymbolView name={{ ios: 'eye', android: 'visibility', web: 'visibility' }} size={18} tintColor={colors.primary} />
                    <Text style={styles.count}>조회 {post.viewCount}</Text>
                  </View>
                </PostLikeButton>
              </View>
            </View>
          </PostComments>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  scroll: { flex: 1 },
  content: { width: '100%', maxWidth: 768, alignSelf: 'center', paddingBottom: 40 },
  article: { padding: 20, minWidth: 0 },
  board: { color: colors.error, fontSize: 12, lineHeight: 18, fontWeight: '700' },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 8 },
  title: { flex: 1, minWidth: 0, color: colors.text, fontSize: 22, lineHeight: 32, fontWeight: '800' },
  metadata: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 12 },
  author: { color: colors.muted, fontSize: 13, lineHeight: 22, flexShrink: 1 },
  date: { color: colors.muted, fontSize: 13, lineHeight: 22 },
  body: { color: colors.text, fontSize: 16, lineHeight: 30, marginTop: 28 },
  stats: { marginTop: 32, paddingTop: 20, borderTopWidth: 1, borderTopColor: colors.border },
  stat: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6 },
  count: { fontSize: 14, lineHeight: 22, fontWeight: '600', color: colors.primary },
  missing: { padding: 24, paddingVertical: 56, gap: 12, alignItems: 'center' },
  missingTitle: { fontSize: 18, lineHeight: 28, fontWeight: '700', color: colors.text, textAlign: 'center' },
  missingText: { fontSize: 14, lineHeight: 22, color: colors.muted, textAlign: 'center' },
  returnButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 20, backgroundColor: colors.primary, borderRadius: 6, marginTop: 12 },
  returnLabel: { color: '#ffffff', fontSize: 14, fontWeight: '600' },
});

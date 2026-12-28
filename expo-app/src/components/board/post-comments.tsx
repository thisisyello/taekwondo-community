import { Link } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import BoardError from '@/components/board/board-error';
import CommentForm from '@/components/board/comment-form';
import CommentItem from '@/components/board/comment-item';
import { AuthColors as colors } from '@/constants/auth-theme';
import { useAuthSession } from '@/hooks/use-auth-session';
import { usePostComments } from '@/hooks/use-post-comments';
import { flattenCommentThreads } from '@/utils/comment-threads';
import type { Comment } from '@/types/board';

type Editor = { mode: 'edit' | 'reply'; draft: string };

export default function PostComments({ postId, initialCount, children }: PropsWithChildren<{ postId: string; initialCount: number }>) {
  const { session, isLoading: isAuthLoading, isRecovering } = useAuthSession();
  const viewerId = session?.user.id ?? null;
  const query = usePostComments(postId);
  const [editors, setEditors] = useState<{ viewerId: string | null; values: Map<string, Editor> }>({ viewerId: null, values: new Map() });
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const isAuthPending = isAuthLoading || isRecovering;
  const disabled = isAuthPending || query.comments === null || query.isLoading || query.isRefreshing || query.isMutating;
  const threads = useMemo(() => flattenCommentThreads(query.comments ?? []), [query.comments]);
  const rows = query.comments ?? [];
  const changeMode = (comment: Comment, mode: 'read' | 'edit' | 'reply') => {
    setEditors((previous) => {
      const values = new Map(previous.viewerId === viewerId ? previous.values : []);
      if (mode !== 'read' && values.get(comment.id)?.mode === mode) return previous;
      if (mode === 'read') values.delete(comment.id);
      else values.set(comment.id, { mode, draft: mode === 'edit' ? comment.content : '' });
      return { viewerId, values };
    });
  };
  const changeDraft = (commentId: string, draft: string) => {
    setEditors((previous) => {
      const editor = previous.viewerId === viewerId ? previous.values.get(commentId) : undefined;
      if (!editor) return previous;
      return { viewerId, values: new Map(previous.values).set(commentId, { ...editor, draft }) };
    });
  };
  const finishEditor = (commentId: string, actor: string) => {
    if (!mounted.current) return;
    setEditors((previous) => {
      if (previous.viewerId !== actor) return previous;
      const values = new Map(previous.values);
      values.delete(commentId);
      return { viewerId: actor, values };
    });
  };
  const requireViewer = () => {
    if (isAuthPending || !viewerId) throw new Error('로그인이 필요한 서비스입니다.');
    return viewerId;
  };

  return (
    <FlatList testID="post-comments" style={styles.container} contentContainerStyle={styles.content}
      data={threads} keyExtractor={({ comment }) => `${comment.id}:${viewerId ?? 'guest'}`} extraData={editors}
      initialNumToRender={8} maxToRenderPerBatch={8} windowSize={7}
      keyboardShouldPersistTaps="handled" contentInsetAdjustmentBehavior="automatic"
      ListHeaderComponent={<View>
      {children}
      <View style={styles.section}>
      <View style={styles.heading}>
        <Text role="heading" aria-level={2} style={styles.title}>댓글 {query.comments?.length ?? initialCount}</Text>
        {query.isRefreshing && <ActivityIndicator size="small" color={colors.primary} accessibilityLabel="댓글 새로고침 중" />}
      </View>
      {isAuthPending ? <Pressable disabled accessibilityRole="button" accessibilityState={{ busy: true, disabled: true }} style={styles.loginButton}><Text style={styles.loginLabel}>댓글 작성</Text></Pressable>
        : viewerId ? <CommentForm key={viewerId} disabled={disabled} onSubmit={(content) => query.add(content, null, requireViewer())} />
          : <Link href={{ pathname: '/login', params: { postId } }} asChild>
            <Pressable accessibilityRole="link" style={styles.loginButton}>
              <SymbolView name={{ ios: 'rectangle.portrait.and.arrow.right', android: 'login', web: 'login' }} size={18} tintColor={colors.primary} />
              <Text style={styles.loginLabel}>로그인하고 댓글 작성하기</Text>
            </Pressable>
          </Link>}
      {query.error && <BoardError message={query.error} onRetry={query.retry} />}
      {query.isLoading ? <View accessibilityRole="progressbar" accessibilityLabel="댓글 불러오는 중" accessibilityState={{ busy: true }} style={styles.loading} testID="comments-loading">
        {[0, 1, 2].map((index) => <View key={index} style={styles.skeleton}><View style={styles.skeletonAuthor} /><View style={styles.skeletonBody} /></View>)}
      </View> : query.comments && rows.length === 0 ? <Text style={styles.empty}>아직 댓글이 없습니다.</Text> : null}
      </View>
      </View>}
      renderItem={({ item: { comment, depth, parentAuthor } }) => {
        const editor = editors.viewerId === viewerId ? editors.values.get(comment.id) : undefined;
        return <View style={styles.item}>
          <CommentItem comment={comment} depth={depth} parentAuthor={parentAuthor}
            mode={editor?.mode ?? 'read'} draft={editor?.draft ?? ''} onModeChange={(mode) => changeMode(comment, mode)} onDraftChange={(draft) => changeDraft(comment.id, draft)}
            viewerId={viewerId} disabled={disabled}
            onReply={async (content, parentId) => { const actor = requireViewer(); await query.add(content, parentId, actor); finishEditor(comment.id, actor); }}
            onUpdate={async (id, content) => { const actor = requireViewer(); await query.update(id, content, actor); finishEditor(id, actor); }}
            onDelete={(id) => query.remove(id, requireViewer())} />
        </View>;
      }}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { width: '100%', maxWidth: 768, alignSelf: 'center', paddingBottom: 40 },
  item: { paddingHorizontal: 20 },
  section: { padding: 20, borderTopWidth: 8, borderTopColor: colors.background, gap: 16 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: colors.primary, fontSize: 18, lineHeight: 26, fontWeight: '800' },
  loginButton: { minHeight: 48, paddingHorizontal: 12, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderColor: colors.border, borderRadius: 6, backgroundColor: colors.background },
  loginLabel: { color: colors.primary, fontSize: 14, lineHeight: 22, fontWeight: '600', flexShrink: 1 },
  empty: { color: colors.muted, fontSize: 14, lineHeight: 22, paddingVertical: 16 },
  loading: { gap: 16 },
  skeleton: { gap: 12, paddingVertical: 12 },
  skeletonAuthor: { width: 100, height: 12, backgroundColor: '#edeef3', borderRadius: 4 },
  skeletonBody: { width: '80%', height: 28, backgroundColor: '#edeef3', borderRadius: 4 },
});

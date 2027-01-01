import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BoardError from '@/components/board/board-error';
import PostDetailLoading from '@/components/board/post-detail-loading';
import PostEditorForm from '@/components/board/post-editor-form';
import TopBar from '@/components/layout/top-bar';
import { AuthColors as colors } from '@/constants/auth-theme';
import { useAuthSession } from '@/hooks/use-auth-session';
import { postChangeStore } from '@/hooks/use-post-changes';
import { usePostForEdit } from '@/hooks/use-post-for-edit';
import { createPost, updatePost } from '@/services/board';
import { BOARD_LABELS, type BoardType, type PostFormData } from '@/types/board';
import { isPostId } from '@/utils/board-data';

export default function PostEditorScreen({ mode }: { mode: 'create' | 'edit' }) {
  const { id, board } = useLocalSearchParams<{ id?: string | string[]; board?: string | string[] }>();
  const { session, isLoading, isRecovering } = useAuthSession();
  const router = useRouter();
  const postId = typeof id === 'string' && isPostId(id) ? id : null;
  const viewerId = session?.user.id ?? null;
  const pendingAuth = isLoading || isRecovering;
  const query = usePostForEdit(mode === 'edit' ? postId : null, !pendingAuth ? viewerId : null);
  const selectedBoard: BoardType = typeof board === 'string' && Object.hasOwn(BOARD_LABELS, board) ? board as BoardType : 'free';
  const goBack = () => { if (router.canGoBack()) router.back(); else if (mode === 'edit' && postId) router.replace({ pathname: '/posts/[id]', params: { id: postId } }); else router.replace('/'); };
  const save = async (values: PostFormData) => {
    if (!viewerId || pendingAuth) throw new Error('로그인이 필요한 서비스입니다.');
    if (mode === 'edit' && (!postId || query.post?.author.id !== viewerId)) throw new Error('게시글을 수정할 권한이 없습니다.');
    const savedId = mode === 'create' ? await createPost(values, viewerId) : await updatePost(postId!, values, viewerId);
    postChangeStore.record(savedId, mode === 'create' ? 'created' : 'updated');
    return savedId;
  };

  return (
    <SafeAreaView style={styles.screen} testID="post-editor-screen">
      <TopBar title={mode === 'create' ? '글쓰기' : '게시글 수정'} showSearchButton={false} onBack={goBack} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}>
        <ScrollView style={styles.flex} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" contentInsetAdjustmentBehavior="automatic">
          {pendingAuth ? <ActivityIndicator style={styles.state} color={colors.primary} accessibilityLabel="로그인 확인 중" />
            : mode === 'edit' && !postId ? <Text style={styles.state}>게시글을 찾을 수 없습니다.</Text>
              : !viewerId ? <>
                <Text style={styles.state}>로그인이 필요한 서비스입니다.</Text>
                <Link href={{ pathname: '/login', params: { action: mode === 'create' ? 'write' : 'edit', ...(postId ? { postId } : {}), board: selectedBoard } }} style={styles.login}>로그인</Link>
              </> : mode === 'edit' && query.isLoading ? <PostDetailLoading />
                : mode === 'edit' && query.error ? <BoardError message={query.error} onRetry={query.retry} />
                  : mode === 'edit' && !query.post ? <Text style={styles.state}>게시글을 찾을 수 없습니다.</Text>
                    : mode === 'edit' && query.post?.author.id !== viewerId ? <Text role="alert" style={styles.state}>게시글을 수정할 권한이 없습니다.</Text>
                      : <PostEditorForm key={`${mode}:${postId ?? 'new'}:${viewerId}`} mode={mode}
                        initial={mode === 'edit' && query.post ? { title: query.post.title, content: query.post.content, board: query.post.board } : { title: '', content: '', board: selectedBoard }}
                        onSave={save} onCancel={goBack} onSaved={(savedId) => {
                          const target = { pathname: '/posts/[id]' as const, params: { id: savedId } };
                          if (mode === 'create') router.replace(target); else router.dismissTo(target);
                        }} />}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface }, flex: { flex: 1 },
  content: { width: '100%', maxWidth: 768, alignSelf: 'center', paddingBottom: 40 },
  state: { color: colors.muted, fontSize: 15, lineHeight: 24, textAlign: 'center', padding: 24, paddingTop: 40 },
  login: { color: colors.primary, fontSize: 15, lineHeight: 24, padding: 16, alignSelf: 'center' },
});

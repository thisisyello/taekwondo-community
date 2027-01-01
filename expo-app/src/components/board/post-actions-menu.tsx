import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import { Keyboard, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthColors as colors } from '@/constants/auth-theme';
import { useAuthSession } from '@/hooks/use-auth-session';
import { postChangeStore } from '@/hooks/use-post-changes';
import { deletePost } from '@/services/board';
import type { Post } from '@/types/board';

export default function PostActionsMenu({ post }: { post: Post }) {
  const { session, isLoading, isRecovering } = useAuthSession();
  const router = useRouter();
  const [menu, setMenu] = useState(false), [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false), [error, setError] = useState<string | null>(null);
  const lock = useRef(false), mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const viewerId = session?.user.id;
  if (isLoading || isRecovering || !viewerId || viewerId !== post.author.id) return null;
  const remove = async () => {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError(null);
    try { await deletePost(post.id, viewerId); }
    catch (cause) {
      if (mounted.current) { setError(cause instanceof Error ? cause.message : '게시글을 삭제하지 못했습니다.'); setBusy(false); }
      lock.current = false; return;
    }
    postChangeStore.record(post.id, 'deleted');
    if (mounted.current) router.dismissTo('/');
  };
  return <>
    <Pressable accessibilityRole="button" accessibilityLabel="게시글 관리" onPress={() => { Keyboard.dismiss(); setMenu(true); }} style={styles.icon}>
      <SymbolView name={{ ios: 'ellipsis', android: 'more_horiz', web: 'more_horiz' }} size={24} tintColor={colors.muted} />
    </Pressable>
    <Modal visible={menu || confirm} transparent animationType="fade" onRequestClose={() => { if (!busy) { setMenu(false); setConfirm(false); } }}>
      <View style={styles.overlay}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <Text role="heading" aria-level={2} style={styles.title}>{confirm ? '게시글을 삭제하시겠습니까?' : '게시글 관리'}</Text>
          {confirm ? <>
            <Text style={styles.text}>댓글과 공감도 함께 삭제됩니다.</Text>
            {error && <Text role="alert" style={styles.error}>{error}</Text>}
            <Pressable accessibilityRole="button" accessibilityLabel="게시글 삭제 확인" disabled={busy} onPress={() => void remove()} style={[styles.button, styles.danger]}><Text style={styles.white}>{busy ? '삭제 중…' : '삭제'}</Text></Pressable>
          </> : <>
            <Pressable accessibilityRole="button" onPress={() => { setMenu(false); router.push({ pathname: '/posts/[id]/edit', params: { id: post.id } }); }} style={styles.button}><Text style={styles.text}>수정</Text></Pressable>
            <Pressable accessibilityRole="button" onPress={() => { setMenu(false); setError(null); setConfirm(true); }} style={styles.button}><Text style={styles.error}>삭제</Text></Pressable>
          </>}
          <Pressable accessibilityRole="button" disabled={busy} onPress={() => { setMenu(false); setConfirm(false); }} style={styles.button}><Text style={styles.text}>취소</Text></Pressable>
        </View>
      </View>
    </Modal>
  </>;
}

const styles = StyleSheet.create({
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  overlay: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: '#00000066' },
  dialog: { width: '100%', maxWidth: 380, padding: 20, gap: 12, borderRadius: 8, backgroundColor: colors.surface },
  title: { color: colors.text, fontSize: 18, lineHeight: 28, fontWeight: '700' },
  text: { color: colors.text, fontSize: 14, lineHeight: 22 }, error: { color: colors.error, fontSize: 14, lineHeight: 22 },
  button: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 6, backgroundColor: colors.background },
  danger: { backgroundColor: colors.error }, white: { color: '#ffffff', fontSize: 14, fontWeight: '600' },
});

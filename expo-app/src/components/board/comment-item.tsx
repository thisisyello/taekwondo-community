import { Link } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import { Keyboard, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import CommentForm from '@/components/board/comment-form';
import { AuthColors as colors } from '@/constants/auth-theme';
import type { Comment } from '@/types/board';
import { formatDate } from '@/utils/date';

type Props = {
  comment: Comment; depth: number; parentAuthor: string | null; viewerId: string | null; disabled: boolean;
  onReply: (content: string, parentId: string) => Promise<void>;
  onUpdate: (id: string, content: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  mode: 'read' | 'edit' | 'reply'; draft: string;
  onModeChange: (mode: 'read' | 'edit' | 'reply') => void;
  onDraftChange: (draft: string) => void;
};

export default function CommentItem({ comment, depth, parentAuthor, viewerId, disabled, onReply, onUpdate, onDelete, mode, draft, onModeChange, onDraftChange }: Props) {
  const [menu, setMenu] = useState<'closed' | 'actions' | 'delete'>('closed');
  const [loginPrompt, setLoginPrompt] = useState(false), [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lock = useRef(false), mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const canManage = viewerId !== null && viewerId === comment.author.id;

  const remove = async () => {
    if (lock.current || disabled || !canManage) return;
    lock.current = true; setDeleting(true); setError(null);
    try {
      await onDelete(comment.id);
      if (mounted.current) setMenu('closed');
    } catch (cause) {
      if (mounted.current) setError(cause instanceof Error ? cause.message : '댓글을 삭제하지 못했습니다.');
    } finally {
      lock.current = false;
      if (mounted.current) setDeleting(false);
    }
  };

  return (
    <View testID={`comment-${comment.id}`} style={[styles.item, depth > 0 && styles.reply]}>
      <View style={styles.heading}>
        <View style={styles.metadata}>
          <Text style={styles.author}>{comment.author.nickname}</Text>
          <Text style={styles.date}>{formatDate(comment.createdAt)}{comment.createdAt !== comment.updatedAt ? ' (수정됨)' : ''}</Text>
        </View>
        {canManage && <Pressable accessibilityRole="button" accessibilityLabel="댓글 관리" disabled={disabled} onPress={() => { Keyboard.dismiss(); setMenu('actions'); }} style={styles.iconButton}>
          <SymbolView name={{ ios: 'ellipsis', android: 'more_horiz', web: 'more_horiz' }} size={22} tintColor={colors.muted} />
        </Pressable>}
      </View>
      {depth > 0 && parentAuthor && <Text style={styles.parent}>@{parentAuthor}</Text>}
      {mode === 'edit' ? <CommentForm mode="edit" value={draft} onChangeText={onDraftChange} disabled={disabled} onSubmit={(content) => onUpdate(comment.id, content)} onCancel={() => onModeChange('read')} />
        : <Text style={styles.content} selectable>{comment.content}</Text>}
      {mode !== 'edit' && <Pressable accessibilityRole="button" accessibilityLabel="답글" accessibilityState={{ expanded: mode === 'reply', disabled }} disabled={disabled}
        onPress={() => { if (!viewerId) setLoginPrompt(true); else onModeChange(mode === 'reply' ? 'read' : 'reply'); }} style={styles.replyButton}>
        <SymbolView name={{ ios: 'arrowshape.turn.up.left', android: 'reply', web: 'reply' }} size={16} tintColor={colors.muted} />
        <Text style={styles.replyLabel}>답글</Text>
      </Pressable>}
      {loginPrompt && !viewerId && <View>
        <Text role="alert" style={styles.date}>로그인이 필요한 서비스입니다.</Text>
        <Link href={{ pathname: '/login', params: { postId: comment.postId } }} style={styles.login}>로그인</Link>
      </View>}
      {mode === 'reply' && viewerId && <View style={styles.replyForm}>
        <Text style={styles.date}>{comment.author.nickname}님에게 답글</Text>
        <CommentForm mode="reply" value={draft} onChangeText={onDraftChange} disabled={disabled} onSubmit={(content) => onReply(content, comment.id)} onCancel={() => onModeChange('read')} />
      </View>}
      <Modal visible={menu !== 'closed' && canManage} transparent animationType="fade" onRequestClose={() => { if (!deleting) setMenu('closed'); }}>
        <View style={styles.overlay}>
          <Pressable accessibilityRole="button" accessibilityLabel="댓글 메뉴 닫기" disabled={deleting} style={StyleSheet.absoluteFill} onPress={() => setMenu('closed')} />
          <View style={styles.dialog} accessibilityViewIsModal>
            <View style={styles.dialogHeading}>
              <Text role="heading" aria-level={3} style={styles.dialogTitle}>{menu === 'delete' ? '댓글 삭제' : '댓글 관리'}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="닫기" disabled={deleting} onPress={() => setMenu('closed')} style={styles.iconButton}>
                <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={22} tintColor={colors.text} />
              </Pressable>
            </View>
            {menu === 'actions' ? <>
              <Pressable accessibilityRole="button" disabled={disabled} onPress={() => { onModeChange('edit'); setMenu('closed'); }} style={styles.menuAction}><Text style={styles.menuLabel}>수정</Text></Pressable>
              <Pressable accessibilityRole="button" disabled={disabled} onPress={() => { setMenu('delete'); setError(null); }} style={styles.menuAction}><Text style={styles.danger}>삭제</Text></Pressable>
            </> : <>
              <Text style={styles.content}>댓글을 삭제하시겠습니까? 하위 답글도 함께 삭제됩니다.</Text>
              {error && <Text role="alert" style={styles.danger}>{error}</Text>}
              <Pressable accessibilityRole="button" accessibilityLabel="삭제 확인" disabled={deleting || disabled} accessibilityState={{ busy: deleting, disabled: deleting || disabled }} onPress={() => void remove()} style={styles.confirm}>
                <Text style={styles.confirmLabel}>{deleting ? '삭제 중…' : '삭제 확인'}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" disabled={deleting} onPress={() => setMenu('closed')} style={styles.cancel}><Text style={styles.menuLabel}>취소</Text></Pressable>
            </>}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  item: { borderBottomWidth: 1, borderBottomColor: colors.border, paddingVertical: 16, gap: 8, minWidth: 0 },
  reply: { marginLeft: 12, paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: colors.border },
  heading: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  metadata: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  author: { color: colors.text, fontWeight: '700', fontSize: 12, lineHeight: 20, flexShrink: 1 },
  date: { color: colors.muted, fontSize: 12, lineHeight: 20 },
  parent: { color: colors.primary, fontSize: 12, lineHeight: 20, fontWeight: '600' },
  content: { color: colors.text, fontSize: 14, lineHeight: 24 },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  replyButton: { minHeight: 44, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, paddingRight: 12 },
  replyLabel: { color: colors.muted, fontSize: 12, lineHeight: 20, fontWeight: '600' },
  replyForm: { gap: 8 },
  login: { color: colors.primary, minHeight: 44, paddingVertical: 10, fontSize: 14 },
  overlay: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: '#00000066' },
  dialog: { width: '100%', maxWidth: 380, padding: 20, gap: 12, borderRadius: 8, backgroundColor: colors.surface },
  dialogHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dialogTitle: { color: colors.text, fontSize: 18, fontWeight: '700' },
  menuAction: { minHeight: 48, justifyContent: 'center' },
  menuLabel: { color: colors.text, fontSize: 15, lineHeight: 22 },
  danger: { color: colors.error, fontSize: 14, lineHeight: 22 },
  confirm: { minHeight: 44, backgroundColor: colors.error, alignItems: 'center', justifyContent: 'center', borderRadius: 6 },
  confirmLabel: { color: '#ffffff', fontSize: 14, fontWeight: '600' },
  cancel: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});

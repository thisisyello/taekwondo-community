import { Link } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthColors as colors } from '@/constants/auth-theme';
import { postLikeStore, usePostLikes } from '@/hooks/use-post-likes';
import { setPostLike } from '@/services/board';
import type { Post } from '@/types/board';

export default function PostLikeButton({ post, children }: PropsWithChildren<{ post: Post }>) {
  const likes = usePostLikes([post.id]);
  const [loginPrompt, setLoginPrompt] = useState(false);
  const [failure, setFailure] = useState<{ source: typeof likes.source; message: string } | null>(null);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const state = likes.states.get(post.id);
  const isLiked = state?.is_liked ?? false;
  const isSaving = likes.pending.has(post.id);
  const disabled = likes.isAuthPending || isSaving || Boolean(likes.viewerId && (likes.isLoading || likes.error || !state));
  const message = failure?.source === likes.source ? failure.message : null;

  const toggle = async () => {
    if (disabled) return;
    if (!likes.viewerId) { setLoginPrompt(true); return; }
    const ticket = postLikeStore.beginMutation(post.id, likes.viewerId);
    if (!ticket) return;
    setFailure(null);
    try {
      const value = await setPostLike(post.id, !isLiked, likes.viewerId);
      postLikeStore.finishMutation(ticket, value);
    } catch (cause) {
      if (postLikeStore.finishMutation(ticket) && mounted.current) setFailure({ source: likes.source, message: cause instanceof Error ? cause.message : '공감을 저장하지 못했습니다.' });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.actions}>
      <Pressable accessibilityRole="button" accessibilityLabel={isLiked ? '공감 취소' : '공감'} aria-pressed={isLiked}
        accessibilityState={{ selected: isLiked, disabled, busy: isSaving || likes.isLoading }} disabled={disabled}
        onPress={() => void toggle()} style={({ pressed }) => [styles.button, isLiked && styles.selected, disabled && styles.disabled, pressed && styles.pressed]}>
        <SymbolView name={{ ios: isLiked ? 'heart.fill' : 'heart', android: isLiked ? 'favorite' : 'favorite_border', web: isLiked ? 'favorite' : 'favorite_border' }} size={18} tintColor={isLiked ? '#ffffff' : colors.error} />
        <Text style={[styles.label, isLiked && styles.selectedLabel]}>공감 {state?.like_count ?? post.likeCount}</Text>
      </Pressable>
      {children}
      </View>
      {(likes.error || message) && <View style={styles.feedback}>
        <Text role="alert" style={styles.error}>{likes.error ?? message}</Text>
        <Pressable accessibilityRole="button" onPress={likes.retry} style={styles.link}><Text style={styles.linkText}>공감 상태 다시 확인</Text></Pressable>
      </View>}
      {loginPrompt && !likes.viewerId && <View style={styles.feedback}>
        <Text role="alert" style={styles.notice}>로그인이 필요한 서비스입니다.</Text>
        <Link href={{ pathname: '/login', params: { postId: post.id } }} style={styles.link}><Text style={styles.linkText}>로그인</Text></Link>
      </View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', gap: 8 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 20 },
  button: { minHeight: 44, minWidth: 96, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#fff0f1', borderRadius: 6, paddingHorizontal: 14 },
  selected: { backgroundColor: colors.error },
  label: { color: colors.error, fontSize: 14, lineHeight: 22, fontWeight: '600' },
  selectedLabel: { color: '#ffffff' },
  disabled: { opacity: 0.6 },
  pressed: { opacity: 0.7 },
  feedback: { gap: 4, maxWidth: '100%' },
  error: { color: colors.error, fontSize: 13, lineHeight: 22 },
  notice: { color: colors.muted, fontSize: 13, lineHeight: 22 },
  link: { minHeight: 44, paddingVertical: 10, alignSelf: 'flex-start' },
  linkText: { color: colors.primary, fontSize: 13, lineHeight: 22, fontWeight: '600' },
});

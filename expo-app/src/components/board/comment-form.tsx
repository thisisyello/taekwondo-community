import { useEffect, useId, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AuthColors as colors } from '@/constants/auth-theme';
import { getCommentContentError } from '@/utils/comment-threads';

type Props = {
  onSubmit: (content: string) => Promise<void>;
  onCancel?: () => void;
  onSuccess?: () => void;
  initialValue?: string;
  mode?: 'comment' | 'reply' | 'edit';
  disabled?: boolean;
  value?: string;
  onChangeText?: (value: string) => void;
};

export default function CommentForm({ onSubmit, onCancel, onSuccess, initialValue = '', mode = 'comment', disabled = false, value, onChangeText }: Props) {
  const [localContent, setContent] = useState(initialValue);
  const content = value ?? localContent;
  const [submitted, setSubmitted] = useState(false), [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lock = useRef(false), mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const validation = submitted ? getCommentContentError(content) : undefined;
  const errorId = useId();
  const label = mode === 'edit' ? '댓글 수정 내용' : mode === 'reply' ? '답글 내용' : '댓글 내용';
  const action = mode === 'edit' ? '수정 저장' : mode === 'reply' ? '답글 등록' : '댓글 등록';

  const submit = async () => {
    if (lock.current || disabled) return;
    setSubmitted(true);
    if (getCommentContentError(content)) return;
    lock.current = true; setSaving(true); setError(null);
    try {
      await onSubmit(content);
      if (!mounted.current) return;
      setContent(''); onChangeText?.(''); setSubmitted(false); onSuccess?.();
    } catch (cause) {
      if (mounted.current) setError(cause instanceof Error ? cause.message : '댓글을 저장하지 못했습니다. 다시 시도해주세요.');
    } finally {
      lock.current = false;
      if (mounted.current) setSaving(false);
    }
  };

  return (
    <View style={styles.form}>
      <TextInput multiline accessibilityLabel={label} aria-invalid={Boolean(validation)} aria-describedby={validation ? errorId : undefined} placeholder={label} placeholderTextColor={colors.muted}
        value={content} onChangeText={(value) => { if (onChangeText) onChangeText(value); else setContent(value); setError(null); }} editable={!saving && !disabled}
        style={[styles.input, validation && styles.invalid]} textAlignVertical="top" />
      {validation && <Text nativeID={errorId} role="alert" style={styles.error}>{validation}</Text>}
      {error && <Text role="alert" style={styles.error}>{error}</Text>}
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" accessibilityLabel={action} disabled={saving || disabled} accessibilityState={{ disabled: saving || disabled, busy: saving }}
          onPress={() => void submit()} style={({ pressed }) => [styles.submit, (saving || disabled) && styles.disabled, pressed && styles.pressed]}>
          <Text style={styles.submitLabel}>{saving ? '저장 중…' : action}</Text>
        </Pressable>
        {onCancel && <Pressable accessibilityRole="button" disabled={saving || disabled} onPress={onCancel} style={styles.cancel}><Text style={styles.cancelLabel}>취소</Text></Pressable>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 8 },
  input: { minHeight: 100, width: '100%', borderWidth: 1, borderColor: colors.border, borderRadius: 6, padding: 12, color: colors.text, backgroundColor: colors.surface, fontSize: 14, lineHeight: 22 },
  invalid: { borderColor: colors.error },
  error: { color: colors.error, fontSize: 13, lineHeight: 22 },
  actions: { flexDirection: 'row', gap: 8 },
  submit: { flex: 1, minHeight: 44, paddingHorizontal: 14, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.primary, borderRadius: 6 },
  submitLabel: { color: '#ffffff', fontSize: 14, lineHeight: 22, fontWeight: '600' },
  cancel: { minHeight: 44, paddingHorizontal: 16, justifyContent: 'center', borderRadius: 6, backgroundColor: colors.background },
  cancelLabel: { color: colors.muted, fontSize: 14, lineHeight: 22 },
  disabled: { opacity: 0.6 }, pressed: { opacity: 0.7 },
});

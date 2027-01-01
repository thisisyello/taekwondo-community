import { usePreventRemove } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useId, useRef, useState } from 'react';
import { Keyboard, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AuthColors as colors } from '@/constants/auth-theme';
import { BOARD_FILTER_OPTIONS, BOARD_LABELS, type PostFormData } from '@/types/board';
import { getPostFormErrors } from '@/utils/post-validation';

type Props = {
  initial: PostFormData; mode: 'create' | 'edit';
  onSave: (values: PostFormData) => Promise<string>; onSaved: (id: string) => void; onCancel: () => void;
};

export default function PostEditorForm({ initial, mode, onSave, onSaved, onCancel }: Props) {
  const [values, setValues] = useState(initial);
  const [submitted, setSubmitted] = useState(false), [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null), [savedId, setSavedId] = useState<string | null>(null);
  const [boardOpen, setBoardOpen] = useState(false), [discarded, setDiscarded] = useState(false);
  const [pendingExit, setPendingExit] = useState<(() => void) | null>(null);
  const lock = useRef(false), mounted = useRef(true);
  const fieldId = useId();
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const errors = getPostFormErrors(values.title, values.content);
  const dirty = values.title !== initial.title || values.content !== initial.content || values.board !== initial.board;
  const disablePrevention = usePreventRemove((dirty || saving) && !savedId && !discarded, ({ repeat }) => {
    if (!saving) { Keyboard.dismiss(); setPendingExit(() => repeat); }
  });
  const change = (patch: Partial<PostFormData>) => { setValues((previous) => ({ ...previous, ...patch })); setError(null); setDiscarded(false); };
  const finish = (id: string) => {
    disablePrevention();
    try { onSaved(id); } catch { setError('게시글은 저장되었습니다. 게시글 보기로 이동해주세요.'); }
  };
  const submit = async () => {
    if (lock.current || savedId) return;
    setSubmitted(true);
    if (errors.title || errors.content) return;
    lock.current = true; setSaving(true); setError(null);
    let id: string;
    try { id = await onSave(values); }
    catch (cause) {
      if (mounted.current) { setError(cause instanceof Error ? cause.message : '게시글을 저장하지 못했습니다.'); setSaving(false); }
      lock.current = false; return;
    }
    if (!mounted.current) return;
    setSavedId(id); setSaving(false); finish(id);
  };

  if (savedId) return <View style={styles.form}>
    <Text role="status" style={styles.success}>게시글을 저장했습니다.</Text>
    {error && <Text role="alert" style={styles.error}>{error}</Text>}
    <Pressable accessibilityRole="button" onPress={() => finish(savedId)} style={styles.submit}><Text style={styles.submitLabel}>게시글 보기</Text></Pressable>
  </View>;

  return (
    <View style={styles.form} testID="post-editor-form">
      <View style={styles.field}>
        <Text style={styles.label}>게시판</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={`게시판: ${BOARD_LABELS[values.board]}`} disabled={saving} accessibilityState={{ expanded: boardOpen, disabled: saving }}
          onPress={() => { Keyboard.dismiss(); setBoardOpen(true); }} style={styles.select}>
          <Text style={styles.selectLabel}>{BOARD_LABELS[values.board]}</Text>
          <SymbolView name={{ ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }} size={20} tintColor={colors.muted} />
        </Pressable>
      </View>
      <View style={styles.field}>
        <Text style={styles.label}>제목</Text>
        <TextInput accessibilityLabel="제목" value={values.title} onChangeText={(title) => change({ title })} editable={!saving}
          aria-invalid={submitted && Boolean(errors.title)} aria-describedby={submitted && errors.title ? `${fieldId}-title` : undefined}
          placeholder="제목을 입력해주세요" placeholderTextColor={colors.muted} style={[styles.input, submitted && errors.title && styles.invalid]} />
        {submitted && errors.title && <Text nativeID={`${fieldId}-title`} role="alert" style={styles.error}>{errors.title}</Text>}
      </View>
      <View style={styles.field}>
        <Text style={styles.label}>내용</Text>
        <TextInput accessibilityLabel="내용" value={values.content} onChangeText={(content) => change({ content })} editable={!saving} multiline textAlignVertical="top"
          aria-invalid={submitted && Boolean(errors.content)} aria-describedby={submitted && errors.content ? `${fieldId}-content` : undefined}
          placeholder="내용을 입력해주세요" placeholderTextColor={colors.muted} style={[styles.input, styles.body, submitted && errors.content && styles.invalid]} />
        {submitted && errors.content && <Text nativeID={`${fieldId}-content`} role="alert" style={styles.error}>{errors.content}</Text>}
      </View>
      {error && <Text role="alert" style={styles.error}>{error}</Text>}
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" accessibilityLabel={mode === 'create' ? '글 등록' : '수정 완료'} disabled={saving} accessibilityState={{ disabled: saving, busy: saving }}
          onPress={() => void submit()} style={[styles.submit, saving && styles.disabled]}><Text style={styles.submitLabel}>{saving ? '저장 중…' : mode === 'create' ? '글 등록' : '수정 완료'}</Text></Pressable>
        <Pressable accessibilityRole="button" disabled={saving} onPress={onCancel} style={styles.cancel}><Text style={styles.cancelLabel}>취소</Text></Pressable>
      </View>
      <Modal visible={boardOpen} transparent animationType="fade" onRequestClose={() => setBoardOpen(false)}>
        <View style={styles.overlay}>
          <Pressable accessibilityRole="button" accessibilityLabel="게시판 선택 닫기" style={StyleSheet.absoluteFill} onPress={() => setBoardOpen(false)} />
          <View style={styles.dialog} accessibilityViewIsModal>
            <Text role="heading" aria-level={2} style={styles.dialogTitle}>게시판 선택</Text>
            {BOARD_FILTER_OPTIONS.filter((option) => option.type !== 'all').map((option) => <Pressable key={option.type} accessibilityRole="radio" accessibilityLabel={option.label}
              accessibilityState={{ checked: values.board === option.type }} style={styles.option}
              onPress={() => { if (option.type !== 'all') change({ board: option.type }); setBoardOpen(false); }}>
              <Text style={styles.selectLabel}>{option.label}</Text>
              {values.board === option.type && <SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} size={20} tintColor={colors.primary} />}
            </Pressable>)}
          </View>
        </View>
      </Modal>
      <Modal visible={pendingExit !== null} transparent animationType="fade" onRequestClose={() => setPendingExit(null)}>
        <View style={styles.overlay}>
          <View style={styles.dialog} accessibilityViewIsModal>
            <Text role="heading" aria-level={2} style={styles.dialogTitle}>작성을 취소할까요?</Text>
            <Text style={styles.selectLabel}>저장하지 않은 내용은 사라집니다.</Text>
            <Pressable accessibilityRole="button" onPress={() => setPendingExit(null)} style={styles.submit}><Text style={styles.submitLabel}>계속 작성</Text></Pressable>
            <Pressable accessibilityRole="button" onPress={() => { const resume = pendingExit; setDiscarded(true); setPendingExit(null); resume?.(); }} style={styles.cancel}><Text style={styles.cancelLabel}>나가기</Text></Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { padding: 20, gap: 20 }, field: { gap: 8 },
  label: { color: colors.text, fontSize: 14, lineHeight: 22, fontWeight: '600' },
  input: { width: '100%', minHeight: 48, borderWidth: 1, borderColor: colors.border, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 12, color: colors.text, backgroundColor: colors.surface, fontSize: 15, lineHeight: 24 },
  body: { minHeight: 260 }, invalid: { borderColor: colors.error },
  select: { minHeight: 48, borderWidth: 1, borderColor: colors.border, borderRadius: 6, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  selectLabel: { color: colors.text, fontSize: 14, lineHeight: 22 },
  error: { color: colors.error, fontSize: 13, lineHeight: 22 }, success: { color: colors.primary, fontSize: 16, lineHeight: 24 },
  actions: { flexDirection: 'row', gap: 8 },
  submit: { flexGrow: 1, minHeight: 48, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', borderRadius: 6, backgroundColor: colors.primary },
  submitLabel: { color: '#ffffff', fontSize: 14, lineHeight: 22, fontWeight: '600' },
  cancel: { minHeight: 48, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center', borderRadius: 6, backgroundColor: colors.background },
  cancelLabel: { color: colors.muted, fontSize: 14, lineHeight: 22, fontWeight: '600' }, disabled: { opacity: 0.6 },
  overlay: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: '#00000066' },
  dialog: { width: '100%', maxWidth: 380, padding: 20, gap: 16, backgroundColor: colors.surface, borderRadius: 8 },
  dialogTitle: { color: colors.text, fontSize: 18, lineHeight: 26, fontWeight: '700' },
  option: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
});

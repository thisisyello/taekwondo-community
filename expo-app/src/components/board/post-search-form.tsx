import { SymbolView } from 'expo-symbols';
import { useRef, useState, type ComponentRef } from 'react';
import { Keyboard, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AuthColors as colors } from '@/constants/auth-theme';
import { SEARCH_TARGET_OPTIONS, type SearchTarget } from '@/types/board';

type Props = {
  keyword: string;
  target: SearchTarget;
  onChangeKeyword: (keyword: string) => void;
  onChangeTarget: (target: SearchTarget) => void;
  onSubmit: () => void;
  onClear: () => void;
};

export default function PostSearchForm({ keyword, target, onChangeKeyword, onChangeTarget, onSubmit, onClear }: Props) {
  const [open, setOpen] = useState(false);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const label = SEARCH_TARGET_OPTIONS.find((option) => option.type === target)?.label;
  return <View style={styles.form}>
    <Pressable accessibilityRole="button" accessibilityLabel={`검색 대상: ${label}`} accessibilityState={{ expanded: open }}
      onPress={() => { Keyboard.dismiss(); setOpen(true); }} style={styles.target}>
      <Text style={styles.label}>{label}</Text>
      <SymbolView name={{ ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }} size={18} tintColor={colors.muted} />
    </Pressable>
    <View style={styles.row}>
      <View style={styles.inputArea}>
        <TextInput ref={input} accessibilityLabel="검색어" value={keyword} onChangeText={onChangeKeyword}
          placeholder="검색어를 입력하세요" placeholderTextColor={colors.muted} autoCapitalize="none" autoCorrect={false}
          returnKeyType="search" onSubmitEditing={onSubmit} style={styles.input} />
        {keyword.length > 0 && <Pressable accessibilityRole="button" accessibilityLabel="검색어 지우기"
          onPress={() => { onClear(); input.current?.focus(); }} style={styles.clear}>
          <SymbolView name={{ ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' }} size={20} tintColor={colors.muted} />
        </Pressable>}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="검색" accessibilityState={{ disabled: !keyword.trim() }} disabled={!keyword.trim()} onPress={onSubmit} style={styles.submit}>
        <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={22} tintColor="#ffffff" />
      </Pressable>
    </View>
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <View style={styles.overlay}>
        <Pressable accessibilityRole="button" accessibilityLabel="검색 대상 선택 닫기" style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} />
        <View style={styles.dialog} accessibilityViewIsModal>
          <Text role="heading" aria-level={2} style={styles.heading}>검색 대상</Text>
          {SEARCH_TARGET_OPTIONS.map((option) => <Pressable key={option.type} accessibilityRole="radio" accessibilityLabel={option.label}
            accessibilityState={{ checked: option.type === target }} onPress={() => { onChangeTarget(option.type); setOpen(false); }} style={styles.option}>
            <Text style={styles.label}>{option.label}</Text>
            {option.type === target && <SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} size={20} tintColor={colors.primary} />}
          </Pressable>)}
        </View>
      </View>
    </Modal>
  </View>;
}

const styles = StyleSheet.create({
  form: { padding: 16, gap: 10, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.surface },
  target: { width: 126, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 6 },
  label: { color: colors.text, fontSize: 14, lineHeight: 22 },
  row: { flexDirection: 'row', gap: 8 },
  inputArea: { flex: 1, minWidth: 0, position: 'relative' },
  input: { width: '100%', height: 48, paddingLeft: 12, paddingRight: 44, fontSize: 15, color: colors.text, borderWidth: 1, borderColor: colors.border, borderRadius: 6, backgroundColor: colors.surface },
  clear: { position: 'absolute', right: 2, top: 2, width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
  submit: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, borderRadius: 6 },
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#00000066' },
  dialog: { width: '100%', maxWidth: 360, padding: 20, borderRadius: 8, backgroundColor: colors.surface },
  heading: { fontSize: 18, lineHeight: 28, color: colors.text, fontWeight: '700', marginBottom: 12 },
  option: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});

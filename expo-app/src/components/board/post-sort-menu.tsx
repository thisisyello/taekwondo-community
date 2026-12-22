import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthColors as colors } from '@/constants/auth-theme';
import { POST_SORT_OPTIONS, type PostSortType } from '@/types/board';

export default function PostSortMenu({ value, onChange }: { value: PostSortType; onChange: (sort: PostSortType) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={`게시글 정렬: ${POST_SORT_OPTIONS.find((option) => option.type === value)?.label}`}
        accessibilityState={{ expanded: open }} onPress={() => setOpen(true)} style={({ pressed }) => [styles.trigger, pressed && styles.pressed]}>
        <Text style={styles.triggerText}>{POST_SORT_OPTIONS.find((option) => option.type === value)?.label}</Text>
        <SymbolView name={{ ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }} size={18} tintColor={colors.muted} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.overlay}>
          <Pressable accessibilityRole="button" accessibilityLabel="정렬 메뉴 닫기" style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} />
          <View style={styles.dialog} accessibilityViewIsModal>
            <View style={styles.heading}>
              <Text role="heading" aria-level={2} style={styles.title}>게시글 정렬</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={() => setOpen(false)} style={styles.close}>
                <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={22} tintColor={colors.text} />
              </Pressable>
            </View>
            {POST_SORT_OPTIONS.map((option) => (
              <Pressable key={option.type} accessibilityRole="radio" accessibilityLabel={option.label} accessibilityState={{ checked: option.type === value }}
                onPress={() => { onChange(option.type); setOpen(false); }} style={({ pressed }) => [styles.option, pressed && styles.pressed]}>
                <Text style={[styles.optionText, option.type === value && styles.selected]}>{option.label}</Text>
                {option.type === value && <SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} size={20} tintColor={colors.primary} />}
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: { minHeight: 44, width: 126, borderWidth: 1, borderColor: colors.border, borderRadius: 6, backgroundColor: colors.surface, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 4 },
  triggerText: { color: colors.muted, fontSize: 12, lineHeight: 18, fontWeight: '600' },
  pressed: { opacity: 0.6 },
  overlay: { flex: 1, backgroundColor: '#00000066', alignItems: 'center', justifyContent: 'center', padding: 24 },
  dialog: { width: '100%', maxWidth: 360, padding: 16, borderRadius: 8, backgroundColor: colors.surface },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  title: { fontSize: 18, lineHeight: 26, fontWeight: '700', color: colors.text },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  option: { minHeight: 52, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  optionText: { fontSize: 15, lineHeight: 22, color: colors.text },
  selected: { fontWeight: '700', color: colors.primary },
});

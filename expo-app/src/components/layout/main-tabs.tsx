import { Tabs, TabList, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { SymbolView } from 'expo-symbols';
import { useState, type ComponentProps } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import SessionStatus from '@/components/auth/session-status';
import { AuthColors as colors } from '@/constants/auth-theme';

type TabButtonProps = Partial<Omit<TabTriggerSlotProps, 'ref'>> & Pick<ComponentProps<typeof Pressable>, 'ref'> & {
  label: string;
  icon: ComponentProps<typeof SymbolView>['name'];
  disabled?: boolean;
  onPress?: ComponentProps<typeof Pressable>['onPress'];
};

function TabButton({ label, icon, isFocused, disabled, ...props }: TabButtonProps) {
  return (
    <Pressable {...props} disabled={disabled} accessibilityRole="tab" accessibilityLabel={disabled ? `${label} (이전 예정)` : label}
      accessibilityState={{ selected: Boolean(isFocused), disabled: Boolean(disabled) }}
      style={({ pressed }) => [styles.tab, pressed && styles.pressed]}>
      <SymbolView name={icon} size={22} tintColor={isFocused ? colors.primary : colors.muted} />
      <Text numberOfLines={1} style={[styles.label, isFocused && styles.active]}>{label}</Text>
    </Pressable>
  );
}

export default function MainTabs() {
  const insets = useSafeAreaInsets();
  const [accountOpen, setAccountOpen] = useState(false);
  return (
    <Tabs style={styles.container}>
      <TabSlot style={styles.slot} />
      <TabList asChild>
        <View style={StyleSheet.flatten([styles.bar, styles.inner, { height: 64 + insets.bottom, paddingBottom: insets.bottom }])}>
          <TabTrigger name="communication" href="/" asChild>
            <TabButton label="소통" icon={{ ios: 'person.2', android: 'group', web: 'group' }} />
          </TabTrigger>
          <TabButton label="탐색" disabled icon={{ ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' }} />
          <TabButton label="MY 태권도" disabled icon={{ ios: 'house', android: 'home', web: 'home' }} />
          <TabButton label="채팅" disabled icon={{ ios: 'bubble.left', android: 'chat_bubble', web: 'chat_bubble' }} />
          <TabButton label="내정보" isFocused={accountOpen} onPress={() => setAccountOpen(true)} icon={{ ios: 'person.crop.circle', android: 'account_circle', web: 'account_circle' }} />
        </View>
      </TabList>
      <Modal visible={accountOpen} transparent animationType="fade" onRequestClose={() => setAccountOpen(false)}>
        <View style={styles.overlay}>
          <Pressable accessibilityRole="button" accessibilityLabel="내정보 닫기" style={StyleSheet.absoluteFill} onPress={() => setAccountOpen(false)} />
          <View style={styles.dialog} accessibilityViewIsModal>
            <View style={styles.dialogHeader}>
              <Text role="heading" aria-level={2} style={styles.dialogTitle}>내정보</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={() => setAccountOpen(false)} style={styles.close}>
                <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={22} tintColor={colors.text} />
              </Pressable>
            </View>
            <SessionStatus onNavigate={() => setAccountOpen(false)} />
          </View>
        </View>
      </Modal>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  slot: { flex: 1, minHeight: 0 },
  bar: { backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
  inner: { width: '100%', maxWidth: 768, alignSelf: 'center', flexDirection: 'row', paddingHorizontal: 8, height: 64 },
  tab: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', gap: 5 },
  label: { fontSize: 11, lineHeight: 16, fontWeight: '600', color: colors.muted },
  active: { color: colors.primary, fontWeight: '800' },
  pressed: { opacity: 0.6 },
  overlay: { flex: 1, backgroundColor: '#00000066', alignItems: 'center', justifyContent: 'center', padding: 24 },
  dialog: { width: '100%', maxWidth: 380, padding: 20, borderRadius: 8, backgroundColor: colors.surface },
  dialogHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  dialogTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});

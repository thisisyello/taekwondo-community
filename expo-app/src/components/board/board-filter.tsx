import { ScrollView, Pressable, StyleSheet, Text } from 'react-native';

import { AuthColors as colors } from '@/constants/auth-theme';
import { BOARD_FILTER_OPTIONS, type BoardFilterType } from '@/types/board';

export default function BoardFilter({ value, onChange }: { value: BoardFilterType; onChange: (board: BoardFilterType) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.options}>
      {BOARD_FILTER_OPTIONS.map((option) => (
        <Pressable key={option.type} accessibilityRole="tab" accessibilityLabel={option.label} accessibilityState={{ selected: value === option.type }}
          onPress={() => onChange(option.type)} style={({ pressed }) => [styles.option, value === option.type && styles.selected, pressed && styles.pressed]}>
          <Text style={[styles.label, value === option.type && styles.selectedLabel]}>{option.label}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  options: { padding: 16, gap: 8 },
  option: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 6, backgroundColor: '#edeef3' },
  selected: { backgroundColor: colors.primary },
  label: { fontSize: 13, lineHeight: 20, fontWeight: '600', color: colors.muted },
  selectedLabel: { color: '#ffffff', fontWeight: '700' },
  pressed: { opacity: 0.7 },
});

import { SymbolView } from 'expo-symbols';
import { useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AuthColors as colors } from '@/constants/auth-theme';

type AuthFieldProps = Omit<ComponentProps<typeof TextInput>, 'style' | 'secureTextEntry'> & {
  id: string;
  label: string;
  error?: string;
  successMessage?: string;
  isPassword?: boolean;
};

export default function AuthField({ id, label, error, successMessage, isPassword = false, onFocus, onBlur, editable = true, ...inputProps }: AuthFieldProps) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const messageId = `${id}-message`;

  return (
    <View style={styles.field}>
      <Text nativeID={`${id}-label`} style={styles.label}>{label}</Text>
      <View style={styles.inputContainer}>
        <TextInput
          {...inputProps}
          nativeID={id}
          accessibilityLabel={label}
          aria-labelledby={`${id}-label`}
          aria-describedby={error || successMessage ? messageId : undefined}
          editable={editable}
          secureTextEntry={isPassword && !visible}
          placeholderTextColor={colors.muted}
          onFocus={(event) => { setFocused(true); onFocus?.(event); }}
          onBlur={(event) => { setFocused(false); onBlur?.(event); }}
          style={[styles.input, isPassword && styles.passwordInput, focused && styles.focused, Boolean(error) && styles.invalid]}
        />
        {isPassword && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${label} ${visible ? '숨기기' : '보기'}`}
            accessibilityState={{ selected: visible, disabled: !editable }}
            disabled={!editable}
            onPress={() => setVisible((previous) => !previous)}
            style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}>
            <SymbolView
              name={{ ios: visible ? 'eye.slash' : 'eye', android: visible ? 'visibility_off' : 'visibility', web: visible ? 'visibility_off' : 'visibility' }}
              size={22}
              tintColor={colors.muted}
            />
          </Pressable>
        )}
      </View>
      {error ? <Text nativeID={messageId} role="alert" style={styles.error}>{error}</Text>
        : successMessage ? <Text nativeID={messageId} role="status" style={styles.success}>{successMessage}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  label: { color: colors.text, fontSize: 14, lineHeight: 20, fontWeight: '600' },
  inputContainer: { position: 'relative' },
  input: { height: 52, width: '100%', borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 14, backgroundColor: colors.surface, color: colors.text, fontSize: 16 },
  passwordInput: { paddingRight: 56 },
  focused: { borderColor: colors.primary },
  invalid: { borderColor: colors.error },
  toggle: { position: 'absolute', right: 4, top: 4, height: 44, width: 44, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  error: { color: colors.error, fontSize: 12, lineHeight: 18 },
  success: { color: colors.primary, fontSize: 12, lineHeight: 18 },
});

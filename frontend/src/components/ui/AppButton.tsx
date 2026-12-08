import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ActivityIndicator, GestureResponderEvent, StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { Colors } from '@/theme/colors';

type Variant = 'primary' | 'success' | 'danger' | 'warning' | 'outline';

interface Props {
  label: string;
  onPress?: (e: GestureResponderEvent) => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  variant?: Variant;
  /** Smaller button for use inside cards / lists. */
  small?: boolean;
  style?: ViewStyle;
}

const BG: Record<Variant, string> = {
  primary: Colors.primary,
  success: Colors.success,
  danger: Colors.error,
  warning: Colors.warning,
  outline: Colors.surface,
};

export function AppButton({ label, onPress, loading, disabled, icon, variant = 'primary', small, style }: Props) {
  const isDisabled = disabled || loading;
  const outlined = variant === 'outline';
  const fg = outlined ? Colors.textPrimary : variant === 'warning' ? '#1A2433' : '#fff';

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!isDisabled }}
      onPress={isDisabled ? undefined : onPress}
      style={[
        styles.base,
        small ? styles.small : styles.regular,
        { backgroundColor: isDisabled && !outlined ? Colors.textMuted : BG[variant] },
        outlined && styles.outlined,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={small ? 15 : 18} color={fg} style={styles.icon} />}
          <Text style={[styles.label, { color: fg, fontSize: small ? 13 : 16 }]}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  regular: { height: 50, width: '100%' },
  small: { height: 38, paddingHorizontal: 14 },
  outlined: { borderWidth: 1.4, borderColor: Colors.border },
  icon: { marginRight: 6 },
  label: { fontWeight: '700' },
});

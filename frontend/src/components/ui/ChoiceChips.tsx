import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '@/theme/colors';

interface Props<T extends string> {
  label?: string;
  options: readonly T[];
  value: T | '';
  onChange: (value: T) => void;
  error?: string;
  disabled?: boolean;
}

/** Wrapping single-select pills — used for gender, order type, table and menu category. */
export function ChoiceChips<T extends string>({ label, options, value, onChange, error, disabled }: Props<T>) {
  return (
    <View style={{ width: '100%' }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.row}>
        {options.map((opt) => {
          const active = opt === value;
          return (
            <TouchableOpacity
              key={opt}
              disabled={disabled}
              onPress={() => onChange(opt)}
              accessibilityRole="radio"
              accessibilityState={{ selected: active, disabled }}
              style={[styles.chip, active && styles.chipActive, disabled && { opacity: 0.6 }]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13.5, fontWeight: '700', color: Colors.textPrimary, marginBottom: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { color: Colors.textPrimary, fontWeight: '600', fontSize: 13.5 },
  chipTextActive: { color: '#fff' },
  error: { marginTop: 6, fontSize: 12, color: Colors.error },
});

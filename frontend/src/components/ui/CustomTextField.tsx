import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { Colors } from '@/theme/colors';

interface Props extends Omit<TextInputProps, 'style'> {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  error?: string;
  secure?: boolean;
}

/** Labeled text field matching the Flutter app's `CustomTextField`. */
export function CustomTextField({ label, icon, error, secure = false, ...inputProps }: Props) {
  const [hidden, setHidden] = useState(secure);
  const isMultiline = !!inputProps.multiline;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.inputRow,
          isMultiline && styles.inputRowMultiline,
          error ? styles.inputRowError : undefined,
        ]}
      >
        <Ionicons
          name={icon}
          size={18}
          color={Colors.textSecondary}
          style={[styles.leftIcon, isMultiline && { marginTop: 2 }]}
        />
        <TextInput
          {...inputProps}
          secureTextEntry={secure ? hidden : false}
          placeholder={inputProps.placeholder ?? label}
          placeholderTextColor={Colors.textMuted}
          style={[styles.input, isMultiline && styles.inputMultiline]}
          textAlignVertical={isMultiline ? 'top' : 'center'}
        />
        {secure && (
          <Ionicons
            name={hidden ? 'eye-off-outline' : 'eye-outline'}
            size={19}
            color={Colors.textSecondary}
            onPress={() => setHidden((v) => !v)}
            suppressHighlighting
          />
        )}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { width: '100%' },
  label: {
    fontSize: 13.5,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
  },
  inputRowMultiline: {
    height: undefined,
    minHeight: 96,
    paddingVertical: 12,
    alignItems: 'flex-start',
  },
  inputRowError: {
    borderColor: Colors.error,
  },
  leftIcon: { marginRight: 10 },
  input: {
    flex: 1,
    fontSize: 15,
    color: Colors.textPrimary,
    height: '100%',
  },
  inputMultiline: {
    height: undefined,
    minHeight: 72,
  },
  error: {
    marginTop: 6,
    fontSize: 12,
    color: Colors.error,
  },
});

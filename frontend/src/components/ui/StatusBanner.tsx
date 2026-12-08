import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/theme/colors';

/** Inline success / error message block used by the forms. Renders nothing when empty. */
export function StatusBanner({ kind, message }: { kind: 'success' | 'error'; message?: string }) {
  if (!message) return null;
  return (
    <View style={[styles.box, { backgroundColor: kind === 'success' ? Colors.success : Colors.error }]}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: 10, paddingHorizontal: 14, paddingVertical: 14, marginBottom: 16, alignSelf: 'stretch' },
  text: { color: '#fff', fontSize: 13, lineHeight: 18 },
});

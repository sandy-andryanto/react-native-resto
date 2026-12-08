import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/theme/colors';
import { AppButton } from './AppButton';

interface Props {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({ visible, title, message, confirmLabel = 'Yes, Continue', cancelLabel = 'Cancel', loading, onConfirm, onCancel }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.box}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.row}>
            <AppButton label={confirmLabel} onPress={onConfirm} loading={loading} small style={{ flex: 1 }} />
            <AppButton label={cancelLabel} onPress={onCancel} disabled={loading} variant="danger" small style={{ flex: 1 }} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 24 },
  box: { backgroundColor: Colors.surface, borderRadius: 14, padding: 20 },
  title: { fontSize: 17, fontWeight: '800', color: Colors.textPrimary, marginBottom: 8 },
  message: { fontSize: 14, color: Colors.textSecondary, marginBottom: 18, lineHeight: 20 },
  row: { flexDirection: 'row', gap: 10 },
});

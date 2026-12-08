import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Colors } from '@/theme/colors';
import { Order } from '@/types/order';
import { formatDateTime, money } from '@/utils/format';

function Row({ label, value, bold, color }: { label: string; value: string; bold?: boolean; color?: string }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.label, bold && styles.bold]}>{label}</Text>
      <Text style={[styles.value, bold && styles.bold, color ? { color } : null]}>{`: ${value}`}</Text>
    </View>
  );
}

/** Order summary card. Pass action buttons as children. */
export function OrderCard({ order, children }: { order: Order; children?: React.ReactNode }) {
  return (
    <Card>
      <Row label="Order ID" value={order.orderNumber} />
      <Row label="Order Type" value={order.orderType} />
      <Row label="Order Date" value={formatDateTime(order.createdAt)} />
      <Row label="Customer Name" value={order.customerName} />
      <Row label="Cashier Name" value={order.cashierName} />
      {order.orderType === 'Dine In' ? <Row label="Table" value={order.tableNumber} /> : null}
      <Row label="Total Item" value={`${order.totalItem} Pieces`} bold color={Colors.success} />
      <Row label="Total Paid" value={money(order.totalPaid)} bold color={Colors.success} />
      {children ? <View style={styles.actions}>{children}</View> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: 3 },
  label: { flex: 3, fontSize: 13, color: Colors.textPrimary },
  value: { flex: 5, fontSize: 13, color: Colors.textPrimary },
  bold: { fontWeight: '700' },
  actions: { marginTop: 10, gap: 6 },
});

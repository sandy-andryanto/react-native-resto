import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { Card } from '@/components/ui/Card';
import { SkeletonList } from '@/components/ui/Skeleton';
import { Colors } from '@/theme/colors';
import { CartRow, Order } from '@/types/order';
import { money } from '@/utils/format';
import { MenuThumb } from './MenuThumb';

/** Read-only list of the items on an order, shared by History and Current Orders. */
export function OrderDetailPanel({
  loading,
  order,
  cart,
  onBack,
}: {
  loading: boolean;
  order: Order | null;
  cart: CartRow[];
  onBack: () => void;
}) {
  if (loading) return <SkeletonList count={3} />;
  return (
    <View>
      {cart.map((item) => (
        <Card key={item.id}>
          <View style={styles.line}>
            <MenuThumb uri={item.menuImage} />
            <View style={styles.info}>
              <Text style={styles.name}>{item.menuName}</Text>
              <Text style={[styles.sub, { color: Colors.primary }]}>{`${money(item.price)} x ${item.qty}`}</Text>
              <Text style={[styles.sub, { color: Colors.error }]}>{money(item.total)}</Text>
            </View>
          </View>
        </Card>
      ))}
      <Card>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Paid</Text>
          <Text style={styles.totalValue}>{money(order?.totalPaid)}</Text>
        </View>
      </Card>
      <AppButton label="Back To List" variant="danger" small onPress={onBack} />
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', gap: 12 },
  info: { flex: 1, justifyContent: 'center', gap: 4 },
  name: { fontWeight: '700', color: Colors.textPrimary },
  sub: { fontWeight: '700', fontSize: 12.5 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontWeight: '700', color: Colors.success },
  totalValue: { fontWeight: '700', color: Colors.success },
});

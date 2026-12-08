import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EditorInitial, OrderEditor } from '@/components/orders/OrderEditor';
import { AppButton } from '@/components/ui/AppButton';
import { SkeletonList } from '@/components/ui/Skeleton';
import { StatusBanner } from '@/components/ui/StatusBanner';
import { OrderDetail, orderService } from '@/services/orderService';
import { Colors } from '@/theme/colors';
import { OrderType } from '@/types/order';
import { CartLine, round2 } from '@/utils/cart';

export default function CheckoutOrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const orderId = Array.isArray(id) ? id[0] : id;
  const [detail, setDetail] = useState<OrderDetail | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!orderId) return;
    let alive = true;
    setError('');
    orderService.detail(orderId).then((res) => {
      if (!alive) return;
      if (res.success) setDetail(res.data);
      else setError(res.message);
    });
    return () => {
      alive = false;
    };
  }, [orderId, attempt]);

  const initial: EditorInitial | null = useMemo(() => {
    if (!detail) return null;
    const { order, cart, menus } = detail;
    // Rebuild editable lines from the saved cart rows, enriched with category/rating from the menu.
    const lines: CartLine[] = cart.map((row) => {
      const menu = menus.find((m) => m.name === row.menuName);
      return {
        id: menu?.id ?? row.id,
        name: row.menuName,
        image: row.menuImage ?? menu?.image ?? null,
        category: menu?.category ?? '',
        rating: menu?.rating ?? 0,
        price: row.price,
        qty: row.qty,
        total: round2(row.price * row.qty),
      };
    });
    return {
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      orderType: (order.orderType === 'Take Away' ? 'Take Away' : 'Dine In') as OrderType,
      tableNumber: order.tableNumber,
      cart: lines,
    };
  }, [detail]);

  if (error) {
    return (
      <View style={{ padding: 16, gap: 12 }}>
        <StatusBanner kind="error" message={error} />
        <AppButton label="Try Again" icon="refresh" onPress={() => setAttempt((n) => n + 1)} />
      </View>
    );
  }
  if (!detail || !initial) {
    return <View style={{ padding: 12 }}><SkeletonList count={5} /></View>;
  }
  if (detail.order.status === 1) {
    return (
      <View style={styles.done}>
        <Text style={styles.doneText}>This order has already been completed.</Text>
        <AppButton label="Back" variant="outline" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <OrderEditor
      mode="checkout"
      menus={detail.menus}
      tables={[]}
      initial={initial}
      onSaved={() => router.replace('/(app)/(tabs)')}
    />
  );
}

const styles = StyleSheet.create({
  done: { padding: 24, gap: 16 },
  doneText: { textAlign: 'center', fontWeight: '700', color: Colors.textSecondary },
});

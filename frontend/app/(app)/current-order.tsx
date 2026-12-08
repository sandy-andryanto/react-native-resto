import { router } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text } from 'react-native';
import { OrderCard } from '@/components/orders/OrderCard';
import { OrderDetailPanel } from '@/components/orders/OrderDetailPanel';
import { AppButton } from '@/components/ui/AppButton';
import { Card } from '@/components/ui/Card';
import { SkeletonList } from '@/components/ui/Skeleton';
import { StatusBanner } from '@/components/ui/StatusBanner';
import { useFocusLoad } from '@/hooks/useFocusLoad';
import { orderService } from '@/services/orderService';
import { Colors } from '@/theme/colors';
import { CartRow, Order } from '@/types/order';

export default function CurrentOrderScreen() {
  const { data, loading, refreshing, error, refresh, retry } = useFocusLoad(orderService.pending);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detail, setDetail] = useState<{ order: Order; cart: CartRow[] } | null>(null);
  const [detailError, setDetailError] = useState('');

  const openDetail = useCallback(async (id: number) => {
    setDetailId(id);
    setDetail(null);
    setDetailError('');
    setDetailLoading(true);
    const res = await orderService.detail(id);
    setDetailLoading(false);
    if (res.success) setDetail({ order: res.data.order, cart: res.data.cart });
    else {
      setDetailId(null);
      setDetailError(res.message);
    }
  }, []);

  if (detailId !== null) {
    return (
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
        <OrderDetailPanel loading={detailLoading} order={detail?.order ?? null} cart={detail?.cart ?? []} onBack={() => setDetailId(null)} />
      </ScrollView>
    );
  }

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
      <StatusBanner kind="error" message={detailError || error} />
      {loading && !data ? (
        <SkeletonList count={4} height={200} />
      ) : error && !data ? (
        <AppButton label="Try Again" icon="refresh" onPress={retry} />
      ) : !data || data.length === 0 ? (
        <Card><Text style={styles.empty}>No open orders. Everything has been paid.</Text></Card>
      ) : (
        data.map((o) => (
          <OrderCard key={o.id} order={o}>
            <AppButton label="Show Detail Order" small onPress={() => openDetail(o.id)} />
            <AppButton label="Checkout Order" variant="danger" small onPress={() => router.push({ pathname: '/(app)/checkout/[id]', params: { id: String(o.id) } })} />
          </OrderCard>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 12, paddingBottom: 40 },
  empty: { textAlign: 'center', fontWeight: '700', fontSize: 12.5, color: Colors.textSecondary },
});

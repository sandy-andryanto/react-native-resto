import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { OrderCard } from '@/components/orders/OrderCard';
import { OrderDetailPanel } from '@/components/orders/OrderDetailPanel';
import { AppButton } from '@/components/ui/AppButton';
import { Card } from '@/components/ui/Card';
import { CustomTextField } from '@/components/ui/CustomTextField';
import { SkeletonList } from '@/components/ui/Skeleton';
import { StatusBanner } from '@/components/ui/StatusBanner';
import { HISTORY_PAGE_SIZE } from '@/constants';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { historyService } from '@/services/orderService';
import { Colors } from '@/theme/colors';
import { CartRow, Order } from '@/types/order';
import { useFocusEffect } from 'expo-router';

export default function HistoryScreen() {
  const [search, setSearch] = useState('');
  const debounced = useDebouncedValue(search, 400);

  const [items, setItems] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [detailId, setDetailId] = useState<number | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detail, setDetail] = useState<{ order: Order; cart: CartRow[] } | null>(null);

  const seq = useRef(0); // ignore responses from superseded requests

  /** Loads page 1 for the current search (also used for pull-to-refresh and tab focus). */
  const loadFirst = useCallback(
    async (mode: 'initial' | 'refresh' | 'silent') => {
      const mine = ++seq.current;
      if (mode === 'initial') setLoading(true);
      if (mode === 'refresh') setRefreshing(true);
      const res = await historyService.list({ page: 1, search: debounced });
      if (mine !== seq.current) return;
      if (res.success) {
        setItems(res.data);
        setPage(1);
        setHasMore(res.data.length >= HISTORY_PAGE_SIZE);
        setError('');
      } else {
        setError(res.message);
      }
      setLoading(false);
      setRefreshing(false);
    },
    [debounced],
  );

  // New search term → show the skeleton and restart from page 1.
  useEffect(() => {
    loadFirst('initial');
  }, [loadFirst]);

  // Coming back to the tab refreshes silently so new checkouts show up.
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      loadFirst('silent');
    }, [loadFirst]),
  );

  const loadMore = async () => {
    if (loadingMore || loading || !hasMore) return;
    setLoadingMore(true);
    const mine = seq.current;
    const next = page + 1; // `page` is always current here (the old code captured a stale value)
    const res = await historyService.list({ page: next, search: debounced });
    if (mine !== seq.current) return setLoadingMore(false);
    if (res.success) {
      setItems((prev) => [...prev, ...res.data.filter((o) => !prev.some((p) => p.id === o.id))]);
      setPage(next);
      setHasMore(res.data.length >= HISTORY_PAGE_SIZE);
    }
    setLoadingMore(false);
  };

  const openDetail = async (id: number) => {
    setDetailId(id);
    setDetail(null);
    setDetailLoading(true);
    const res = await historyService.detail(id);
    setDetailLoading(false);
    if (res.success) setDetail(res.data);
    else {
      setDetailId(null);
      setError(res.message);
    }
  };

  if (detailId !== null) {
    return (
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
        <OrderDetailPanel loading={detailLoading} order={detail?.order ?? null} cart={detail?.cart ?? []} onBack={() => setDetailId(null)} />
      </ScrollView>
    );
  }

  return (
    <FlatList
      style={{ flex: 1 }}
      contentContainerStyle={styles.content}
      data={loading ? [] : items}
      keyExtractor={(o) => String(o.id)}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadFirst('refresh')} />}
      onEndReached={loadMore}
      onEndReachedThreshold={0.4}
      ListHeaderComponent={
        <View style={{ marginBottom: 12, gap: 12 }}>
          <CustomTextField label="Search Order" icon="search-outline" value={search} onChangeText={setSearch} placeholder="Order, table, customer or cashier" />
          <StatusBanner kind="error" message={error} />
        </View>
      }
      ListEmptyComponent={
        loading ? (
          <SkeletonList count={6} height={150} />
        ) : error ? (
          <AppButton label="Try Again" icon="refresh" onPress={() => loadFirst('initial')} />
        ) : (
          <Card><Text style={styles.empty}>No Data Available in Order Record</Text></Card>
        )
      }
      renderItem={({ item }) => (
        <OrderCard order={item}>
          <AppButton label="Show Detail Order" small onPress={() => openDetail(item.id)} />
        </OrderCard>
      )}
      ListFooterComponent={loadingMore ? <ActivityIndicator style={{ marginVertical: 16 }} color={Colors.primary} /> : <View style={{ height: 70 }} />}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 12 },
  empty: { textAlign: 'center', fontWeight: '700', fontSize: 12.5, color: Colors.textSecondary },
});

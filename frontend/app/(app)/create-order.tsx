import { router } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';
import { EditorInitial, OrderEditor } from '@/components/orders/OrderEditor';
import { AppButton } from '@/components/ui/AppButton';
import { SkeletonList } from '@/components/ui/Skeleton';
import { StatusBanner } from '@/components/ui/StatusBanner';
import { orderService } from '@/services/orderService';
import { MenuItem, TableInfo } from '@/types/menu';
import { newOrderNumber } from '@/utils/format';
import { useEffect } from 'react';

export default function CreateOrderScreen() {
  const [data, setData] = useState<{ menus: MenuItem[]; tables: TableInfo[] } | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    setError('');
    orderService.items().then((res) => {
      if (!alive) return;
      if (res.success) setData(res.data);
      else setError(res.message);
    });
    return () => {
      alive = false;
    };
  }, [attempt]);

  // Computed once per successful load so typing in the editor never regenerates the order number.
  const initial: EditorInitial | null = useMemo(() => {
    if (!data) return null;
    const orderNumber = newOrderNumber();
    return {
      orderNumber,
      customerName: `Customer ${orderNumber.slice(-5)}`,
      orderType: 'Dine In',
      tableNumber: data.tables[0]?.name ?? '', // pre-select what the UI shows (old bug: shown but not selected)
      cart: [],
    };
  }, [data]);

  const done = useCallback(() => router.replace('/(app)/(tabs)'), []);

  if (error) {
    return (
      <View style={{ padding: 16, gap: 12 }}>
        <StatusBanner kind="error" message={error} />
        <AppButton label="Try Again" icon="refresh" onPress={() => setAttempt((n) => n + 1)} />
      </View>
    );
  }
  if (!data || !initial) {
    return <View style={{ padding: 12 }}><SkeletonList count={6} /></View>;
  }

  return <OrderEditor mode="create" menus={data.menus} tables={data.tables.map((t) => t.name)} initial={initial} onSaved={done} />;
}

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { Card } from '@/components/ui/Card';
import { MenuThumb } from '@/components/orders/MenuThumb';
import { Rating } from '@/components/ui/Rating';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusBanner } from '@/components/ui/StatusBanner';
import { useFocusLoad } from '@/hooks/useFocusLoad';
import { homeService } from '@/services/homeService';
import { Colors } from '@/theme/colors';
import { money } from '@/utils/format';

function Stat({ icon, color, label, value }: { icon: keyof typeof Ionicons.glyphMap; color: string; label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Ionicons name={icon} size={28} color={color} />
      <Text style={[styles.statLabel, { color }]}>{label}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const { data, loading, refreshing, error, refresh, retry } = useFocusLoad(homeService.summary);
  const maxRating = data?.products[0]?.rating ?? 0;

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
    >
      {error && !data ? (
        <>
          <StatusBanner kind="error" message={error} />
          <AppButton label="Try Again" icon="refresh" onPress={retry} />
        </>
      ) : null}

      <Card title="Summary">
        {loading || !data ? (
          <Skeleton height={80} />
        ) : (
          <View style={styles.statRow}>
            <Stat icon="cash-outline" color={Colors.success} label="Revenue" value={money(data.totalSales)} />
            <Stat icon="cart-outline" color={Colors.primary} label="Orders" value={`${data.totalOrders} Sales`} />
            <Stat icon="restaurant-outline" color={Colors.error} label="Dine In" value={`${data.totalDineIn} Orders`} />
            <Stat icon="bag-handle-outline" color={Colors.purple} label="Take Away" value={`${data.totalTakeAway} Orders`} />
          </View>
        )}
      </Card>

      <Card title="Dine In Tables">
        {loading || !data ? (
          <Skeleton height={140} />
        ) : data.tables.length === 0 ? (
          <Text style={styles.empty}>No tables configured.</Text>
        ) : (
          <View style={styles.tableGrid}>
            {data.tables.map((t) => (
              <View key={t.id} style={styles.table}>
                <Image source={require('../../../assets/table.png')} style={styles.tableImg} resizeMode="contain" />
                <Text style={styles.tableName}>{t.name}</Text>
                <View style={[styles.pill, { backgroundColor: t.status === 1 ? Colors.success : Colors.error }]}>
                  <Text style={styles.pillText}>{t.status === 1 ? 'Available' : 'Reserved'}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </Card>

      <Card title="Best Seller">
        {loading || !data ? (
          <Skeleton height={150} />
        ) : data.products.length === 0 ? (
          <Text style={styles.empty}>No menu items yet.</Text>
        ) : (
          data.products.map((p) => (
            <View key={p.id} style={styles.product}>
              <MenuThumb uri={p.image} />
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={styles.productName}>{p.name}</Text>
                <Text style={[styles.productPrice]}>{money(p.price)}</Text>
                <Rating rating={p.rating} maxRating={maxRating} />
              </View>
            </View>
          ))
        )}
      </Card>
      <View style={{ height: 70 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 12 },
  statRow: { flexDirection: 'row' },
  stat: { flex: 1, alignItems: 'center', gap: 4 },
  statLabel: { fontSize: 10.5, fontWeight: '700' },
  statValue: { fontSize: 12.5, fontWeight: '800', textAlign: 'center' },
  tableGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  table: { width: '33.33%', alignItems: 'center', marginBottom: 12 },
  tableImg: { width: 64, height: 64 },
  tableName: { marginVertical: 4, fontWeight: '700', color: Colors.textPrimary, fontSize: 13 },
  pill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  pillText: { color: '#fff', fontSize: 10.5, fontWeight: '700' },
  product: { flexDirection: 'row', gap: 12, marginBottom: 12, alignItems: 'center' },
  productName: { fontWeight: '700', color: Colors.textPrimary },
  productPrice: { fontWeight: '700', fontSize: 12.5, color: Colors.success },
  empty: { textAlign: 'center', color: Colors.textSecondary, fontSize: 12.5 },
});

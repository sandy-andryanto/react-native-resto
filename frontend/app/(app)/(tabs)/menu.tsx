import React, { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MenuThumb } from '@/components/orders/MenuThumb';
import { AppButton } from '@/components/ui/AppButton';
import { Card } from '@/components/ui/Card';
import { ChoiceChips } from '@/components/ui/ChoiceChips';
import { CustomTextField } from '@/components/ui/CustomTextField';
import { Rating } from '@/components/ui/Rating';
import { SkeletonList } from '@/components/ui/Skeleton';
import { StatusBanner } from '@/components/ui/StatusBanner';
import { MENU_CATEGORIES } from '@/constants';
import { useFocusLoad } from '@/hooks/useFocusLoad';
import { menuService } from '@/services/menuService';
import { Colors } from '@/theme/colors';
import { money } from '@/utils/format';

const ALL = 'All Category';

export default function MenuScreen() {
  const { data, loading, refreshing, error, refresh, retry } = useFocusLoad(menuService.list);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>(ALL);

  const maxRating = useMemo(() => Math.max(0, ...(data ?? []).map((m) => m.rating)), [data]);
  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data ?? []).filter(
      (m) =>
        (category === ALL || m.category.toLowerCase() === category.toLowerCase()) &&
        (!q || m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)),
    );
  }, [data, search, category]);

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
    >
      {error && !data ? (
        <>
          <StatusBanner kind="error" message={error} />
          <AppButton label="Try Again" icon="refresh" onPress={retry} />
        </>
      ) : null}

      {loading && !data ? (
        <SkeletonList count={8} />
      ) : data ? (
        <>
          <CustomTextField label="Search Menu" icon="search-outline" value={search} onChangeText={setSearch} placeholder="Please enter your keyword" />
          <View style={{ height: 12 }} />
          <ChoiceChips options={[ALL, ...MENU_CATEGORIES]} value={category} onChange={setCategory} />
          <View style={{ height: 12 }} />
          {items.length === 0 ? (
            <Card><Text style={styles.empty}>No menu items found.</Text></Card>
          ) : (
            items.map((m) => (
              <Card key={m.id}>
                <View style={styles.row}>
                  <MenuThumb uri={m.image} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={styles.name}>{m.name}</Text>
                    <Text style={styles.price}>{money(m.price)}</Text>
                    <Rating rating={m.rating} maxRating={maxRating} />
                  </View>
                </View>
              </Card>
            ))
          )}
        </>
      ) : null}
      <View style={{ height: 70 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 12 },
  row: { flexDirection: 'row', gap: 12 },
  name: { fontWeight: '700', color: Colors.textPrimary },
  price: { fontWeight: '700', fontSize: 12.5, color: Colors.success },
  empty: { textAlign: 'center', color: Colors.textSecondary, fontSize: 12.5, fontWeight: '600' },
});

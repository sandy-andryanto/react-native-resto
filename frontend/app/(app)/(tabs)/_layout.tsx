import { Ionicons } from '@expo/vector-icons';
import { router, Tabs, usePathname } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ColorValue, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { orderService } from '@/services/orderService';
import { Colors } from '@/theme/colors';

type IconName = keyof typeof Ionicons.glyphMap;
const tabIcon = (active: IconName, inactive: IconName) =>
  function TabIcon({ color, focused, size }: { color: ColorValue; focused: boolean; size: number }) {
    return <Ionicons name={focused ? active : inactive} color={color} size={size} />;
  };

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const [pending, setPending] = useState(0);
  const barHeight = 58 + insets.bottom;

  // Bell badge = number of open (not yet paid) orders. Re-checked whenever the user switches tab.
  useEffect(() => {
    let alive = true;
    orderService.pending().then((res) => alive && res.success && setPending(res.data.length));
    return () => {
      alive = false;
    };
  }, [pathname]);

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerShadowVisible: false,
          headerStyle: { backgroundColor: Colors.surface },
          headerTitleStyle: { fontWeight: '800', color: Colors.textPrimary },
          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: Colors.textMuted,
          tabBarStyle: {
            backgroundColor: Colors.surface,
            borderTopColor: Colors.border,
            height: barHeight,
            paddingBottom: 6 + insets.bottom,
            paddingTop: 6,
          },
          tabBarLabelStyle: { fontSize: 11.5, fontWeight: '700' },
          headerRight: () =>
            pending > 0 ? (
              <TouchableOpacity
                style={styles.bell}
                onPress={() => router.push('/(app)/current-order')}
                accessibilityLabel={`${pending} open orders`}
              >
                <Ionicons name="notifications" size={20} color="#fff" />
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{pending}</Text>
                </View>
              </TouchableOpacity>
            ) : null,
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: tabIcon('home', 'home-outline') }} />
        <Tabs.Screen name="history" options={{ title: 'History', tabBarIcon: tabIcon('calendar', 'calendar-outline') }} />
        <Tabs.Screen name="menu" options={{ title: 'Menu', tabBarIcon: tabIcon('restaurant', 'restaurant-outline') }} />
        <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: tabIcon('person', 'person-outline') }} />
      </Tabs>

      {/* New-order button floats above the tab bar, centred (no hard-coded pixel offsets). */}
      <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { justifyContent: 'flex-end', alignItems: 'center', paddingBottom: barHeight + 10 }]}>
        <TouchableOpacity
          style={styles.fab}
          onPress={() => router.push('/(app)/create-order')}
          accessibilityRole="button"
          accessibilityLabel="Create order"
        >
          <Ionicons name="add" size={30} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bell: { backgroundColor: Colors.accent, width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  badge: { position: 'absolute', top: -4, right: -4, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: Colors.error, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeText: { color: '#fff', fontSize: 10.5, fontWeight: '800' },
  fab: {
    width: 58, height: 58, borderRadius: 29, backgroundColor: Colors.error, alignItems: 'center', justifyContent: 'center',
    elevation: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.25, shadowRadius: 4,
  },
});

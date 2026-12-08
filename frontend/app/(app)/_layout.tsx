import { Redirect, Stack } from 'expo-router';
import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { Colors } from '@/theme/colors';

export default function AppLayout() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;

  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: Colors.surface },
        headerTitleStyle: { fontWeight: '800', color: Colors.textPrimary },
        headerTintColor: Colors.textPrimary,
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="create-order" options={{ title: 'Create Order' }} />
      <Stack.Screen name="current-order" options={{ title: 'Current Orders' }} />
      <Stack.Screen name="checkout/[id]" options={{ title: 'Checkout Order' }} />
      <Stack.Screen name="change-password" options={{ title: 'Change Password' }} />
    </Stack>
  );
}

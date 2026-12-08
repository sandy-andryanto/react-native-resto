import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LottieSplash } from '@/components/ui/LottieSplash';
import { APP_TITLE, Endpoints } from '@/constants';
import { useAuth } from '@/context/AuthContext';
import { apiClient } from '@/services/apiClient';
import { profileService } from '@/services/profileService';

const MIN_SPLASH_MS = 1200;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Boot sequence: ping the API → restore the stored session → validate it with /profile/detail
 * → route to the tabs or the login screen. A failed ping shows the "disconnected" screen with Retry.
 */
export default function SplashRoute() {
  const { restoreSession, setUser, logout } = useAuth();
  const [offline, setOffline] = useState(false);
  const alive = useRef(true);

  const boot = useCallback(async () => {
    setOffline(false);
    const [ping] = await Promise.all([apiClient.get(Endpoints.ping, { auth: false }), wait(MIN_SPLASH_MS)]);
    if (!alive.current) return;
    if (!ping.success) return setOffline(true);

    const hasToken = await restoreSession();
    if (!alive.current) return;
    if (!hasToken) return router.replace('/(auth)/login');

    const profile = await profileService.getProfile();
    if (!alive.current) return;
    if (profile.success) {
      setUser(profile.data);
      return router.replace('/(app)/(tabs)');
    }
    // 401 is handled globally (session cleared + redirect to login). For other errors keep the cached session.
    if (profile.statusCode === 401) return;
    const cached = await restoreSession();
    if (cached) return router.replace('/(app)/(tabs)');
    await logout();
    router.replace('/(auth)/login');
  }, [restoreSession, setUser, logout]);

  useEffect(() => {
    alive.current = true;
    boot();
    return () => {
      alive.current = false;
    };
  }, [boot]);

  return offline ? (
    <LottieSplash
      kind="disconnected"
      subtitle="Sorry, we could not reach the server. Check your connection and the API URL, then try again."
      onRetry={boot}
    />
  ) : (
    <LottieSplash kind="loading" title={APP_TITLE} subtitle="Version 1.0" />
  );
}

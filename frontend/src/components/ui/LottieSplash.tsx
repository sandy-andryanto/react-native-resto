import LottieView from 'lottie-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/theme/colors';
import { AppButton } from './AppButton';

type Kind = 'loading' | 'disconnected';

/**
 * Full-screen branded splash / error screen. Uses lottie-react-native — the previous
 * `@lottiefiles/react-lottie-player` renders to a browser DOM and cannot work in React Native.
 */
export function LottieSplash({ kind, title, subtitle, onRetry }: { kind: Kind; title?: string; subtitle?: string; onRetry?: () => void }) {
  const source = kind === 'loading' ? require('@/json/Animation.json') : require('@/json/Disconnect.json');
  return (
    <View style={styles.container}>
      <LottieView source={source} autoPlay loop style={styles.animation} />
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {onRetry ? (
        <View style={styles.retry}>
          <AppButton label="Try Again" icon="refresh" variant="warning" onPress={onRetry} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  animation: { width: 260, height: 260 },
  title: { marginTop: 8, textAlign: 'center', fontSize: 25, color: '#fff', fontWeight: '700' },
  subtitle: { marginTop: 6, textAlign: 'center', fontSize: 13.5, color: 'rgba(255,255,255,0.85)', lineHeight: 20 },
  retry: { marginTop: 24, width: '100%', maxWidth: 260 },
});

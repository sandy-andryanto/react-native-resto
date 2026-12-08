import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/theme/colors';

export function AuthHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={styles.wrap}>
      <Image source={require('../../../assets/logo.png')} style={styles.logo} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', marginTop: 24, marginBottom: 24 },
  logo: { width: 96, height: 96, marginBottom: 16 },
  title: { fontSize: 23, fontWeight: '800', color: Colors.textPrimary, textAlign: 'center' },
  subtitle: { marginTop: 8, fontSize: 13, color: Colors.textSecondary, textAlign: 'center', lineHeight: 19 },
});

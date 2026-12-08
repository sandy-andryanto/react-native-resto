import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Colors } from '@/theme/colors';

export function MenuThumb({ uri, size = 70 }: { uri?: string | null; size?: number }) {
  if (!uri) {
    return (
      <View style={[styles.box, styles.placeholder, { width: size, height: size }]}>
        <Ionicons name="fast-food-outline" size={size * 0.4} color={Colors.textMuted} />
      </View>
    );
  }
  return <Image source={{ uri }} style={[styles.box, { width: size, height: size }]} />;
}

const styles = StyleSheet.create({
  box: { borderRadius: 8, borderWidth: 1, borderColor: '#EEE' },
  placeholder: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#F1F3F8' },
});

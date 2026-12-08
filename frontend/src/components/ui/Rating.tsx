import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { View } from 'react-native';
import { Colors } from '@/theme/colors';
import { starCount } from '@/utils/cart';

const STARS = 10;

/** Ten small stars, filled relative to the best-rated item (`maxRating`). */
export function Rating({ rating, maxRating }: { rating: number; maxRating: number }) {
  const filled = starCount(rating, maxRating, STARS);
  return (
    <View style={{ flexDirection: 'row' }} accessibilityLabel={`Rating ${filled} of ${STARS}`}>
      {Array.from({ length: STARS }, (_, i) => (
        <Ionicons key={i} name={i < filled ? 'star' : 'star-outline'} size={12} color={Colors.accent} />
      ))}
    </View>
  );
}

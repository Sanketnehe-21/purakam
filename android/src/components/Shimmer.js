import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { SIZES } from '../theme';

export default function Shimmer({ style, colors }) {
  const pulseAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.8,
          duration: 850,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.3,
          duration: 850,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);

  // Dynamic light/dark backgrounds based on theme
  const backgroundColor = colors?.border || '#e5e7eb';

  return (
    <Animated.View
      style={[
        styles.shimmer,
        {
          opacity: pulseAnim,
          backgroundColor,
        },
        style,
      ]}
    />
  );
}

export function HomeShimmer({ colors }) {
  return (
    <View style={styles.shimmerContainer}>
      <View style={{ marginBottom: 22, marginTop: 10 }}>
        <Shimmer style={{ width: 120, height: 14, marginBottom: 8 }} colors={colors} />
        <Shimmer style={{ width: 220, height: 26, borderRadius: 6 }} colors={colors} />
      </View>

      <Shimmer style={{ height: 48, borderRadius: 999, marginBottom: 20 }} colors={colors} />

      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
        <Shimmer style={{ flex: 1, height: 60, borderRadius: 12 }} colors={colors} />
        <Shimmer style={{ flex: 1, height: 60, borderRadius: 12 }} colors={colors} />
        <Shimmer style={{ flex: 1, height: 60, borderRadius: 12 }} colors={colors} />
      </View>

      <Shimmer style={{ width: 150, height: 18, marginBottom: 14 }} colors={colors} />
      <View style={{ flexDirection: 'row', gap: 16, marginBottom: 26 }}>
        {[1, 2, 3, 4].map((i) => (
          <View key={i} style={{ alignItems: 'center', width: 64 }}>
            <Shimmer style={{ width: 56, height: 56, borderRadius: 18, marginBottom: 8 }} colors={colors} />
            <Shimmer style={{ width: 44, height: 10, borderRadius: 4 }} colors={colors} />
          </View>
        ))}
      </View>

      <Shimmer style={{ width: 130, height: 18, marginBottom: 14 }} colors={colors} />
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 26 }}>
        {[1, 2].map((i) => (
          <Shimmer key={i} style={{ flex: 1, height: 76, borderRadius: 16 }} colors={colors} />
        ))}
      </View>

      <Shimmer style={{ width: 170, height: 18, marginBottom: 14 }} colors={colors} />
      {[1, 2].map((i) => (
        <View key={i} style={styles.providerRow}>
          <Shimmer style={{ width: 44, height: 44, borderRadius: 22, marginRight: 12 }} colors={colors} />
          <View style={{ flex: 1 }}>
            <Shimmer style={{ width: 100, height: 14, marginBottom: 6 }} colors={colors} />
            <Shimmer style={{ width: 140, height: 10 }} colors={colors} />
          </View>
          <Shimmer style={{ width: 48, height: 14 }} colors={colors} />
        </View>
      ))}
    </View>
  );
}

export function ServicesShimmer({ colors }) {
  return (
    <View style={styles.shimmerContainer}>
      <View style={{ marginBottom: 18, marginTop: 10 }}>
        <Shimmer style={{ width: 180, height: 26, marginBottom: 8 }} colors={colors} />
        <Shimmer style={{ width: '90%', height: 14 }} colors={colors} />
      </View>

      <View style={styles.gridContainer}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Shimmer key={i} style={styles.gridBox} colors={colors} />
        ))}
      </View>

      <View style={{ borderTopWidth: 1, borderColor: colors?.border || '#e5e7eb', marginVertical: 12 }} />

      <Shimmer style={{ width: 190, height: 26, marginBottom: 10 }} colors={colors} />
      <Shimmer style={{ height: 46, borderRadius: 999, marginBottom: 16 }} colors={colors} />

      {[1, 2, 3].map((i) => (
        <View key={i} style={styles.providerRow}>
          <Shimmer style={{ width: 44, height: 44, borderRadius: 22, marginRight: 12 }} colors={colors} />
          <View style={{ flex: 1 }}>
            <Shimmer style={{ width: 100, height: 14, marginBottom: 6 }} colors={colors} />
            <Shimmer style={{ width: 150, height: 10 }} colors={colors} />
          </View>
          <Shimmer style={{ width: 50, height: 14 }} colors={colors} />
        </View>
      ))}
    </View>
  );
}

export function BookingsShimmer({ colors }) {
  return (
    <View style={styles.shimmerContainer}>
      <Shimmer style={{ width: 150, height: 24, marginBottom: 16, marginTop: 10 }} colors={colors} />

      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
        {[1, 2, 3].map((i) => (
          <Shimmer key={i} style={{ width: 80, height: 32, borderRadius: 20 }} colors={colors} />
        ))}
      </View>

      {[1, 2].map((i) => (
        <View key={i} style={[styles.card, { borderColor: colors?.border || '#e5e7eb' }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <Shimmer style={{ width: 130, height: 14 }} colors={colors} />
            <Shimmer style={{ width: 70, height: 18, borderRadius: 6 }} colors={colors} />
          </View>

          <View style={{ gap: 10, marginBottom: 14 }}>
            <Shimmer style={{ width: '50%', height: 12 }} colors={colors} />
            <Shimmer style={{ width: '70%', height: 12 }} colors={colors} />
            <Shimmer style={{ width: '85%', height: 12 }} colors={colors} />
          </View>

          <View style={{ borderTopWidth: 1, borderColor: colors?.border || '#e5e7eb', marginVertical: 12 }} />

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Shimmer style={{ width: 80, height: 8, marginBottom: 4 }} colors={colors} />
              <Shimmer style={{ width: 50, height: 16 }} colors={colors} />
            </View>
            <Shimmer style={{ width: 90, height: 34, borderRadius: 8 }} colors={colors} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  shimmer: {
    borderRadius: 8,
  },
  shimmerContainer: {
    flex: 1,
    paddingHorizontal: SIZES.padding,
  },
  providerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 10,
  },
  gridBox: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: 18,
    marginBottom: 12,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
});

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from '../../native';
import { useTheme } from '../../theme';
import { clampPercent } from '../../logic/stats';

// ProgressBar: a thin bar that fills up to `value` percent, growing smoothly.
//   value  how full the bar is, 0-100 (kept within 0-100)
//   color  the fill colour (default: the accent colour)
export function ProgressBar({ value, color }) {
  const { colors } = useTheme();

  // Grow animation: `grow` holds the current fill as a number from 0 to 100.
  // It starts at 0 and animates to the new value over 500 ms whenever `value` changes.
  // (useNativeDriver is false because width cannot be animated on the native side.)
  const grow = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(grow, {
      toValue: clampPercent(value),
      duration: 500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [value, grow]);

  // Turn the 0-100 number into a width from '0%' to '100%'.
  const width = grow.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.bar, { backgroundColor: colors.track }]}>
      <Animated.View
        style={[
          styles.barFill,
          { width: width, backgroundColor: color || colors.primary },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  barFill: { borderRadius: 6 },
});

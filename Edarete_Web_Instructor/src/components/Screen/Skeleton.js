import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from '../../native';
import { useTheme } from '../../theme';

// The widths of the grey placeholder bars, as a share of the full width.
// The second one (index 1) is drawn as a taller "card" shape.
const BAR_WIDTHS = [0.6, 1, 0.85, 1];

// Skeleton: grey placeholder shapes that gently pulse while the first load runs.
export function Skeleton() {
  const { colors } = useTheme();

  // Pulse animation: `pulse` is the opacity of the whole skeleton.
  // It goes 0.4 -> 1 -> 0.4 -> 1 ... forever (700 ms each way) until the skeleton goes away.
  const pulse = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    const fadeIn = Animated.timing(pulse, {
      toValue: 1,
      duration: 700,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    });
    const fadeOut = Animated.timing(pulse, {
      toValue: 0.4,
      duration: 700,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    });
    // sequence = one after the other; loop = repeat forever
    const loop = Animated.loop(Animated.sequence([fadeIn, fadeOut]));
    loop.start();
    // Stop the loop when the skeleton is removed from the screen.
    return () => loop.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={[styles.skeleton, { opacity: pulse }]}
      testID="state-loading"
    >
      {BAR_WIDTHS.map((width, index) => (
        <View
          key={index}
          style={[
            index === 1 ? styles.skCard : styles.skLine,
            { width: width * 100 + '%', backgroundColor: colors.line },
          ]}
        />
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  skeleton: { gap: 12, paddingVertical: 8 },
  skLine: { height: 14, borderRadius: 7 },
  skCard: { height: 84, borderRadius: 14 },
});

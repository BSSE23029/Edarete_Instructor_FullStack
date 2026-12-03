import React, { useEffect } from 'react';
import { Pressable, StyleSheet } from '../../native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from '../../native/reanimated';
import { useTheme } from '../../theme';

// How far the white thumb slides from "off" to "on":
// track width 46 - padding 4 (2 each side) - thumb width 24 = 18.
const THUMB_TRAVEL = 18;
// How bouncy the slide is.
const THUMB_SPRING = { damping: 18, stiffness: 220 };

// Toggle: an on/off switch (a 46x28 track with a white thumb; green when on).
// Item draws it when given its `toggle` prop.
//   value     true = on, false = off
//   onChange  called with the new value (true or false) when tapped
//   disabled  true = faded and cannot be tapped
//   testID    an id for tests
export function Toggle({ value, onChange, disabled, testID }) {
  const { colors } = useTheme();

  // Animation (Reanimated): `thumbOffset` is how far right the thumb is, in pixels
  // (0 = off, THUMB_TRAVEL = on). It is a "shared value", so it lives on the UI thread.
  const thumbOffset = useSharedValue(value ? THUMB_TRAVEL : 0);

  // Whenever `value` changes, spring the thumb to its new position.
  useEffect(() => {
    thumbOffset.value = withSpring(value ? THUMB_TRAVEL : 0, THUMB_SPRING);
  }, [value, thumbOffset]);

  // The thumb's style reads thumbOffset on the UI thread ('worklet'),
  // so the slide stays smooth even if JavaScript is busy.
  const thumbStyle = useAnimatedStyle(() => {
    'worklet';
    return { transform: [{ translateX: thumbOffset.value }] };
  });

  function handlePress() {
    if (onChange) {
      onChange(!value);
    }
  }

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      hitSlop={8}
      testID={testID}
      style={[
        styles.tog,
        { backgroundColor: value ? colors.success : colors.track },
        disabled && styles.faded,
      ]}
    >
      <Animated.View style={[styles.thumb, thumbStyle]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  faded: { opacity: 0.5 },
  tog: { width: 46, height: 28, borderRadius: 14, padding: 2 },
  thumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    elevation: 2,
    shadowColor: '#000000',
    shadowOpacity: 0.15,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
});

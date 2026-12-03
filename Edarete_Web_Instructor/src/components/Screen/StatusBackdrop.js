import React from 'react';
import { Animated, StyleSheet } from '../../native';
import { useTheme } from '../../theme';

// StatusBackdrop: a strip behind the phone's status bar (clock, battery).
// The header scrolls away with the page, so the content would otherwise slide under the
// status bar icons. This strip fades in, in the page colour, as the page scrolls.
//   scrollY  how far the page has scrolled, as an Animated.Value (Screen passes it)
//   top      the strip's height: the status bar's height (insets.top)
export function StatusBackdrop({ scrollY, top }) {
  const { colors } = useTheme();

  // Scroll fade animation: turn the scroll distance into an opacity.
  //   scrolled 0px  -> opacity 0 (invisible)
  //   scrolled 48px -> opacity 1 (solid); 'clamp' keeps it at 1 beyond 48px
  const opacity = scrollY.interpolate({
    inputRange: [0, 48],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.backdrop,
        { height: top, backgroundColor: colors.page, opacity: opacity },
      ]}
      testID="status-backdrop"
    />
  );
}

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0 },
});

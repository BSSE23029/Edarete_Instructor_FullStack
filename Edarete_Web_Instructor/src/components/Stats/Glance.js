import React from 'react';
import { StyleSheet, View } from '../../native';
import { useTheme } from '../../theme';

// Glance: a card that lays two or three GlanceRings out in a row.
//   <Glance><GlanceRing ... /><GlanceRing ... /></Glance>
//   children  the GlanceRing elements
//   testID    an id for tests
export function Glance({ children, testID }) {
  const { colors } = useTheme();
  return (
    <View
      style={[styles.glance, { backgroundColor: colors.card }]}
      testID={testID}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  glance: {
    flexDirection: 'row',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
});

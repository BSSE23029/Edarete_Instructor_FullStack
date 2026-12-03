import React from 'react';
import { StyleSheet, View } from '../../native';

// WeightBar: several weights drawn as one bar, each slice as wide as its value.
//   parts  [{ value, color }]; slices with a value of 0 or less are left out
export function WeightBar({ parts }) {
  const slices = [];
  for (let i = 0; i < parts.length; i++) {
    const weight = parts[i].value;
    const sliceColor = parts[i].color;
    if (weight > 0) {
      // flex = value, so a slice with twice the value is twice as wide
      slices.push(
        <View
          key={slices.length}
          style={[
            styles.weightBit,
            { flex: weight, backgroundColor: sliceColor },
          ]}
        />,
      );
    }
  }
  return <View style={styles.weights}>{slices}</View>;
}

const styles = StyleSheet.create({
  weightBit: { borderRadius: 2 },
  weights: { flexDirection: 'row', gap: 2, height: 10 },
});

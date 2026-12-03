import React from 'react';
import { StyleSheet, View } from '../../native';
import Text from '../Text';
import { useTheme } from '../../theme';
import { ProgressBar } from './ProgressBar';
import { WeightBar } from './WeightBar';

// Meter: a label and a value on one line (e.g. "Marked ... 15/42"), with a bar underneath.
//   label       the text on the left
//   value       the text on the right
//   valueColor  the value's colour (default grey)
//   right       an element on the right instead of `value`
//   percent     how full the bar is, 0-100 (draws a ProgressBar)
//   color       the ProgressBar's colour (default: the accent colour)
//   parts       [{ value, color }] - draws a WeightBar of slices instead of the ProgressBar
export function Meter({
  label,
  value,
  valueColor,
  right,
  percent,
  color,
  parts,
}) {
  const { colors } = useTheme();

  // The right side of the top line: the `right` element, else the value text.
  let rightSide = null;
  if (right) {
    rightSide = right;
  } else if (value != null) {
    rightSide = (
      <Text style={[styles.label, { color: valueColor || colors.inkMute }]}>
        {value}
      </Text>
    );
  }

  // The bar: slices when `parts` is given, otherwise a single progress bar.
  let bar;
  if (parts) {
    bar = <WeightBar parts={parts} />;
  } else {
    bar = <ProgressBar value={percent} color={color} />;
  }

  return (
    <View style={styles.meter}>
      <View style={styles.split}>
        <Text style={[styles.label, { color: colors.inkMute }]}>{label}</Text>
        {rightSide}
      </View>
      {bar}
    </View>
  );
}

const styles = StyleSheet.create({
  split: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  label: { fontSize: 13 },
  meter: { gap: 8 },
});

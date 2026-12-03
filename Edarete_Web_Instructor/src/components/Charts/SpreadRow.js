import React from 'react';
import { StyleSheet, View } from '../../native';
import Text from '../Text';
import { useTheme, alpha } from '../../theme';
import { clampPercent } from '../../logic/stats';

// Turns a percentage (0-100) into a CSS-style position string like '42%'.
// Every part of the plot is placed this way, as a percentage of the row's width.
function toPosition(percent) {
  return clampPercent(percent) + '%';
}

// SpreadRow: one row of a box plot - the name, the plot, and the average on the right.
// A box plot shows how a set of marks is spread out:
//   min     the lowest mark          -> left end of the thin "whisker" line
//   max     the highest mark         -> right end of the whisker line
//   q1      the lower quartile: a quarter of the marks are below it  -> left edge of the box
//   q3      the upper quartile: three quarters are below it          -> right edge of the box
//           (so the box holds the middle half of the class)
//   median  the middle mark: half are below, half above              -> a line inside the box
//   mean    the average                                              -> a small round dot
// The pass mark is drawn as a dashed vertical line.
// Props:
//   label    the row's name ("Class" or an assessment name)
//   stats    { min, q1, median, q3, max, mean } in percent 0-100; max null = no data,
//            mean null = no dot
//   color    the plot colour
//   pass     the pass mark in percent (where the dashed line goes)
//   onPress  if given, tapping the name calls it
export function SpreadRow({ label, stats, color, pass, onPress }) {
  const { colors } = useTheme();
  const hasData = stats.max != null;

  let plot;
  if (hasData) {
    // The box is at least 1% wide, so it never disappears when q1 equals q3.
    const boxWidth = Math.max(1, stats.q3 - stats.q1);

    let meanDot = null;
    if (stats.mean != null) {
      meanDot = (
        <View
          style={[
            styles.meanDot,
            {
              left: toPosition(stats.mean),
              borderColor: colors.ink,
              backgroundColor: colors.card,
            },
          ]}
        />
      );
    }

    plot = (
      <>
        {/* whisker: a thin line from min to max */}
        <View
          style={[
            styles.whisker,
            {
              left: toPosition(stats.min),
              width: toPosition(stats.max - stats.min),
              backgroundColor: color,
            },
          ]}
        />
        {/* box: from q1 to q3 (the middle half of the marks) */}
        <View
          style={[
            styles.box,
            {
              left: toPosition(stats.q1),
              width: toPosition(boxWidth),
              backgroundColor: alpha(color, 0.4),
              borderColor: color,
            },
          ]}
        />
        {/* median: a line at the middle mark */}
        <View
          style={[
            styles.median,
            { left: toPosition(stats.median), backgroundColor: color },
          ]}
        />
        {meanDot}
      </>
    );
  } else {
    // No marks yet: just a grey line across the whole row.
    plot = (
      <View
        style={[
          styles.whisker,
          styles.noneLine,
          { backgroundColor: colors.line },
        ]}
      />
    );
  }

  // The average on the right, or a dash when there is none.
  let averageText = '—';
  if (hasData && stats.mean != null) {
    averageText = Math.round(stats.mean) + '%';
  }

  return (
    <View style={styles.spread}>
      <View style={styles.spreadName}>
        <Text
          style={[styles.small, { color: colors.ink }]}
          numberOfLines={1}
          onPress={onPress}
        >
          {label}
        </Text>
      </View>
      <View style={styles.plot}>
        {/* the dashed pass-mark line */}
        <View
          style={[
            styles.pass,
            { left: toPosition(pass), borderColor: colors.faint },
          ]}
        />
        {plot}
      </View>
      <Text
        style={[
          styles.spreadValue,
          { color: hasData ? colors.ink : colors.inkMute },
        ]}
      >
        {averageText}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  small: { fontSize: 12 },
  spread: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  spreadName: { width: 74 },
  plot: { flex: 1, height: 22 },
  pass: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderLeftWidth: 1,
    borderStyle: 'dashed',
  },
  whisker: { position: 'absolute', top: 10, height: 2, opacity: 0.8 },
  noneLine: { left: 0, right: 0 },
  box: {
    position: 'absolute',
    top: 3,
    bottom: 3,
    borderWidth: 1,
    borderRadius: 3,
    minWidth: 2,
  },
  median: { position: 'absolute', top: 3, bottom: 3, width: 2, marginLeft: -1 },
  meanDot: {
    position: 'absolute',
    top: 6,
    width: 10,
    height: 10,
    marginLeft: -5,
    borderRadius: 5,
    borderWidth: 2,
  },
  spreadValue: {
    width: 38,
    textAlign: 'right',
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
});

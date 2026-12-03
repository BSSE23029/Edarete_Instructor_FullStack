import React from 'react';
import { StyleSheet, View } from '../../native';
import Svg, { Circle } from '../../native/svg';
import Text from '../Text';
import { useTheme } from '../../theme';

// Donut: a ring split into coloured parts, with a figure (and an optional small label) in
// the middle. Drawn with react-native-svg. The ring is exactly `size` wide and high.
//   parts      [{ value, color }] - one arc per part, end to end; parts of 0 or less are
//              left out, and if all are 0 only the grey track ring is drawn
//   size       width and height in pixels (default 88)
//   thickness  how thick the ring is in pixels (default 13)
//   value      the figure in the middle, already formatted ("72%", "3")
//   label      small text under the figure (e.g. "weight")
export function Donut({ parts, size = 88, thickness = 13, value, label }) {
  const { colors } = useTheme();

  // Keep only the parts with a positive value, and add up their total.
  const slices = [];
  let total = 0;
  for (let i = 0; i < parts.length; i++) {
    const partValue = Number(parts[i].value);
    if (partValue > 0) {
      slices.push(parts[i]);
      total = total + partValue;
    }
  }

  // The maths of the ring:
  // 1. The stroke is drawn centred on the circle's edge, so the radius is half the size
  //    minus half the thickness - that keeps the whole stroke inside the box.
  const radius = (size - thickness) / 2;
  // 2. The circumference (the full length around the ring) is 2 x pi x radius.
  const circumference = 2 * Math.PI * radius;
  // The centre of the circle.
  const centre = size / 2;

  // 3. Each part is an arc whose length is its share of the circumference.
  //    `start` is how far round the ring the arc begins: where the one before it ended.
  const arcs = [];
  let start = 0;
  for (let i = 0; i < slices.length; i++) {
    const length = (Number(slices[i].value) / total) * circumference;
    arcs.push({ color: slices[i].color, length: length, start: start });
    start = start + length;
  }

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        {/* the grey track: a full ring behind the coloured arcs */}
        <Circle
          cx={centre}
          cy={centre}
          r={radius}
          stroke={colors.track}
          strokeWidth={thickness}
          fill="none"
        />
        {arcs.map((arc, index) => (
          // Each arc is a full circle with a dashed stroke:
          // - strokeDasharray "length circumference" = draw `length`, then a gap as long
          //   as the whole ring, so only one dash of the right length shows;
          // - strokeDashoffset -start = slide that dash round to where this arc begins;
          // - rotate(-90) = SVG circles start drawing at 3 o'clock, so turning them a
          //   quarter back makes the first arc start at 12 o'clock.
          <Circle
            key={index}
            cx={centre}
            cy={centre}
            r={radius}
            stroke={arc.color}
            strokeWidth={thickness}
            fill="none"
            strokeDasharray={arc.length + ' ' + circumference}
            strokeDashoffset={-arc.start}
            transform={'rotate(-90 ' + centre + ' ' + centre + ')'}
          />
        ))}
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <Text
          style={[
            styles.value,
            { color: colors.ink, fontSize: Math.round(size * 0.22) },
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {value}
        </Text>
        {label ? (
          <Text
            style={[styles.label, { color: colors.inkMute }]}
            numberOfLines={1}
          >
            {label}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  value: {
    fontWeight: '700',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  label: { fontSize: 11, marginTop: 1 },
});

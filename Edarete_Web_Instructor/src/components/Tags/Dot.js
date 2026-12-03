import React from 'react';
import { StyleSheet, View } from '../../native';

// Dot: a small coloured circle (.kdot, 8px), or with `square` a 10px rounded square (for a
// chart legend).
//   color   any colour
//   square  true = the legend square instead of the circle
export function Dot({ color, square }) {
  const size = square ? 10 : 8;
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        square && styles.squareDot,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  squareDot: { borderRadius: 3 },
});

import React from 'react';
import Stack from '@mui/material/Stack';

// Dot: a small coloured circle (.kdot, 8px), or with `square` a 10px rounded square (for a
// chart legend).
//   color   any colour
//   square  true = the legend square instead of the circle
export function Dot({ color, square }) {
  const size = square ? 10 : 8;
  return (
    <Stack
      style={{
        width: size,
        height: size,
        borderRadius: square ? 3 : size / 2,
        backgroundColor: color,
      }}
    />
  );
}

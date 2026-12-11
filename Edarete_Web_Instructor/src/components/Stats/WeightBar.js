import React from 'react';
import Stack from '@mui/material/Stack';

// WeightBar: several weights drawn as one bar, each slice as wide as its value.
//   parts  [{ value, color }]; slices with a value of 0 or less are left out
export function WeightBar({ parts }) {
  return (
    <Stack direction="row" style={{ gap: 2, height: 10 }}>
      {parts
        .filter(part => part.value > 0)
        .map((part, index) => (
          // flex = value, so a slice with twice the value is twice as wide
          <Stack
            key={index}
            style={{ flex: part.value, borderRadius: 2, backgroundColor: part.color }}
          />
        ))}
    </Stack>
  );
}

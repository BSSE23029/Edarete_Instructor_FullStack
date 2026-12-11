import React from 'react';
import Stack from '@mui/material/Stack';

// ChipRow: a row of chips that wraps onto the next line when it runs out of room (.chips).
//   children  the Chips
export function ChipRow({ children }) {
  return (
    <Stack direction="row" style={styles.row}>
      {children}
    </Stack>
  );
}

const styles = {
  row: { flexWrap: 'wrap', gap: 6 },
};

import React from 'react';
import Stack from '@mui/material/Stack';
import { useTheme } from '../../theme';

// Glance: a card that lays two or three GlanceRings out in a row.
//   <Glance><GlanceRing ... /><GlanceRing ... /></Glance>
//   children  the GlanceRing elements
//   testID    an id for tests
export function Glance({ children, testID }) {
  const { colors } = useTheme();
  return (
    <Stack
      direction="row"
      style={{ ...styles.glance, backgroundColor: colors.card }}
      data-testid={testID}
    >
      {children}
    </Stack>
  );
}

const styles = {
  glance: {
    borderRadius: 14,
    paddingBlock: 16,
    paddingInline: 8,
  },
};

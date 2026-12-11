import React from 'react';
import MuiSkeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import { useTheme } from '../../theme';

// The widths of the grey placeholder bars, as a share of the full width.
// The second one (index 1) is drawn as a taller "card" shape.
const BAR_WIDTHS = [0.6, 1, 0.85, 1];

// Skeleton: grey placeholder shapes that gently pulse while the first load runs.
export function Skeleton() {
  const { colors } = useTheme();

  return (
    <Stack style={{ gap: 12, paddingBlock: 8 }} data-testid="state-loading">
      {BAR_WIDTHS.map((width, index) => (
        <MuiSkeleton
          key={index}
          variant="rectangular"
          width={width * 100 + '%'}
          height={index === 1 ? 84 : 14}
          sx={{
            flexShrink: 0,
            borderRadius: index === 1 ? '14px' : '7px',
            backgroundColor: colors.line,
          }}
        />
      ))}
    </Stack>
  );
}

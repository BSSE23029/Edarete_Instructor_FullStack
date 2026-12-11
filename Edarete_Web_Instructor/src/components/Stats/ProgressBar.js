import React, { useEffect, useState } from 'react';
import LinearProgress from '@mui/material/LinearProgress';
import { useTheme } from '../../theme';
import { clampPercent } from '../../logic/stats/summary';

// ProgressBar: a thin bar that fills up to `value` percent, growing smoothly.
//   value  how full the bar is, 0-100 (kept within 0-100)
//   color  the fill colour (default: the accent colour)
export function ProgressBar({ value, color }) {
  const { colors } = useTheme();

  // Starts empty and moves to the new value, so the bar grows into place.
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(clampPercent(value)));
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <LinearProgress
      variant="determinate"
      value={shown}
      sx={{
        flexShrink: 0,
        height: 6,
        borderRadius: '999px',
        backgroundColor: colors.track,
        '& .MuiLinearProgress-bar': {
          borderRadius: '6px',
          backgroundColor: color || colors.primary,
          transition: 'transform 500ms cubic-bezier(0.33, 1, 0.68, 1)',
        },
      }}
    />
  );
}

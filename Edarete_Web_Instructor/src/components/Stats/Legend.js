import React from 'react';
import Stack from '@mui/material/Stack';
import { flat } from '../style';
import Text from '../Text';
import { useTheme } from '../../theme';
import { Dot } from '../Tags';

// Legend: the key under a chart - a small mark and a label for each entry.
//   items  [{ label, color, kind }]; kind 'line' draws a thin line (the KPI line),
//          otherwise a small square in `color`
//   style  extra style
export function Legend({ items, style }) {
  const { colors } = useTheme();
  return (
    <Stack direction="row" style={{ ...styles.legend, ...flat(style) }}>
      {items.map(item => {
        let mark;
        if (item.kind === 'line') {
          mark = (
            <Stack style={{ ...styles.kLine, backgroundColor: colors.ink }} />
          );
        } else {
          mark = <Dot color={item.color} square />;
        }
        return (
          <Stack key={item.label} direction="row" style={styles.legendItem}>
            {mark}
            <Text style={[styles.legendText, { color: colors.inkMute }]}>
              {item.label}
            </Text>
          </Stack>
        );
      })}
    </Stack>
  );
}

const styles = {
  legend: { flexWrap: 'wrap', gap: 12 },
  legendItem: { alignItems: 'center', gap: 5 },
  legendText: { fontSize: 12 },
  kLine: { width: 2, height: 12, opacity: 0.5 },
};

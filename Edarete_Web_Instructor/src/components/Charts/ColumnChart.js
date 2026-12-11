import React from 'react';
import Stack from '@mui/material/Stack';
import Text from '../Text';
import { useTheme } from '../../theme';
import { clampPercent } from '../../logic/stats/summary';

// ColumnChart: a simple bar chart made of boxes. Each column's height is its value as a
// percentage of the chart's height; labels sit under the columns.
//   rows    [{ label, value (0-100), color, dim, display }]
//           dim = draw the column faint (e.g. below the pass mark)
//           display = text above the column (only drawn when `axes` is true)
//   height  the chart's height in pixels (default 96)
//   axes    true = draw axis lines, wider gaps, and each row's `display` text
//   testID  an id for tests
export function ColumnChart({ rows, height = 96, axes, testID }) {
  const { colors } = useTheme();
  const gap = axes ? 10 : 5;

  // Only draw the label row if at least one row has a label.
  let hasLabels = false;
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].label) {
      hasLabels = true;
    }
  }

  // Axis lines (left and bottom borders), only with `axes`.
  let axesStyle = null;
  if (axes) {
    axesStyle = { ...styles.axes, borderColor: colors.line };
  }

  return (
    <Stack data-testid={testID}>
      <Stack direction="row" style={{ ...styles.columns, height: height, gap: gap, ...axesStyle }}>
        {rows.map((row, index) => (
          <Stack
            key={index}
            style={{
              ...styles.col,
              height: clampPercent(row.value) + '%',
              backgroundColor: row.dim ? colors.faint : row.color,
              ...(row.dim && styles.dim),
            }}
          >
            {axes ? (
              <Text
                style={[styles.colValue, { color: colors.inkMute }]}
                numberOfLines={1}
              >
                {row.display}
              </Text>
            ) : null}
          </Stack>
        ))}
      </Stack>
      {hasLabels ? (
        <Stack direction="row" style={{ ...styles.axisRow, gap: gap }}>
          {rows.map((row, index) => (
            <Text
              key={index}
              style={[styles.axis, { color: colors.faint }]}
              numberOfLines={1}
            >
              {row.label}
            </Text>
          ))}
        </Stack>
      ) : null}
    </Stack>
  );
}

const styles = {
  axis: { flex: 1, textAlign: 'center', fontSize: 10.5 },
  axisRow: { marginTop: 4 },
  columns: { alignItems: 'flex-end' },
  axes: {
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    borderStyle: 'solid',
    borderTopWidth: 0,
    borderRightWidth: 0,
    paddingLeft: 4,
    marginTop: 12,
  },
  col: {
    flex: 1,
    minHeight: 2,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  dim: { opacity: 0.5 },
  colValue: {
    position: 'absolute',
    top: -16,
    left: 0,
    right: 0,
    textAlign: 'center',
    fontSize: 10.5,
    fontWeight: '500',
  },
};

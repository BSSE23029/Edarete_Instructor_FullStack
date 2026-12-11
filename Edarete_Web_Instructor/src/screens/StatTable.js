import React from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Text from '../components/Text';
import { useTheme } from '../theme';

// StatTable: CLO / statistics rows as a small MUI Table that looks like a List card: a name
// (with an optional grey line under it) on the left, a figure or chip on the right.
//   rows    [{ key, testID, title, subtitle, end }]; end = a text, number or element
//   inset   true = rows without their own side padding (inside a card)
export function StatTable({ rows, inset }) {
  const { colors } = useTheme();
  const cell = {
    borderBottom: 'none',
    padding: inset ? 0 : '12px 16px',
    height: inset ? 'auto' : '52px',
  };
  return (
    <Table
      size="small"
      sx={{ flexShrink: 0, borderCollapse: 'separate', borderSpacing: 0 }}
      style={{
        border: `1px solid ${colors.line}`,
        borderRadius: 12,
        overflow: 'hidden',
        backgroundColor: colors.card,
      }}
    >
      <TableBody>
        {rows.map((row, index) => {
          const line = index > 0 ? { borderTop: `1px solid ${colors.line}` } : undefined;
          let end = row.end;
          if (typeof end === 'string' || typeof end === 'number') {
            end = <Text style={{ ...styles.end, color: colors.inkMute }}>{end}</Text>;
          }
          return (
            <TableRow key={row.key} data-testid={row.testID}>
              {/* width 100% + maxWidth 0 lets the long texts end with "..." */}
              <TableCell sx={{ ...cell, width: '100%', maxWidth: 0 }} style={line}>
                <Text style={{ ...styles.title, color: colors.ink }} numberOfLines={1}>
                  {row.title}
                </Text>
                {row.subtitle ? (
                  <Text style={{ ...styles.sub, color: colors.inkMute }} numberOfLines={1}>
                    {row.subtitle}
                  </Text>
                ) : null}
              </TableCell>
              <TableCell
                align="right"
                sx={{ ...cell, paddingLeft: '12px', whiteSpace: 'nowrap' }}
                style={line}
              >
                {end}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

const styles = {
  title: { fontSize: 14.5, fontWeight: 500 },
  sub: { fontSize: 13, marginTop: 2 },
  end: { fontSize: 14, fontVariantNumeric: 'tabular-nums' },
};

import React from 'react';
import ListItem from '@mui/material/ListItem';
import { useTheme } from '../../theme';

// ListRow: one row of a long list made to look like part of a List card (a MUI ListItem; put
// the rows inside a MUI <List disablePadding>). The first row gets rounded top corners, the
// last gets rounded bottom corners, and every row except the first has a thin line above it.
//   index     the row's position
//   count     how many rows there are in total
//   children  the row itself (usually an Item)
export function ListRow({ index, count, children }) {
  const { colors } = useTheme();
  const isFirst = index === 0;
  const isLast = index === count - 1;
  return (
    <ListItem
      disablePadding
      sx={{ flexDirection: 'column', alignItems: 'stretch', flexShrink: 0, overflow: 'hidden' }}
      style={{
        backgroundColor: colors.card,
        borderTop: isFirst ? undefined : `1px solid ${colors.line}`,
        ...(isFirst && { borderTopLeftRadius: 14, borderTopRightRadius: 14 }),
        ...(isLast && { borderBottomLeftRadius: 14, borderBottomRightRadius: 14 }),
      }}
    >
      {children}
    </ListItem>
  );
}

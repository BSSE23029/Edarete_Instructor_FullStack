import React from 'react';
import MuiList from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import { useTheme } from '../../theme';
import { flat } from '../style';
import shared from './styles';

// List: one rounded card holding rows (MUI List), with a thin line between each row.
//   <List><Item title="Quiz" /><Item title="Midterm" /></List>
//   children  the rows (usually Items); null / false children are skipped
//   style     extra CSS style for the card
//   testID    an id for tests
export function List({ children, style, testID }) {
  const { colors } = useTheme();

  // Turn children into a real array and drop the empty ones (null, false).
  const rows = React.Children.toArray(children).filter(Boolean);

  return (
    <MuiList
      disablePadding
      data-testid={testID}
      sx={{ flexShrink: 0 }}
      style={{
        ...shared.list,
        backgroundColor: colors.card,
        borderColor: colors.line,
        ...flat(style),
      }}
    >
      {rows.map((row, index) => (
        <ListItem
          key={row.key != null ? row.key : index}
          disablePadding
          // every row except the first gets a divider line above it
          style={index > 0 ? { borderTop: `1px solid ${colors.line}` } : undefined}
          sx={{ flexDirection: 'column', alignItems: 'stretch' }}
        >
          {row}
        </ListItem>
      ))}
    </MuiList>
  );
}

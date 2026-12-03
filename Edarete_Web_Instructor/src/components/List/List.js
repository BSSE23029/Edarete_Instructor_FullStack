import React from 'react';
import { View } from '../../native';
import { useTheme } from '../../theme';
import shared from './styles';

// List: one rounded card holding rows, with a thin line between each row.
//   <List><Item title="Quiz" /><Item title="Midterm" /></List>
//   children  the rows (usually Items); null / false children are skipped
//   style     extra style for the card
//   testID    an id for tests
export function List({ children, style, testID }) {
  const { colors } = useTheme();

  // Turn children into a real array and drop the empty ones (null, false).
  const allChildren = React.Children.toArray(children);
  const rows = [];
  for (let i = 0; i < allChildren.length; i++) {
    if (allChildren[i]) {
      rows.push(allChildren[i]);
    }
  }

  return (
    <View
      style={[shared.list, { backgroundColor: colors.card, borderColor: colors.line }, style]}
      testID={testID}
    >
      {rows.map((row, index) => (
        <View key={row.key != null ? row.key : index}>
          {/* every row except the first gets a divider line above it */}
          {index > 0 ? (
            <View style={[shared.divider, { backgroundColor: colors.line }]} />
          ) : null}
          {row}
        </View>
      ))}
    </View>
  );
}

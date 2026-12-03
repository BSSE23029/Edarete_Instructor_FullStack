import React from 'react';
import { StyleSheet, View } from '../../native';
import { useTheme } from '../../theme';
import shared from './styles';

// ListRow: one row of a FlatList / SectionList made to look like part of a List card.
// The first row gets rounded top corners, the last gets rounded bottom corners, and every
// row except the first has a thin line above it.
//   index     the row's position, from renderItem
//   count     how many rows there are in total
//   children  the row itself (usually an Item)
export function ListRow({ index, count, children }) {
  const { colors } = useTheme();
  const isFirst = index === 0;
  const isLast = index === count - 1;
  return (
    <View
      style={[
        styles.listRow,
        { backgroundColor: colors.card },
        isFirst && styles.rowFirst,
        isLast && styles.rowLast,
      ]}
    >
      {isFirst ? null : (
        <View style={[shared.divider, { backgroundColor: colors.line }]} />
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  listRow: { overflow: 'hidden' },
  rowFirst: { borderTopLeftRadius: 14, borderTopRightRadius: 14 },
  rowLast: { borderBottomLeftRadius: 14, borderBottomRightRadius: 14 },
});

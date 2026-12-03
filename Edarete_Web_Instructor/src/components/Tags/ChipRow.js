import React from 'react';
import { StyleSheet, View } from '../../native';

// ChipRow: a row of chips that wraps onto the next line when it runs out of room (.chips).
//   children  the Chips
export function ChipRow({ children }) {
  return <View style={styles.row}>{children}</View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});

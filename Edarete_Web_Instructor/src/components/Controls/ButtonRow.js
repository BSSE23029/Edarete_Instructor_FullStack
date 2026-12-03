import React from 'react';
import { StyleSheet, View } from '../../native';
import { useWide } from '../../native/navigation';

// ButtonRow: two buttons side by side (each with `pair`), e.g. Previous / Save, next.
// WEB CHANGE: on a desktop window the pair keeps a button's size and sits at the right end,
// where a web form puts its actions (on a phone they share the full width).
export function ButtonRow({ children }) {
  const wide = useWide();
  return <View style={[styles.btns, wide && styles.btnsWide]}>{children}</View>;
}

const styles = StyleSheet.create({
  btns: { flexDirection: 'row', gap: 10 },
  btnsWide: { alignSelf: 'flex-end', width: 440, maxWidth: '100%' },
});

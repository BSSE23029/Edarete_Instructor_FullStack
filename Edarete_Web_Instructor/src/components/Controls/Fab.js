import React from 'react';
import { Pressable, StyleSheet } from '../../native';
import Text from '../Text';
import Icon from '../Icon';
import { useTheme } from '../../theme';
import shared from './styles';

// Fab: the floating action button (.fab): a "+" and a label, pinned to the bottom-right corner
// with a shadow. Pass it to <Screen fab={...}>, which draws it on top of the page.
//   label    the text ("New assessment")
//   onPress  called when the button is tapped
//   testID   a name tests use to find the button
export function Fab({ label, onPress, testID }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      // a style function: React Native passes { pressed }, so the button shrinks while held
      style={({ pressed }) => [
        styles.fab,
        { backgroundColor: colors.primary },
        pressed && shared.pressed,
      ]}
    >
      <Icon name="add" size={14} color={colors.onPrimary} />
      <Text style={[styles.fabText, { color: colors.onPrimary }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
    elevation: 6,
    shadowColor: '#1E326E',
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    position: 'absolute',
    right: 24,
    bottom: 24,
  },
  fabText: { fontSize: 15, fontWeight: '600' },
});

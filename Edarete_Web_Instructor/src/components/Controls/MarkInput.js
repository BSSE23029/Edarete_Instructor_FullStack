import React from 'react';
import { StyleSheet } from '../../native';
import { TextInput } from '../Text';
import { useTheme } from '../../theme';

// MarkInput: the small box the marker types a mark into (input.mark). 54px wide, with a muted
// border on the page background; the border turns red when the mark is `bad`.
//   value         the mark as typed; an empty box shows "--"
//   onChangeText  called with the typed text
//   bad           true = red border (the mark is out of range)
//   testID        a name tests use to find the box
export function MarkInput({ value, onChangeText, bad, testID }) {
  const { colors } = useTheme();
  return (
    <TextInput
      testID={testID}
      value={value}
      onChangeText={onChangeText}
      keyboardType="decimal-pad"
      placeholder="--"
      placeholderTextColor={colors.inkMute}
      selectTextOnFocus
      style={[
        styles.mark,
        {
          color: colors.ink,
          backgroundColor: colors.page,
          borderColor: bad ? colors.error : colors.inkMute,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  mark: {
    width: 54,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 4,
    textAlign: 'center',
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
});

import React from 'react';
import { TextInput } from '../Text';
import { useTheme } from '../../theme';

// keys a table or grid around the box would take for itself
const TYPING_KEYS = [' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];

// MarkInput: the small box the marker types a mark into. 54px wide, with a muted border on the
// page background; the border turns red when the mark is `bad`. Typing and clicking in it stay
// in the box (they do not press the row or move a DataGrid's cell focus).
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
      onClick={e => e.stopPropagation()}
      onKeyDown={e => {
        if (TYPING_KEYS.includes(e.key)) e.stopPropagation();
      }}
      style={{
        width: 54,
        flexShrink: 0,
        borderWidth: 1,
        borderStyle: 'solid',
        borderRadius: 8,
        paddingBlock: 6,
        paddingInline: 4,
        textAlign: 'center',
        fontSize: 14,
        fontVariantNumeric: 'tabular-nums',
        color: colors.ink,
        backgroundColor: colors.page,
        borderColor: bad ? colors.error : colors.inkMute,
      }}
    />
  );
}

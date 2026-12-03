import React from 'react';
import { Pressable, StyleSheet, View } from '../../native';
import Text from '../Text';
import Icon from '../Icon';
import { useTheme } from '../../theme';
import shared from './styles';

// OptionRow: one choice in a list, drawn as a card (.opt) with a title and an optional second
// line. The picked choice gets an accent border, a soft accent background and a tick.
//   title     the main line
//   sub       an optional muted line under the title
//   selected  true = this is the picked choice
//   onPress   called when the card is tapped
//   testID    a name tests use to find the card
export function OptionRow({ title, sub, selected, onPress, testID }) {
  const { colors } = useTheme();
  // picked: accent border on accent-soft; not picked: plain grey card
  const cardColours = selected
    ? { borderColor: colors.primary, backgroundColor: colors.primaryTint }
    : { backgroundColor: colors.fill };
  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      style={[styles.opt, cardColours]}
    >
      <View style={shared.fill}>
        <Text style={[styles.optTitle, { color: colors.ink }]}>{title}</Text>
        {sub ? (
          <Text style={[shared.small, { color: colors.inkMute }]}>{sub}</Text>
        ) : null}
      </View>
      {selected ? (
        <Icon name="checkmark" size={18} color={colors.primary} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  opt: {
    borderColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 14,
  },
  optTitle: { fontSize: 15, fontWeight: '500' },
});

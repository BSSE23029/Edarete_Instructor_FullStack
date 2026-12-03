import React from 'react';
import { Pressable, StyleSheet, View } from '../../native';
import Text from '../Text';
import Icon from '../Icon';
import { useTheme, chipColours } from '../../theme';
import { courseTone } from './courseTone';
import { Dot } from './Dot';

// Chip: a small rounded label on a soft background (.chip), e.g. "Marked" or "On time".
//   label     the text
//   tone      the colour scheme: 'neutral' (default, grey) | 'acc' (accent) | 'good' (green) |
//             'warn' (amber) | 'bad' (red) | 'sel' (solid accent with white text = picked).
//             Ignored when `color` is set.
//   color     a colour for the chip instead of a tone. Without `dot` it is a course colour
//             (soft tint and a thin border); with `dot` it is a component colour (soft tint)
//   dot       true = a coloured dot before the label
//   icon      an icon name before the label ('close', 'checkmark')
//   big       true = larger padding and 14px text
//   disabled  true = faded to 40% and ignores taps
//   onPress   makes the chip tappable; called when it is tapped
//   testID    a name tests use to find the chip
export function Chip({
  label,
  tone = 'neutral',
  color,
  dot,
  icon,
  big,
  disabled,
  onPress,
  testID,
}) {
  const { colors, dark } = useTheme();

  // Background, text colour and (for a course colour only) border colour.
  let background;
  let textColour;
  let borderColour = null;
  if (color && dot) {
    const componentColours = chipColours(color, dark);
    background = componentColours.tint;
    textColour = componentColours.ink;
  } else if (color) {
    const courseColours = courseTone(color, dark, colors.card);
    background = courseColours.tint;
    textColour = courseColours.text;
    borderColour = courseColours.line;
  } else {
    // background and text colour for each tone; `tone` picks one row
    const tones = {
      neutral: { background: colors.fill, text: colors.inkSecondary },
      acc: { background: colors.primaryTint, text: colors.primary },
      good: { background: colors.successSoft, text: colors.success },
      warn: { background: colors.warningSoft, text: colors.warning },
      bad: { background: colors.errorSoft, text: colors.error },
      sel: { background: colors.primary, text: colors.onPrimary },
    };
    background = tones[tone].background;
    textColour = tones[tone].text;
  }

  // A 1px border would make the chip 2px bigger, so take 1px off the padding to keep its size.
  let borderStyle = null;
  if (borderColour) {
    const paddingHorizontal = big ? 14 : 10;
    const paddingVertical = big ? 7 : 4;
    borderStyle = {
      borderWidth: 1,
      borderColor: borderColour,
      paddingHorizontal: paddingHorizontal - 1,
      paddingVertical: paddingVertical - 1,
    };
  }

  const boxStyle = [
    styles.chip,
    big && styles.chipBig,
    borderStyle,
    { backgroundColor: background },
    disabled && styles.off,
  ];

  const body = (
    <>
      {dot ? <Dot color={color || textColour} /> : null}
      {icon ? (
        <Icon name={icon} size={big ? 13 : 11} color={textColour} />
      ) : null}
      <Text
        style={[
          styles.chipText,
          big && styles.chipTextBig,
          { color: textColour },
        ]}
      >
        {label}
      </Text>
    </>
  );

  // Without onPress the chip is just a label.
  if (!onPress) {
    return (
      <View style={boxStyle} testID={testID}>
        {body}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      testID={testID}
      // a style function: React Native passes { pressed }, so the chip fades while held
      style={({ pressed }) => [boxStyle, pressed && styles.pressed]}
    >
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6, // WEB CHANGE: a tag, not a capsule
    alignSelf: 'flex-start',
  },
  chipBig: { paddingHorizontal: 14, paddingVertical: 7 },
  chipText: { fontSize: 12, fontWeight: '500' },
  chipTextBig: { fontSize: 14 },
  off: { opacity: 0.4 },
  pressed: { opacity: 0.7 },
});

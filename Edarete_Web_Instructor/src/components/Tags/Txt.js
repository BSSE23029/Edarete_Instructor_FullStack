import React from 'react';
import { StyleSheet } from '../../native';
import Text from '../Text';
import { useTheme } from '../../theme';

// Txt: text in one of the app's named styles, so screens do not repeat font sizes.
//   variant        'body' (15px, default) | 'small' (13px) | 'label' (13px) | 'live' (12px);
//                  small, label and live are drawn in the muted grey
//   bold           true = weight 600
//   color          a colour that replaces the default ink / muted grey
//   numberOfLines  cut the text to this many lines
//   style          extra style, applied last
//   testID         a name tests use to find the text
//   children       the text (strings, numbers, or a nested Txt)
export function Txt({
  variant = 'body',
  bold,
  color,
  numberOfLines,
  style,
  testID,
  children,
}) {
  const { colors } = useTheme();

  // The colour: the caller's `color` if given, else muted grey for the smaller variants,
  // else the normal ink.
  let textColour = colors.ink;
  if (color) {
    textColour = color;
  } else if (variant === 'small' || variant === 'label' || variant === 'live') {
    textColour = colors.inkMute;
  }

  return (
    <Text
      numberOfLines={numberOfLines}
      testID={testID}
      // styles[variant] picks the size for this variant from the table below
      style={[
        styles[variant],
        { color: textColour },
        bold && styles.bold,
        style,
      ]}
    >
      {children}
    </Text>
  );
}

// One entry per variant (looked up by name above), plus the bold weight.
const styles = StyleSheet.create({
  body: { fontSize: 15, lineHeight: 22 },
  small: { fontSize: 13 },
  label: { fontSize: 13 },
  live: { fontSize: 12 },
  bold: { fontWeight: '600' },
});

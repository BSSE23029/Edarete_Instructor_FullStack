import React from 'react';
import { StyleSheet, Text as NativeText } from '../../native';

// Text: React Native's own Text, with the app's font (Inter) set first.
// Every file uses this instead of the Text from '../../native', so the whole app gets
// Inter without repeating `fontFamily` everywhere.
//
// Props (each one is passed straight on to React Native's Text):
//   children              the words to show
//   style                 the caller's style; it comes after the font, so it wins
//                         (for example a bold weight or a colour)
//   numberOfLines         cut the text to this many lines, ending with "..."
//   adjustsFontSizeToFit  shrink the text until it fits its box (the Donut's centre number)
//   onPress               makes the text tappable (for example "Resend code" on the login screen)
//   testID                a name tests use to find this text
export default function Text({
  children,
  style,
  numberOfLines,
  adjustsFontSizeToFit,
  onPress,
  testID,
}) {
  return (
    <NativeText
      style={[styles.font, style]}
      numberOfLines={numberOfLines}
      adjustsFontSizeToFit={adjustsFontSizeToFit}
      onPress={onPress}
      testID={testID}
    >
      {children}
    </NativeText>
  );
}

// android/app/src/main/res/font/inter.xml maps fontWeight 300-700 to the Inter files, so
// `fontWeight: '300'` picks Inter Light, '600' picks Inter SemiBold, and so on.
const styles = StyleSheet.create({
  font: { fontFamily: 'Inter' },
});

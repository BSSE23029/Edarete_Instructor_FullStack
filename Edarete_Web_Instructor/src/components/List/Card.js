import React from 'react';
import { Pressable, StyleSheet, View } from '../../native';
import Text from '../Text';
import { useTheme } from '../../theme';

// Card: a rounded box that wraps whatever you put inside it (its `children`), with an
// optional heading row on top.
//   title     the heading text; leave it out and there is no heading row at all
//   note      short grey text on the right of the title
//   sub       a grey line under the title
//   right     any element to show on the right instead of `note` (e.g. a small Segmented)
//   gap       space between the children (default 12)
//   padding   space inside the card's edge (default 16)
//   onPress   if given, the whole card can be tapped
//   style     extra style, applied last
//   testID    an id for tests
//   children  the body of the card
export function Card({
  title,
  note,
  sub,
  right,
  gap = 12,
  padding = 16,
  onPress,
  style,
  testID,
  children,
}) {
  const { colors } = useTheme();
  const cardStyle = [
    styles.card,
    { gap: gap, padding: padding, backgroundColor: colors.card, borderColor: colors.line },
    style,
  ];

  // What sits on the right of the title: the `right` element if given, else the note text.
  let titleRight = null;
  if (right) {
    titleRight = right;
  } else if (note) {
    titleRight = (
      <Text style={[styles.note, { color: colors.inkMute }]}>{note}</Text>
    );
  }

  // The heading row is only drawn when there is a title.
  let heading = null;
  if (title) {
    heading = (
      <View>
        <View style={styles.split}>
          <Text style={[styles.title, { color: colors.ink }]}>{title}</Text>
          {titleRight}
        </View>
        {sub ? (
          <Text style={[styles.sub, { color: colors.inkMute }]}>{sub}</Text>
        ) : null}
      </View>
    );
  }

  // Not tappable: a plain View.
  if (!onPress) {
    return (
      <View style={cardStyle} testID={testID}>
        {heading}
        {children}
      </View>
    );
  }

  // Tappable: a Pressable that fades a little while the finger is down.
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [cardStyle, pressed && styles.pressed]}
    >
      {heading}
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 12, borderWidth: 1 }, // WEB CHANGE: bordered, a smaller corner
  pressed: { opacity: 0.7 },
  split: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  title: { fontSize: 16, fontWeight: '600', flexShrink: 1 },
  note: { fontSize: 13 },
  sub: { fontSize: 13, marginTop: 2 },
});

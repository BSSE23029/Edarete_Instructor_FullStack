import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from '../../native';
import Text from '../Text';
import Icon from '../Icon';
import { useTheme } from '../../theme';
import shared from './styles';

// Button: one tappable, capsule-shaped button (.btn). One component with a `variant` prop
// instead of a separate copy for each look.
//   title      the label ("Save marks", "Try again"); left out = icon only
//   icon       an icon name shown before the label ('add', 'checkmark', ...)
//   iconRight  an icon name shown after the label ('chevron-forward')
//   onPress    called when the button is tapped
//   variant    the look: 'solid' (default, accent fill, white text),
//              'outline' (grey fill, accent text) or 'white' (white fill, navy text, used on
//              the login gradient)
//   loading    true = show a spinner instead of the icon and label, and ignore taps
//   disabled   true = faded to 50% and ignores taps
//   wide       true = full width with bigger padding and 16px text
//   pair       true = one of two equal buttons inside a ButtonRow (each takes half the row)
//   style      extra style, applied last
//   testID     a name tests use to find the button
export function Button({
  title,
  icon,
  iconRight,
  onPress,
  variant = 'solid',
  loading,
  disabled,
  wide,
  pair,
  style,
  testID,
}) {
  const { colors } = useTheme();

  // Background and text colour for each variant. `variant` picks one row of this table.
  const looks = {
    solid: { background: colors.primary, text: colors.onPrimary },
    outline: { background: colors.fill, text: colors.primary },
    white: { background: '#ffffff', text: '#141E46' },
  };
  const look = looks[variant];

  // A loading button cannot be pressed either.
  const isOff = disabled || loading;
  const textSize = wide ? 16 : 14;

  // What goes inside the button: a spinner while loading, otherwise icon + label + icon.
  let content;
  if (loading) {
    content = <ActivityIndicator size="small" color={look.text} />;
  } else {
    content = (
      <>
        {icon ? <Icon name={icon} size={textSize} color={look.text} /> : null}
        {title ? (
          <Text
            style={[styles.btnText, { fontSize: textSize, color: look.text }]}
          >
            {title}
          </Text>
        ) : null}
        {iconRight ? (
          <Icon name={iconRight} size={textSize} color={look.text} />
        ) : null}
      </>
    );
  }

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={isOff}
      // Pressable can take a function as its style: React Native calls it with
      // { pressed } and redraws the button, so it shrinks slightly while a finger is down.
      style={({ pressed }) => [
        styles.btn,
        wide && styles.wide,
        pair && styles.pair,
        { backgroundColor: look.background, opacity: isOff ? 0.5 : 1 },
        pressed && shared.pressed,
        style,
      ]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // buttons are capsules (the one corner rule: cards 14, inputs 10, buttons and chips round)
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8, // WEB CHANGE: a web button, not an iOS capsule
  },
  wide: { alignSelf: 'stretch', paddingVertical: 12, paddingHorizontal: 16 },
  pair: { flex: 1, paddingVertical: 11, paddingHorizontal: 12 },
  btnText: { fontWeight: '600' },
});

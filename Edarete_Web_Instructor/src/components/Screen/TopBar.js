import React from 'react';
import { Pressable, StyleSheet, View } from '../../native';
import Text from '../Text';
import { useSafeAreaInsets } from '../../native/safe-area';
import Icon from '../Icon';
import { useTheme } from '../../theme';
import { Avatar } from '../Tags';
import shared from './styles';

// TopBar: the simple header used on form screens - an X or "<" button, a bold title and
// a grey subtitle.
//   title       the title (one line)
//   subtitle    a grey line under the title
//   size        the title's font size (default 20)
//   avatar      a person's name; shows their avatar after the button
//   onClose     if given, draws an X that calls it
//   onBack      if given (and there is no onClose), draws a "<" that calls it
//   backTestID  the button's id for tests (default 'band-back')
export function TopBar({
  title,
  subtitle,
  size = 20,
  avatar,
  onClose,
  onBack,
  backTestID = 'band-back',
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  // One button on the left: X when onClose is given, otherwise "<" for onBack.
  let button = null;
  if (onClose) {
    button = (
      <Pressable onPress={onClose} hitSlop={10} testID={backTestID}>
        <Icon name="close" size={24} color={colors.primary} />
      </Pressable>
    );
  } else if (onBack) {
    button = (
      <Pressable onPress={onBack} hitSlop={10} testID={backTestID}>
        <Icon name="chevron-back" size={24} color={colors.primary} />
      </Pressable>
    );
  }

  return (
    <View style={[styles.top, { paddingTop: insets.top + 10 }]}>
      {button}
      {avatar ? <Avatar name={avatar} /> : null}
      <View style={shared.grow}>
        <Text
          style={[
            styles.topTitle,
            { fontSize: size, letterSpacing: -size * 0.02, color: colors.ink },
          ]}
          numberOfLines={1}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={[shared.topSub, { color: colors.inkMute }]}
            numberOfLines={1}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  topTitle: { fontWeight: '700' },
});

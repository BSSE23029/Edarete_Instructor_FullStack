import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from '../../native';
import Text from '../Text';
import { useSafeAreaInsets } from '../../native/safe-area';
import Icon from '../Icon';
import { useTheme, courseColors } from '../../theme';
import { Avatar } from '../Tags';
import shared from './styles';

// Band: the large header at the top of a screen (iOS style: a big bold title).
//   courseId      which course's colour to use for the small code line
//   color         the course's own saved colour (used instead of the courseId colour)
//   code          a small line above the title (e.g. the course code); left out = no line
//   title         the big bold title (two lines at most)
//   subtitle      one grey line under the title
//   onBack        if given, draws a "<" back button that calls it
//   right         an element on the right (usually a BandIcon)
//   avatar        a person's name; draws their avatar on the right
//   avatarSize    the avatar's size: 'sm' | 'md' | 'lg'
//   onAvatar      if given, the avatar can be tapped
//   avatarTestID  an id for tests on the avatar
//   center        true = avatar above a centred title (the Profile layout)
export function Band({
  courseId,
  color,
  code,
  title,
  subtitle,
  onBack,
  right,
  avatar,
  avatarSize,
  onAvatar,
  avatarTestID,
  center,
}) {
  const { colors, dark } = useTheme();
  const insets = useSafeAreaInsets();

  // Entrance animation: when the header first appears, its text fades in and slides up.
  //   fade   opacity of the text, goes from 0 (invisible) to 1 (fully visible)
  //   slide  how far down the text is pushed, in pixels, goes from 6 to 0
  // useRef keeps the same Animated.Value between renders, so the animation is not reset.
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(6)).current;
  useEffect(() => {
    // Run both animations at the same time.
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(slide, {
        toValue: 0,
        friction: 8,
        tension: 70,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, slide]);

  // The course's colours, only when we know which course this is.
  let course = null;
  if (courseId != null || color) {
    course = courseColors(courseId, dark, color);
  }

  // The colour of the small code line: the course colour if known, else grey.
  let codeColor = colors.inkMute;
  if (course) {
    codeColor = course.text;
  }

  // The avatar (tappable only when onAvatar is given).
  let avatarElement = null;
  if (avatar) {
    avatarElement = (
      <Pressable
        onPress={onAvatar}
        disabled={!onAvatar}
        hitSlop={8}
        testID={avatarTestID}
      >
        <Avatar name={avatar} size={avatarSize} />
      </Pressable>
    );
  }

  // The top row with the back button; `right` moves up into this row when it exists.
  let backRow = null;
  if (onBack) {
    backRow = (
      <View style={styles.navRow}>
        <Pressable
          onPress={onBack}
          hitSlop={12}
          testID="band-back"
          style={styles.back}
        >
          <Icon name="chevron-back" size={24} color={colors.primary} />
        </Pressable>
        <View style={shared.grow} />
        {right}
      </View>
    );
  }

  // Leave room for the status bar, plus a little more when there is no back row.
  const topPadding = insets.top + (backRow ? 4 : 14);

  return (
    <View style={[styles.band, { paddingTop: topPadding }]}>
      {backRow}
      <View style={[styles.row, center && styles.stack]}>
        {center ? avatarElement : null}
        <Animated.View
          style={[
            center ? styles.stackText : shared.grow,
            { opacity: fade, transform: [{ translateY: slide }] },
          ]}
        >
          {code ? (
            <Text style={[styles.code, { color: codeColor }]} numberOfLines={1}>
              {code}
            </Text>
          ) : null}
          <Text
            style={[
              styles.title,
              onBack ? styles.titleSmall : styles.titleLarge,
              { color: colors.ink },
              center && styles.centerText,
            ]}
            numberOfLines={2}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={[styles.sub, { color: colors.inkMute }]}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          ) : null}
        </Animated.View>
        {backRow ? null : right}
        {center ? null : avatarElement}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  titleSmall: { fontSize: 22 },
  titleLarge: { fontSize: 26 },
  band: { paddingHorizontal: 16, paddingBottom: 6, gap: 8 },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    minHeight: 36,
  },
  back: { marginLeft: -6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stack: { flexDirection: 'column', gap: 10, paddingTop: 8, paddingBottom: 4 },
  stackText: { alignItems: 'center', gap: 2 },
  centerText: { textAlign: 'center' },
  code: { fontSize: 13, fontWeight: '600', marginBottom: 2 },
  title: { fontWeight: '700', letterSpacing: -0.6 },
  sub: { fontSize: 14, marginTop: 2 },
});

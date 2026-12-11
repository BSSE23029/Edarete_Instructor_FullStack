import React from 'react';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import { keyframes } from '@mui/material/styles';
import Text from '../Text';
import Icon from '../Icon';
import { useTheme, courseColors } from '../../theme';
import { Avatar } from '../Tags';
import { focusRing, tap } from '../style';
import shared from './styles';

// the header's text fades in and slides up when it first appears
const enter = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
`;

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
    const picture = <Avatar name={avatar} size={avatarSize} />;
    avatarElement = onAvatar ? (
      <ButtonBase
        component="div"
        onClick={tap(onAvatar)}
        data-testid={avatarTestID}
        aria-label="Profile"
        sx={{ borderRadius: '50%', flexShrink: 0, ...focusRing }}
      >
        {picture}
      </ButtonBase>
    ) : (
      <Stack data-testid={avatarTestID}>{picture}</Stack>
    );
  }

  // The top row with the back button; `right` moves up into this row when it exists.
  let backRow = null;
  if (onBack) {
    backRow = (
      <Stack direction="row" style={styles.navRow}>
        <IconButton
          onClick={tap(onBack)}
          data-testid="band-back"
          aria-label="Back"
          sx={{ p: 0, ml: '-6px', flexShrink: 0, ...focusRing }}
        >
          <Icon name="chevron-back" size={24} color={colors.primary} />
        </IconButton>
        <Stack style={shared.grow} />
        {right}
      </Stack>
    );
  }

  const topPadding = backRow ? 4 : 14;

  return (
    <Stack style={{ ...styles.band, paddingTop: topPadding }}>
      {backRow}
      <Stack
        direction={center ? 'column' : 'row'}
        style={{ ...styles.row, ...(center && styles.stack) }}
      >
        {center ? avatarElement : null}
        <Stack
          sx={{ animation: `${enter} 300ms cubic-bezier(0.33, 1, 0.68, 1)` }}
          style={center ? styles.stackText : shared.grow}
        >
          {code ? (
            <Text style={{ ...styles.code, color: codeColor }} numberOfLines={1}>
              {code}
            </Text>
          ) : null}
          <Text
            style={{
              ...styles.title,
              ...(onBack ? styles.titleSmall : styles.titleLarge),
              color: colors.ink,
              ...(center && styles.centerText),
            }}
            numberOfLines={2}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text style={{ ...styles.sub, color: colors.inkMute }} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </Stack>
        {backRow ? null : right}
        {center ? null : avatarElement}
      </Stack>
    </Stack>
  );
}

const styles = {
  titleSmall: { fontSize: 22 },
  titleLarge: { fontSize: 26 },
  band: { paddingInline: 16, paddingBottom: 6, gap: 8 },
  navRow: { alignItems: 'center', gap: 18, minHeight: 36 },
  row: { alignItems: 'center', gap: 12 },
  stack: { gap: 10, paddingTop: 8, paddingBottom: 4 },
  stackText: { alignItems: 'center', gap: 2, maxWidth: '100%' },
  centerText: { textAlign: 'center' },
  code: { fontSize: 13, fontWeight: 600, marginBottom: 2 },
  title: { fontWeight: 700, letterSpacing: -0.6 },
  sub: { fontSize: 14, marginTop: 2 },
};

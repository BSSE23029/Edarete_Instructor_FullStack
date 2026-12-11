import React from 'react';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Text from '../Text';
import Icon from '../Icon';
import { useTheme } from '../../theme';
import { Avatar } from '../Tags';
import { focusRing, tap } from '../style';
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

  // One button on the left: X when onClose is given, otherwise "<" for onBack.
  let button = null;
  if (onClose || onBack) {
    button = (
      <IconButton
        onClick={tap(onClose || onBack)}
        data-testid={backTestID}
        aria-label={onClose ? 'Close' : 'Back'}
        sx={{ p: 0, flexShrink: 0, ...focusRing }}
      >
        <Icon name={onClose ? 'close' : 'chevron-back'} size={24} color={colors.primary} />
      </IconButton>
    );
  }

  return (
    <Stack
      direction="row"
      style={{ alignItems: 'center', gap: 10, paddingInline: 16, paddingTop: 10, paddingBottom: 4 }}
    >
      {button}
      {avatar ? <Avatar name={avatar} /> : null}
      <Stack style={shared.grow}>
        <Text
          style={{ fontWeight: 700, fontSize: size, letterSpacing: -size * 0.02, color: colors.ink }}
          numberOfLines={1}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text style={{ ...shared.topSub, color: colors.inkMute }} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </Stack>
    </Stack>
  );
}

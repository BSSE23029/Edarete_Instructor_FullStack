import React from 'react';
import MuiButton from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Text from '../Text';
import Icon from '../Icon';
import { useTheme } from '../../theme';
import { flat, focusRing, hoverVeil, pressed, tap } from '../style';

// Button: one tappable button. One component with a `variant` prop instead of a separate
// copy for each look.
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
//   style      extra CSS style, applied last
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
    content = <CircularProgress size={20} sx={{ color: look.text }} />;
  } else {
    content = (
      <>
        {icon ? <Icon name={icon} size={textSize} color={look.text} /> : null}
        {title ? (
          <Text style={{ fontWeight: 600, fontSize: textSize, color: look.text }}>{title}</Text>
        ) : null}
        {iconRight ? <Icon name={iconRight} size={textSize} color={look.text} /> : null}
      </>
    );
  }

  const colourSx = { backgroundColor: look.background, color: look.text };

  return (
    <MuiButton
      data-testid={testID}
      onClick={tap(onPress)}
      disabled={isOff}
      sx={{
        ...colourSx,
        flexShrink: 0,
        padding: '8px 16px',
        ...(wide && { alignSelf: 'stretch', padding: '12px 16px' }),
        ...(pair && { flex: '1 1 0%', padding: '11px 12px' }),
        '&:hover': colourSx,
        '&.Mui-disabled': { ...colourSx, opacity: 0.5 },
        ...hoverVeil,
        ...pressed,
        ...focusRing,
      }}
      style={flat(style)}
    >
      {content}
    </MuiButton>
  );
}

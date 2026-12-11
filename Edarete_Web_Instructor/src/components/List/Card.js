import React from 'react';
import ButtonBase from '@mui/material/ButtonBase';
import MuiCard from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Text from '../Text';
import { useTheme } from '../../theme';
import { flat, focusRing, hoverVeil, tap } from '../style';

// Card: a rounded box that wraps whatever you put inside it (its `children`), with an
// optional heading row on top.
//   title     the heading text; leave it out and there is no heading row at all
//   note      short grey text on the right of the title
//   sub       a grey line under the title
//   right     any element to show on the right instead of `note` (e.g. a small Segmented)
//   gap       space between the children (default 12)
//   padding   space inside the card's edge (default 16)
//   onPress   if given, the whole card can be tapped
//   style     extra CSS style, applied last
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
  const cardStyle = {
    gap: gap,
    padding: padding,
    backgroundColor: colors.card,
    borderColor: colors.line,
    ...flat(style),
  };
  const cardSx = {
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
    minWidth: 0,
    position: 'relative',
    overflow: 'visible',
  };

  // What sits on the right of the title: the `right` element if given, else the note text.
  let titleRight = null;
  if (right) {
    titleRight = right;
  } else if (note) {
    titleRight = (
      <Text style={{ ...styles.note, color: colors.inkMute }}>{note}</Text>
    );
  }

  // The heading row is only drawn when there is a title.
  let heading = null;
  if (title) {
    heading = (
      <Stack>
        <Stack direction="row" style={styles.split}>
          <Text style={{ ...styles.title, color: colors.ink }}>{title}</Text>
          {titleRight}
        </Stack>
        {sub ? (
          <Text style={{ ...styles.sub, color: colors.inkMute }}>{sub}</Text>
        ) : null}
      </Stack>
    );
  }

  // Not tappable: a plain Card.
  if (!onPress) {
    return (
      <MuiCard sx={cardSx} style={cardStyle} data-testid={testID}>
        {heading}
        {children}
      </MuiCard>
    );
  }

  // Tappable: the Card is a button that fades a little while the finger is down.
  return (
    <ButtonBase
      component={MuiCard}
      data-testid={testID}
      onClick={tap(onPress)}
      sx={{
        ...cardSx,
        // ButtonBase resets the border and corners: draw the Card's again
        borderStyle: 'solid',
        borderWidth: 1,
        borderRadius: '12px',
        alignItems: 'stretch',
        justifyContent: 'flex-start',
        textAlign: 'left',
        '&:active': { opacity: 0.7 },
        ...hoverVeil,
        ...focusRing,
      }}
      style={cardStyle}
    >
      {heading}
      {children}
    </ButtonBase>
  );
}

const styles = {
  split: { justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { fontSize: 16, fontWeight: 600, flexShrink: 1, minWidth: 0 },
  note: { fontSize: 13 },
  sub: { fontSize: 13, marginTop: 2 },
};

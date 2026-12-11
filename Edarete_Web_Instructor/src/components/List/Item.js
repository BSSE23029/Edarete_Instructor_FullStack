import React from 'react';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Text from '../Text';
import Icon from '../Icon';
import { useTheme } from '../../theme';
import { Toggle } from './Toggle';
import { focusRing, hoverVeil, tap } from '../style';
import shared from './styles';

// Item: one row in a list - an optional picture on the left, a title and subtitle, and
// something on the right.
//   left        element on the left: an IconTile, an Avatar or an Image
//   title       the main line of text
//   subtitle    a smaller grey line under the title
//   below       any extra content under the text (chips, small fields)
//   end         what to show on the right: a string or number is drawn as grey text,
//               anything else (a Chip, a Button...) is drawn as it is
//   locked      dims the row, shows a lock and stops it being tapped
//   chevron     the ">" arrow on the right: shown on every tappable row unless false
//   toggle      { value, onChange, disabled } = show an on/off switch on the right
//   inset       true = no padding (a bare row inside a card)
//   card        true = the row sits in its own rounded card
//   onPress     makes the row tappable (ignored when locked)
//   align       'center' (default) or 'start' (items line up at the top)
//   titleColor  a colour for the title instead of the normal ink colour
//   testID      an id for tests; the switch gets `${testID}-switch`
export function Item({
  left,
  title,
  subtitle,
  below,
  end,
  locked,
  chevron,
  toggle,
  inset,
  card,
  onPress,
  align = 'center',
  titleColor,
  testID,
}) {
  const { colors } = useTheme();

  // A tappable row says so with an arrow, unless the caller turns it off.
  const showChevron = chevron ?? Boolean(onPress);

  // `end` can be plain text/number or a ready-made element.
  // Text and numbers need wrapping in <Text>; an element is shown unchanged.
  let endContent = end;
  if (typeof end === 'string' || typeof end === 'number') {
    endContent = (
      <Text style={{ ...styles.end, color: colors.inkMute }}>{end}</Text>
    );
  }

  // The switch's id for tests, only when the row itself has one.
  let switchTestID;
  if (testID) {
    switchTestID = testID + '-switch';
  }

  // The switch, drawn only when a `toggle` object is passed.
  // Each of its fields is handed to Toggle by name.
  let switchElement = null;
  if (toggle) {
    switchElement = (
      <Toggle
        value={toggle.value}
        onChange={toggle.onChange}
        disabled={toggle.disabled}
        testID={switchTestID}
      />
    );
  }

  const body = (
    <>
      {left ? <Stack style={locked ? styles.dim : undefined}>{left}</Stack> : null}
      <ListItemText
        disableTypography
        sx={{
          m: 0,
          flex: '1 1 0%',
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
        }}
      >
        <Text
          style={{
            ...styles.itemTitle,
            color: titleColor || colors.ink,
            ...(locked && styles.dim),
          }}
          numberOfLines={1}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text style={{ ...styles.itemSub, color: colors.inkMute }} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
        {below}
      </ListItemText>
      {endContent}
      {switchElement}
      {locked ? (
        <Icon name="lock-closed-outline" size={18} color={colors.faint} />
      ) : null}
      {showChevron && !locked ? (
        <Icon name="chevron-forward" size={16} color={colors.chevron} />
      ) : null}
    </>
  );

  const row = {
    ...styles.item,
    ...(inset && styles.inset),
    ...(align === 'start' && styles.alignStart),
  };
  // With `card`, the row gets its own rounded card background.
  const cardStyle = card
    ? { ...shared.list, backgroundColor: colors.card, borderColor: colors.line }
    : null;

  // A row that cannot be tapped (no onPress, or locked) is a plain box...
  if (!onPress || locked) {
    return (
      <Stack direction="row" style={{ ...row, ...cardStyle }} data-testid={testID}>
        {body}
      </Stack>
    );
  }

  // ...otherwise it is a ListItemButton that greys its background while pressed.
  return (
    <ListItemButton
      component="div"
      onClick={tap(onPress)}
      data-testid={testID}
      sx={{
        flexGrow: 0,
        flexShrink: 0,
        '&:active': { backgroundColor: colors.fill },
        ...hoverVeil,
        ...focusRing,
      }}
      style={{ ...row, ...cardStyle }}
    >
      {body}
    </ListItemButton>
  );
}

const styles = {
  alignStart: { alignItems: 'flex-start' },
  item: {
    alignItems: 'center',
    gap: 12,
    paddingBlock: 12,
    paddingInline: 16,
    minHeight: 52,
  },
  inset: { paddingBlock: 0, paddingInline: 0, minHeight: 0 },
  dim: { opacity: 0.55 },
  itemTitle: { fontSize: 14.5, fontWeight: 500 },
  itemSub: { fontSize: 13 },
  end: { fontSize: 14, fontVariantNumeric: 'tabular-nums' },
};

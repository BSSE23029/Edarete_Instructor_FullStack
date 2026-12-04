import React from 'react';
import { Pressable, StyleSheet, View } from '../../native';
import Text from '../Text';
import Icon from '../Icon';
import { useTheme } from '../../theme';
import { Toggle } from './Toggle';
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
      <Text style={[styles.end, { color: colors.inkMute }]}>{end}</Text>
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
    <View
      style={[
        styles.item,
        inset && styles.inset,
        align === 'start' && styles.alignStart,
      ]}
    >
      {left ? <View style={locked && styles.dim}>{left}</View> : null}
      <View style={styles.txt}>
        <Text
          style={[
            styles.itemTitle,
            { color: titleColor || colors.ink },
            locked && styles.dim,
          ]}
          numberOfLines={1}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={[styles.itemSub, { color: colors.inkMute }]}
            numberOfLines={1}
          >
            {subtitle}
          </Text>
        ) : null}
        {below}
      </View>
      {endContent}
      {switchElement}
      {locked ? (
        <Icon name="lock-closed-outline" size={18} color={colors.faint} />
      ) : null}
      {showChevron && !locked ? (
        <Icon name="chevron-forward" size={16} color={colors.chevron} />
      ) : null}
    </View>
  );

  // With `card`, the row gets its own rounded card background.
  let outerStyle = null;
  if (card) {
    outerStyle = [shared.list, { backgroundColor: colors.card }];
  }

  // A row that cannot be tapped (no onPress, or locked) is a plain View...
  if (!onPress || locked) {
    return (
      <View style={outerStyle} testID={testID}>
        {body}
      </View>
    );
  }

  // ...otherwise it is a Pressable that greys its background while pressed.
  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        outerStyle,
        pressed && { backgroundColor: colors.fill },
      ]}
    >
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  alignStart: { alignItems: 'flex-start' },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 52,
  },
  inset: { paddingVertical: 0, paddingHorizontal: 0, minHeight: 0 },
  dim: { opacity: 0.55 },
  txt: { flex: 1, minWidth: 0, gap: 2 },
  itemTitle: { fontSize: 14.5, fontWeight: '500', flexShrink: 1 },
  itemSub: { fontSize: 13 },
  end: { fontSize: 14, fontVariant: ['tabular-nums'] },
});

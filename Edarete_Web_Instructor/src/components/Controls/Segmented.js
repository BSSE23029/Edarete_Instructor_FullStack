import React from 'react';
import { Pressable, StyleSheet, View } from '../../native';
import Text from '../Text';
import { useTheme } from '../../theme';

// Segmented: an iOS-style switch (.seg). A grey track holds one segment per option, and the
// picked segment is raised on a lighter background. An option's count is drawn under its label.
//   options   the segments: [{ key, label, count? }]
//   value     the key of the picked segment
//   onChange  called with the tapped segment's key
//   size      text size: 13 (default), or 12 / 11 where space is tight
//   compact   true = the small switch beside a heading: 12px text, each segment only as wide
//             as its label
//   style     extra style for the track
//   testID    a name tests use to find the switch; each segment gets `${testID}-${key}`
export function Segmented({
  options,
  value,
  onChange,
  size = 13,
  compact,
  style,
  testID,
}) {
  const { colors } = useTheme();
  const fontSize = compact ? 12 : size;

  return (
    <View
      testID={testID}
      style={[styles.seg, { backgroundColor: colors.segment }, style]}
    >
      {options.map(option => {
        const isPicked = option.key === value;
        const textColor = isPicked ? colors.segmentOnText : colors.inkSecondary;
        // the raised look for the picked segment only
        const pickedStyle = isPicked
          ? [styles.segOn, { backgroundColor: colors.segmentOn }]
          : null;
        const segmentTestID = testID ? `${testID}-${option.key}` : undefined;

        return (
          <Pressable
            key={option.key}
            onPress={() => onChange(option.key)}
            testID={segmentTestID}
            style={[styles.segItem, compact && styles.compactItem, pickedStyle]}
          >
            <Text
              numberOfLines={1}
              style={[
                isPicked ? styles.segTextOn : styles.segTextOff,
                { fontSize: fontSize, color: textColor },
              ]}
            >
              {option.label}
            </Text>
            {option.count != null ? (
              <Text style={[styles.count, { color: textColor }]}>
                {option.count}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  // a count sits on its own line under the label, so five labels with counts fit a phone
  count: { fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
  segTextOn: { fontWeight: '600' },
  segTextOff: { fontWeight: '500' },
  // iOS segmented control: a grey well, the picked segment raised in white
  seg: { flexDirection: 'row', borderRadius: 8, padding: 3 },
  segItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: 6,
  },
  compactItem: { flex: 0, paddingVertical: 4, paddingHorizontal: 10 },
  segOn: {
    elevation: 2,
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
});

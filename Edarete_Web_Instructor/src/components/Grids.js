import React from 'react';
import { Pressable, StyleSheet, View } from '../native';
import Text from './Text';
import Icon from './Icon';
import { useTheme } from '../theme';

// WeekStrip: the timetable's week picker - a "<" to go to the week before, the seven days
// (the picked day highlighted), and a ">" to go to the week after.
//   days      the week to show, Monday first: [{ key, name ('Monday'), num }]
//   value     the key of the picked day
//   onChange  called with the tapped day's key
//   onMove    called with -1 (the week before) or 1 (the week after)
// Test ids: each day is "week-<key>", the arrows are "week-prev" and "week-next".
export function WeekStrip({ days, value, onChange, onMove }) {
  const { colors } = useTheme();
  return (
    <View style={styles.strip}>
      <WeekArrow
        icon="chevron-back"
        testID="week-prev"
        color={colors.inkMute}
        onPress={() => onMove(-1)}
      />
      {days.map(day => {
        const isPicked = day.key === value;
        // The picked day is a solid accent cell with light text.
        const nameColor = isPicked ? colors.onPrimary : colors.inkMute;
        const numberColor = isPicked ? colors.onPrimary : colors.ink;
        return (
          <Pressable
            key={day.key}
            onPress={() => onChange(day.key)}
            testID={'week-' + day.key}
            style={({ pressed }) => [
              styles.stripDay,
              isPicked && { backgroundColor: colors.primary },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.stripName, { color: nameColor }]}>
              {/* the first three letters: "Mon", "Tue", ... */}
              {String(day.name).slice(0, 3)}
            </Text>
            <Text style={[styles.stripNum, { color: numberColor }]}>
              {day.num}
            </Text>
          </Pressable>
        );
      })}
      <WeekArrow
        icon="chevron-forward"
        testID="week-next"
        color={colors.inkMute}
        onPress={() => onMove(1)}
      />
    </View>
  );
}

// WeekArrow: the "<" or ">" button at either end of the strip.
//   icon     'chevron-back' or 'chevron-forward'
//   testID   an id for tests
//   color    the icon's colour
//   onPress  called when tapped
function WeekArrow({ icon, testID, color, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      testID={testID}
      style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
    >
      <Icon name={icon} size={16} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  strip: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  arrow: { paddingVertical: 8 },
  stripDay: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 12,
  },
  pressed: { opacity: 0.6 },
  stripName: { fontSize: 11 },
  stripNum: { fontSize: 14, fontWeight: '500', fontVariant: ['tabular-nums'] },
});

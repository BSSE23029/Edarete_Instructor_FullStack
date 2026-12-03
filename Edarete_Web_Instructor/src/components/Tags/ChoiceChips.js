import React from 'react';
import { StyleSheet, View } from '../../native';
import { Chip } from './Chip';

// ChoiceChips: a wrapping row of filter chips (.chips). The picked chip is solid accent with
// white text; a chip whose count is 0 cannot be picked.
//   options   the chips: [{ key, label, count?, color?, dot? }]
//             count  a number added after the label ("Quiz 4")
//             color  a course or component colour for the chip
//             dot    true = draw that colour as a dot before the label
//   value     the picked key (when `multi` is not set)
//   values    the array of picked keys (when `multi` is set)
//   multi     true = several chips can be picked at once
//   onChange  called with the tapped key, or with the new array of keys when `multi`
//   check     true = a tick on each picked chip
//   big       true = larger chips
//   testID    a name tests use to find the row; each chip gets `${testID}-${key}`
export function ChoiceChips({
  options,
  value,
  values,
  multi,
  onChange,
  check,
  big,
  testID,
}) {
  const pickedKeys = values || [];

  function isPicked(key) {
    if (multi) {
      return pickedKeys.includes(key);
    }
    return key === value;
  }

  function press(key) {
    if (!multi) {
      onChange(key);
      return;
    }
    // multi: tapping a picked chip removes it, tapping another adds it
    if (pickedKeys.includes(key)) {
      onChange(pickedKeys.filter(pickedKey => pickedKey !== key));
    } else {
      onChange(pickedKeys.concat([key]));
    }
  }

  const chips = options.map(option => {
    const picked = isPicked(option.key);
    const label =
      option.count != null ? `${option.label} ${option.count}` : option.label;
    return (
      <Chip
        key={option.key}
        label={label}
        big={big}
        tone={picked ? 'sel' : 'neutral'}
        // a picked chip is always solid accent, so its own colour and dot are dropped
        color={picked ? undefined : option.color}
        dot={!picked && Boolean(option.color && option.dot)}
        icon={picked && check ? 'checkmark' : undefined}
        disabled={option.count === 0 && !picked}
        onPress={() => press(option.key)}
        testID={testID ? `${testID}-${option.key}` : undefined}
      />
    );
  });

  return (
    <View style={styles.row} testID={testID}>
      {chips}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});

import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from '../../native';
import Text from '../Text';
import { useTheme } from '../../theme';
import { Dot } from '../Tags';
import { BottomSheet } from './BottomSheet';
import { OptionRow } from './OptionRow';
import shared from './styles';

// SelectField: a drop-down (.input.select). It shows the current choice and a ▾; tapping it
// opens a bottom sheet listing the options, and tapping an option picks it.
//   value     the key of the picked option
//   options   [{ key, label, color? }]; a color draws a coloured dot before the label
//   onChange  called with the key of the option that was tapped
//   title     the heading of the sheet ("Day", "Time", "Course")
//   invalid   true = red border
//   onPress   optional: called instead of opening the list, for a screen that opens its own
//             sheet ("Opens on" picks a day and a time)
//   display   optional: text to show instead of the picked option's label (goes with onPress)
//   testID    a name tests use to find the field; each option gets `${testID}-${key}`
export function SelectField({
  value,
  options = [],
  onChange,
  title,
  invalid,
  onPress,
  display,
  testID,
}) {
  const { colors } = useTheme();
  // true while the sheet of options is open
  const [open, setOpen] = useState(false);
  // the sheet's ScrollView, so a long list (48 times) can open scrolled to the picked option
  const sheetScroll = useRef(null);

  // What the closed field shows: `display` if given, else the picked option (or nothing).
  const pickedOption = options.find(option => option.key === value);
  let current = pickedOption;
  if (display != null) {
    current = { label: display };
  }
  const showDot = Boolean(current && current.color);

  function handlePress(event) {
    if (onPress) {
      onPress(event); // the screen opens its own sheet
    } else {
      setOpen(true);
    }
  }

  function closeSheet() {
    setOpen(false);
  }

  function pick(key) {
    onChange(key);
    setOpen(false);
  }

  // Runs when the picked option's row has been laid out: scroll so it sits near the top.
  function scrollToPicked(event) {
    if (sheetScroll.current) {
      sheetScroll.current.scrollTo({
        y: Math.max(0, event.nativeEvent.layout.y - 120),
        animated: false,
      });
    }
  }

  return (
    <>
      <Pressable
        onPress={handlePress}
        testID={testID}
        style={[
          shared.box,
          styles.select,
          {
            borderColor: invalid ? colors.error : colors.inputLine,
            backgroundColor: colors.card,
          },
        ]}
      >
        {showDot ? <Dot color={current.color} /> : null}
        <Text
          style={[shared.input, { color: current ? colors.ink : colors.faint }]}
          numberOfLines={1}
        >
          {current ? current.label : 'Choose'}
        </Text>
        <Text style={[styles.caret, { color: colors.inkMute }]}>{'▾'}</Text>
      </Pressable>
      <BottomSheet
        visible={open}
        onClose={closeSheet}
        title={title}
        scrollRef={sheetScroll}
      >
        {options.map(option => {
          const isPicked = option.key === value;
          return (
            <View
              key={option.key}
              onLayout={isPicked ? scrollToPicked : undefined}
            >
              <OptionRow
                title={option.label}
                selected={isPicked}
                testID={testID ? `${testID}-${option.key}` : undefined}
                onPress={() => pick(option.key)}
              />
            </View>
          );
        })}
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  select: { justifyContent: 'space-between' },
  caret: { fontSize: 12 },
});

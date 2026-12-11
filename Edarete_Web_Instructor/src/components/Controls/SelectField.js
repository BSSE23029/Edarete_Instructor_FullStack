import React, { useCallback, useState } from 'react';
import ButtonBase from '@mui/material/ButtonBase';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Stack from '@mui/material/Stack';
import Text from '../Text';
import { useTheme } from '../../theme';
import { Dot } from '../Tags';
import { BottomSheet } from './BottomSheet';
import { OptionRow } from './OptionRow';
import { focusRing, hoverVeil, tap } from '../style';
import shared from './styles';

// SelectField: a drop-down. It shows the current choice and a triangle; tapping it opens a
// bottom sheet listing the options, and tapping an option picks it.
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

  // A long list (48 times) opens scrolled so the picked option sits near the top.
  const scrollToPicked = useCallback(row => {
    const box = row && row.closest('[data-sheet-scroll]');
    if (box) {
      box.scrollTop += row.getBoundingClientRect().top - box.getBoundingClientRect().top - 120;
    }
  }, []);

  return (
    <>
      <ButtonBase
        component="div"
        onClick={tap(handlePress)}
        data-testid={testID}
        sx={{ ...hoverVeil, ...focusRing }}
        style={{
          ...shared.box,
          justifyContent: 'space-between',
          flexShrink: 0,
          borderColor: invalid ? colors.error : colors.inputLine,
          backgroundColor: colors.card,
        }}
      >
        {showDot ? <Dot color={current.color} /> : null}
        <Text
          style={[
            shared.input,
            { textAlign: 'left', color: current ? colors.ink : colors.faint },
          ]}
          numberOfLines={1}
        >
          {current ? current.label : 'Choose'}
        </Text>
        {/* drawn, not the ▾ glyph: its width differs from font to font */}
        <Stack
          aria-hidden="true"
          style={{
            width: 0,
            borderInline: '3px solid transparent',
            borderTop: `4px solid ${colors.inkMute}`,
          }}
        />
      </ButtonBase>
      <BottomSheet visible={open} onClose={closeSheet} title={title}>
        <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {options.map(option => {
            const isPicked = option.key === value;
            return (
              <ListItem
                key={option.key}
                ref={isPicked ? scrollToPicked : undefined}
                disablePadding
                sx={{ flexDirection: 'column', alignItems: 'stretch' }}
              >
                <OptionRow
                  title={option.label}
                  selected={isPicked}
                  testID={testID ? `${testID}-${option.key}` : undefined}
                  onPress={() => pick(option.key)}
                />
              </ListItem>
            );
          })}
        </List>
      </BottomSheet>
    </>
  );
}

import React, { useState } from 'react';
import { StyleSheet, View } from '../../native';
import { TextInput } from '../Text';
import Icon from '../Icon';
import { useTheme } from '../../theme';
import shared from './styles';

// TextField: a styled text box (.input). It has a thin border, a soft accent ring while it is
// focused, and a red border when `invalid`. Put it inside a <Field> for a label and error line.
//
// Props that change how the box looks:
//   invalid    true = red border (pass Boolean(error) when the Field around it has an error)
//   area       true = several lines tall (a comment or a question)
//   minHeight  the height of an `area` box; 96 if left out
//   search     true = a magnifying-glass icon inside the box
//   style      style for the outer view (e.g. flex: 1 to share a row)
//
// Props passed straight on to the TextInput inside:
//   value, onChangeText (called with the new text), placeholder, keyboardType,
//   autoCapitalize, autoCorrect, autoComplete, returnKeyType, onSubmitEditing (return key
//   pressed), onBlur (the box lost the keyboard) and testID
export function TextField({
  invalid,
  area,
  minHeight = 96,
  search,
  style,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  autoCapitalize,
  autoCorrect,
  autoComplete,
  returnKeyType,
  onSubmitEditing,
  onBlur,
  testID,
}) {
  const { colors } = useTheme();
  // true while the keyboard is typing into this box
  const [focused, setFocused] = useState(false);

  // Border colour: red for an error wins, then accent while focused, else the normal line.
  let borderColor = colors.inputLine;
  if (invalid) {
    borderColor = colors.error;
  } else if (focused) {
    borderColor = colors.primary;
  }

  // Extra style for a multi-line box: taller lines and a minimum height.
  const areaStyle = area ? [styles.area, { minHeight: minHeight }] : null;

  function handleFocus() {
    setFocused(true);
  }

  function handleBlur(event) {
    setFocused(false);
    // the caller's onBlur is optional
    if (onBlur) {
      onBlur(event);
    }
  }

  return (
    <View style={style}>
      {/* the focus ring: a 3px border that is transparent until the box is focused */}
      <View
        style={[styles.ring, focused && { borderColor: colors.primaryTint }]}
      >
        <View
          style={[
            shared.box,
            { backgroundColor: colors.card, borderColor: borderColor },
          ]}
        >
          {search ? (
            <Icon name="search-outline" size={16} color={colors.faint} />
          ) : null}
          <TextInput
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={colors.faint}
            keyboardType={keyboardType}
            autoCapitalize={autoCapitalize}
            autoCorrect={autoCorrect}
            autoComplete={autoComplete}
            returnKeyType={returnKeyType}
            onSubmitEditing={onSubmitEditing}
            multiline={area}
            textAlignVertical={area ? 'top' : 'center'}
            style={[shared.input, areaStyle, { color: colors.ink }]}
            onFocus={handleFocus}
            onBlur={handleBlur}
            testID={testID}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    borderWidth: 3,
    borderRadius: 11,
    margin: -3,
    borderColor: 'transparent',
  },
  area: { lineHeight: 22 },
});

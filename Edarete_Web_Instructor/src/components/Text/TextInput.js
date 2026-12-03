import React from 'react';
import { StyleSheet, TextInput as NativeTextInput } from '../../native';

// TextInput: React Native's own TextInput, with the app's font (Inter) set first.
// TextField, MarkInput, the login code box and the multiple-choice option boxes use it.
//
// Every prop is passed straight on to React Native's TextInput:
//   ref                   lets the caller control the box, e.g. LoginScreen calls
//                         otpRef.current.focus(). In React 19 a function component receives
//                         `ref` as an ordinary prop, so no forwardRef wrapper is needed.
//   value                 the text in the box
//   onChangeText          called with the new text on every key press
//   placeholder           grey hint shown while the box is empty
//   placeholderTextColor  colour of that hint
//   keyboardType          which keyboard opens: 'decimal-pad', 'email-address', 'number-pad'
//   autoCapitalize        'none' or 'characters'
//   autoCorrect           false = no spelling correction
//   autoComplete          'email' lets the phone offer saved email addresses
//   returnKeyType         the label on the keyboard's return key: 'done' or 'send'
//   onSubmitEditing       called when the return key is pressed
//   onFocus / onBlur      called when the box gains / loses the keyboard
//   maxLength             the most characters allowed
//   caretHidden           true = no blinking cursor (the hidden code box)
//   selectTextOnFocus     true = select all the text when tapped (the mark boxes)
//   multiline             true = several lines (a comment or a question)
//   textAlignVertical     'top' or 'center' (Android only)
//   style                 the caller's style; it comes after the font, so it wins
//   testID                a name tests use to find this box
export function TextInput({
  ref,
  value,
  onChangeText,
  placeholder,
  placeholderTextColor,
  keyboardType,
  autoCapitalize,
  autoCorrect,
  autoComplete,
  returnKeyType,
  onSubmitEditing,
  onFocus,
  onBlur,
  maxLength,
  caretHidden,
  selectTextOnFocus,
  multiline,
  textAlignVertical,
  style,
  testID,
}) {
  return (
    <NativeTextInput
      ref={ref}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={placeholderTextColor}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize}
      autoCorrect={autoCorrect}
      autoComplete={autoComplete}
      returnKeyType={returnKeyType}
      onSubmitEditing={onSubmitEditing}
      onFocus={onFocus}
      onBlur={onBlur}
      maxLength={maxLength}
      caretHidden={caretHidden}
      selectTextOnFocus={selectTextOnFocus}
      multiline={multiline}
      textAlignVertical={textAlignVertical}
      style={[styles.font, style]}
      testID={testID}
    />
  );
}

// The same font as Text (see Text.js).
const styles = StyleSheet.create({
  font: { fontFamily: 'Inter' },
});

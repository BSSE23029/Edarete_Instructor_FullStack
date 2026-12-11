import React from 'react';
import InputBase from '@mui/material/InputBase';
import { flat } from '../style';

const INPUT_MODE = {
  'decimal-pad': 'decimal',
  'number-pad': 'numeric',
  numeric: 'numeric',
  'phone-pad': 'tel',
  'email-address': 'email',
  url: 'url',
};

// TextInput: a bare MUI InputBase. `style` lands on the <input> / <textarea> itself.
// TextField uses its own OutlinedInput; MarkInput, the login code box and the
// multiple-choice option boxes use this one.
//   ref                   the <input> element (LoginScreen calls otpRef.current.focus())
//   value                 the text in the box
//   onChangeText          called with the new text on every key press
//   placeholder           grey hint shown while the box is empty
//   placeholderTextColor  colour of that hint
//   keyboardType          'decimal-pad' | 'email-address' | 'number-pad' ...
//   secureTextEntry       true = a password box
//   autoCapitalize, autoCorrect, autoComplete, autoFocus, maxLength
//   returnKeyType         the label on a phone keyboard's return key: 'done' or 'send'
//   onSubmitEditing       called when Enter is pressed
//   onKeyDown, onClick, onFocus, onBlur
//   caretHidden           true = no blinking cursor (the hidden code box)
//   selectTextOnFocus     true = select all the text on focus (the mark boxes)
//   multiline             true = several lines (a comment or a question)
//   editable              false = read only
//   testID                a name tests use to find this box
export function TextInput({
  ref,
  value,
  onChangeText,
  placeholder,
  placeholderTextColor,
  keyboardType,
  secureTextEntry,
  autoCapitalize,
  autoCorrect,
  autoComplete,
  autoFocus,
  returnKeyType,
  onSubmitEditing,
  onKeyDown,
  onClick,
  onFocus,
  onBlur,
  maxLength,
  caretHidden,
  selectTextOnFocus,
  multiline,
  editable,
  style,
  testID,
}) {
  return (
    <InputBase
      // no box of its own: the input is laid out directly by the parent
      sx={{
        display: 'contents',
        '& input::placeholder, & textarea::placeholder': {
          color: placeholderTextColor,
          opacity: 1,
        },
      }}
      inputRef={ref}
      value={value === null ? '' : value}
      type={multiline ? undefined : secureTextEntry ? 'password' : 'text'}
      multiline={multiline}
      placeholder={placeholder}
      autoComplete={autoComplete}
      autoFocus={autoFocus}
      readOnly={editable === false}
      onChange={e => {
        if (onChangeText) onChangeText(e.target.value);
      }}
      onFocus={e => {
        if (selectTextOnFocus) e.target.select();
        if (onFocus) onFocus(e);
      }}
      onBlur={onBlur}
      onClick={onClick}
      onKeyDown={e => {
        if (onKeyDown) onKeyDown(e);
        if (e.key === 'Enter' && !multiline && onSubmitEditing) {
          e.preventDefault();
          onSubmitEditing({ nativeEvent: { text: e.target.value } });
        }
      }}
      inputProps={{
        maxLength,
        inputMode: INPUT_MODE[keyboardType],
        enterKeyHint: returnKeyType === 'none' ? undefined : returnKeyType,
        autoCapitalize: autoCapitalize === 'none' ? 'off' : autoCapitalize,
        autoCorrect: autoCorrect === false ? 'off' : undefined,
        spellCheck: autoCorrect === false ? false : undefined,
        'data-testid': testID,
        style: {
          height: 'auto',
          padding: 0,
          boxSizing: 'border-box',
          ...(caretHidden && { caretColor: 'transparent' }),
          ...flat(style),
        },
      }}
    />
  );
}

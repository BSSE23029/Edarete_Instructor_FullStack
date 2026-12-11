import React from 'react';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import Icon from '../Icon';
import { useTheme } from '../../theme';
import { flat } from '../style';

const INPUT_MODE = {
  'decimal-pad': 'decimal',
  'number-pad': 'numeric',
  numeric: 'numeric',
  'phone-pad': 'tel',
  'email-address': 'email',
  url: 'url',
};

// TextField: a styled text box (MUI OutlinedInput). It has a thin border, a soft accent ring
// while it is focused, and a red border when `invalid`. Put it inside a <Field> for a label and
// error line.
//
// Props that change how the box looks:
//   invalid    true = red border (pass Boolean(error) when the Field around it has an error)
//   area       true = several lines tall (a comment or a question)
//   minHeight  the height of an `area` box; 96 if left out
//   search     true = a magnifying-glass icon inside the box
//   style      style for the outer view (e.g. flex: 1 to share a row)
//
// Props for the input inside:
//   value, onChangeText (called with the new text), placeholder, keyboardType,
//   autoCapitalize, autoCorrect, autoComplete, returnKeyType, onSubmitEditing (Enter),
//   onBlur and testID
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
  // Border colour: red for an error wins, then accent while focused, else the normal line.
  const borderColor = invalid ? colors.error : colors.inputLine;
  const focusColor = invalid ? colors.error : colors.primary;

  return (
    <Stack style={flat(style)}>
      <OutlinedInput
        notched={false}
        value={value === null ? '' : value}
        type={area ? undefined : 'text'}
        multiline={area}
        placeholder={placeholder}
        autoComplete={autoComplete}
        startAdornment={
          search ? <Icon name="search-outline" size={16} color={colors.faint} /> : null
        }
        onChange={e => {
          if (onChangeText) onChangeText(e.target.value);
        }}
        onBlur={onBlur}
        onKeyDown={e => {
          if (e.key === 'Enter' && !area && onSubmitEditing) {
            e.preventDefault();
            onSubmitEditing({ nativeEvent: { text: e.target.value } });
          }
        }}
        inputProps={{
          inputMode: INPUT_MODE[keyboardType],
          enterKeyHint: returnKeyType === 'none' ? undefined : returnKeyType,
          autoCapitalize: autoCapitalize === 'none' ? 'off' : autoCapitalize,
          autoCorrect: autoCorrect === false ? 'off' : undefined,
          spellCheck: autoCorrect === false ? false : undefined,
          'data-testid': testID,
        }}
        sx={{
          gap: '8px',
          // the outline is drawn over the box, so its 1px is part of the padding
          padding: '1px 13px',
          borderRadius: '8px',
          backgroundColor: colors.card,
          color: colors.ink,
          fontSize: 14.5,
          lineHeight: 'normal',
          // the height of an area goes on the box: on the textarea, autosizing adds the padding twice
          ...(area && { minHeight: minHeight + 2, alignItems: 'flex-start' }),
          '& .MuiOutlinedInput-input': {
            height: 'auto',
            padding: '10px 0',
            boxSizing: 'border-box',
            ...(area && { lineHeight: '22px' }),
            '&::placeholder': { color: colors.faint, opacity: 1 },
          },
          '& .MuiOutlinedInput-notchedOutline, &:hover .MuiOutlinedInput-notchedOutline': {
            borderColor,
          },
          '&.Mui-focused': { boxShadow: `0 0 0 3px ${colors.primaryTint}` },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: focusColor,
            borderWidth: 1,
          },
        }}
      />
    </Stack>
  );
}

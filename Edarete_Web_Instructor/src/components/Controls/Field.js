import React from 'react';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Text from '../Text';
import Icon from '../Icon';
import { useTheme } from '../../theme';
import { tap } from '../style';
import shared from './styles';

const ROW = { alignItems: 'center', gap: 6 };

// Field: one form field. It draws the label (with a red * when required and an optional (i)
// icon), then the control you put inside it, then either a red error line or a muted help line.
// Field does not change its children. To give a TextField a red border as well, pass the same
// error to it yourself:
//   <Field label="Email" error={errors.email}>
//     <TextField invalid={Boolean(errors.email)} ... />
//   </Field>
//   label        the text above the control ("Email", "Total marks")
//   required     true = a red " *" after the label
//   info         true = an (i) icon after the label
//   onInfo       called when the (i) icon is tapped; without it the icon does nothing
//   live         a muted help line under the control, shown only when there is no error
//   error        a message shown in red under the control
//   errorTestID  a name tests use to find the error line
//   children     the control: a TextField, SelectField, ChoiceChips, Segmented, ...
export function Field({
  label,
  required,
  info,
  onInfo,
  live,
  error,
  errorTestID,
  children,
}) {
  const { colors } = useTheme();

  // The line under the control: the error if there is one, else the help line, else nothing.
  let footer = null;
  if (error) {
    footer = (
      <Stack direction="row" style={ROW}>
        <Icon name="alert-circle-outline" size={14} color={colors.error} />
        <Text style={[shared.small, shared.fill, { color: colors.error }]} testID={errorTestID}>
          {error}
        </Text>
      </Stack>
    );
  } else if (live) {
    footer = <Text style={[shared.small, { color: colors.inkMute }]}>{live}</Text>;
  }

  return (
    <Stack style={{ gap: 6 }}>
      {label ? (
        <Stack direction="row" style={ROW}>
          <Text style={[shared.small, { color: colors.inkMute }]}>
            {label}
            {required ? <Text style={{ color: colors.error }}> *</Text> : null}
          </Text>
          {info ? (
            <IconButton onClick={tap(onInfo)} disabled={!onInfo} sx={{ p: 0 }} aria-label="More information">
              <Icon name="information-circle-outline" size={14} color={colors.faint} />
            </IconButton>
          ) : null}
        </Stack>
      ) : null}
      {children}
      {footer}
    </Stack>
  );
}

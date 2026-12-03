import React from 'react';
import { Pressable, StyleSheet, View } from '../../native';
import Text from '../Text';
import Icon from '../Icon';
import { useTheme } from '../../theme';
import shared from './styles';

// Field: one form field (.field). It draws the label (with a red * when required and an
// optional (i) icon), then the control you put inside it, then either a red error line or a
// muted help line.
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
      <View style={styles.labelRow}>
        <Icon name="alert-circle-outline" size={14} color={colors.error} />
        <Text
          style={[shared.small, shared.fill, { color: colors.error }]}
          testID={errorTestID}
        >
          {error}
        </Text>
      </View>
    );
  } else if (live) {
    footer = (
      <Text style={[shared.small, { color: colors.inkMute }]}>{live}</Text>
    );
  }

  return (
    <View style={styles.field}>
      {label ? (
        <View style={styles.labelRow}>
          <Text style={[shared.small, { color: colors.inkMute }]}>
            {label}
            {required ? <Text style={{ color: colors.error }}> *</Text> : null}
          </Text>
          {info ? (
            <Pressable onPress={onInfo} disabled={!onInfo} hitSlop={8}>
              <Icon
                name="information-circle-outline"
                size={14}
                color={colors.faint}
              />
            </Pressable>
          ) : null}
        </View>
      ) : null}
      {children}
      {footer}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});

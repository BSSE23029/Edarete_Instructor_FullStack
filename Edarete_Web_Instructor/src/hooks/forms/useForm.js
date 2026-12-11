// The values and errors of a form.
// Used by: ComponentFormScreen, LoginScreen, Timetable.
import { useState } from 'react';

// ---------- useForm: the values and errors of a form ----------
//
//   const { values, errors, setField, touchField, submit } = useForm({ email: '' }, validate);
//   <TextField
//     value={values.email}
//     onChangeText={text => setField('email', text)}
//     onBlur={() => touchField('email')}
//   />
//
// validate(values) returns an object of error messages, e.g. { email: 'Enter your email' }.
// A field's error is shown once the user has left that field (touchField), or for every
// field after the first submit. After that it updates live while the user types.
export function useForm(initialValues, validate) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({}); // { email: true } = the user has left this field
  const [triedSubmit, setTriedSubmit] = useState(false);

  // setField('email', 'a@b.pk'): change one field and keep the others.
  // The "prev =>" form of setValues always works on the newest values.
  function setField(name, value) {
    setValues(prev => {
      const next = Object.assign({}, prev); // a copy: state must not be changed in place
      next[name] = value;
      return next;
    });
  }

  // touchField('email'): the user left this field, so from now on it shows its error.
  function touchField(name) {
    setTouched(prev => {
      if (prev[name]) {
        return prev; // already touched: nothing changes
      }
      const next = Object.assign({}, prev);
      next[name] = true;
      return next;
    });
  }

  // Run the checks. No validate function means no checks.
  function check(formValues) {
    if (!validate) {
      return {};
    }
    return validate(formValues);
  }

  // The errors to show: all of them after a submit, otherwise only touched fields.
  const allErrors = check(values);
  let errors = allErrors;
  if (!triedSubmit) {
    errors = {};
    for (const name in allErrors) {
      if (touched[name]) {
        errors[name] = allErrors[name];
      }
    }
  }

  // submit(onValid): check the form; call onValid(values) only when there are no errors.
  // Returns what onValid returns (or undefined when there were errors).
  function submit(onValid) {
    setTriedSubmit(true);
    const found = check(values);
    if (Object.keys(found).length === 0) {
      return onValid(values);
    }
    return undefined;
  }

  // reset: start over with new values (nothing touched, no submit tried)
  function reset(nextValues) {
    if (nextValues === undefined) {
      nextValues = initialValues;
    }
    setValues(nextValues);
    setTouched({});
    setTriedSubmit(false);
  }

  return {
    values: values,
    errors: errors,
    setField: setField,
    touchField: touchField,
    submit: submit,
    reset: reset,
    setValues: setValues,
  };
}

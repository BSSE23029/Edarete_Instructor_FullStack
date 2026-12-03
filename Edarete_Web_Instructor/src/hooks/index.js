import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from '../native';
import { launchImageLibrary } from '../native/image-picker';
import {
  useFocusEffect,
  useNavigation,
  usePreventRemove,
} from '../native/navigation';
import { callApi } from '../store';

// The app's own custom hooks. A custom hook is just a function whose name starts with
// "use" and that calls other hooks (useState, useEffect, ...), so several screens can
// share the same logic.

// ---------- useApi: load data from one GET endpoint ----------
//
//   const { data, loading, error, refreshing, reload } =
//     useApi(PATHS.classReport, { course_id: courseId });
//
//   data       - the server's answer, or null until it arrives
//   loading    - true during the first load (the screen shows a skeleton)
//   error      - the error message, or null
//   refreshing - true during a pull-to-refresh
//   reload()   - load again (pull-to-refresh)
//
//   path  - a PATHS value, or null to load nothing yet (e.g. until an id is known)
//   query - the URL query values, e.g. { course_id: 5 }
export function useApi(path, query = {}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(Boolean(path));
  const [refreshing, setRefreshing] = useState(false);

  // A ref is a box that keeps a value between renders WITHOUT causing a re-render.
  // requestNumber counts the requests. When an answer arrives we only use it if it
  // belongs to the newest request, so a slow old answer never replaces a newer one.
  const requestNumber = useRef(0);
  // false once the screen has closed: then we must not set state any more
  const isMounted = useRef(true);
  // which path + query the data on screen belongs to
  const shownKey = useRef(null);

  // The query object is new on every render, so we compare it as text instead.
  const queryText = JSON.stringify(query);

  // load: fetch the data once.
  //   isRefresh - false for the first load (shows `loading`),
  //               true for reload() (shows `refreshing`)
  // useCallback keeps the SAME function between renders until path or query change;
  // the useEffect below runs again only when that happens.
  const load = useCallback(
    async isRefresh => {
      if (!path) {
        return;
      }
      requestNumber.current = requestNumber.current + 1;
      const thisRequest = requestNumber.current;

      // Another course / assessment: never keep showing the previous one's data.
      if (shownKey.current !== path + queryText) {
        shownKey.current = path + queryText;
        setData(null);
      }

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      let result = null;
      let failure = null;
      try {
        result = await callApi({ path: path, query: JSON.parse(queryText) });
      } catch (e) {
        failure = e;
      }

      // Use the answer only if the screen is still open and this is the newest request.
      const isNewest = thisRequest === requestNumber.current;
      if (!isMounted.current || !isNewest) {
        return;
      }
      if (failure) {
        setError(failure.message);
      } else {
        setData(result.data);
      }
      setLoading(false);
      setRefreshing(false);
    },
    [path, queryText],
  );

  // Load when the screen opens, and again whenever path or query change.
  useEffect(() => {
    isMounted.current = true;
    load(false);
    // cleanup: runs when the screen closes
    return () => {
      isMounted.current = false;
    };
  }, [load]);

  const reload = useCallback(() => load(true), [load]);

  return {
    data: data,
    loading: loading,
    error: error,
    refreshing: refreshing,
    reload: reload,
  };
}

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

// ---------- useConfirmLeave: ask before throwing away unsaved changes ----------
// While `hasChanges` is true, going back (button or gesture) first asks
// "Discard changes?". React Navigation's usePreventRemove stops the screen from closing
// and gives us the blocked action, which we run only if the user presses Discard.
export function useConfirmLeave(
  hasChanges,
  message = 'Your changes are not saved.',
) {
  const navigation = useNavigation();
  usePreventRemove(Boolean(hasChanges), event => {
    const blockedAction = event.data.action;
    Alert.alert('Discard changes?', message, [
      { text: 'Keep editing', style: 'cancel' },
      {
        text: 'Discard',
        style: 'destructive',
        onPress: () => navigation.dispatch(blockedAction),
      },
    ]);
  });
}

// ---------- useReloadOnFocus: fresh data when the user comes back to a screen ----------
// useFocusEffect runs every time the screen comes into view. The very first time is
// when the screen opens, which loads anyway, so that one is skipped.
//   reload - must be the same function between renders (made with useCallback),
//            otherwise this would run on every render
export function useReloadOnFocus(reload) {
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      reload();
    }, [reload]),
  );
}

// ---------- usePhotoPicker: pick one photo from the gallery ----------
//
//   const photo = usePhotoPicker(picked => savePhoto(picked));
//   <Button onPress={photo.pick} />  {photo.error ? <Text>{photo.error}</Text> : null}
//
// The picker can answer in three ways, and each one is handled:
//   the user cancelled -> nothing happens
//   an error           -> `error` says why
//   a photo            -> onPicked({ uri, fileName }) is called
export function usePhotoPicker(onPicked) {
  const [error, setError] = useState(null);

  async function pick() {
    setError(null);
    const result = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: 1,
      quality: 0.8,
    });
    if (result.didCancel) {
      return; // the user backed out
    }
    if (result.errorCode) {
      setError(result.errorMessage || 'The photo could not be opened.');
      return;
    }
    if (!result.assets || result.assets.length === 0) {
      return;
    }
    const asset = result.assets[0];
    if (!asset.uri) {
      return;
    }
    // WEB CHANGE: `file` (the browser's File) is passed on too, so the photo can be uploaded
    onPicked({ uri: asset.uri, fileName: asset.fileName || 'Photo', file: asset.file });
  }

  return { pick: pick, error: error };
}

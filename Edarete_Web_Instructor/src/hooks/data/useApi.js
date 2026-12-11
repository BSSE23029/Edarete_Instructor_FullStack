// Loads data from one GET endpoint.
// Used by: ComponentFormScreen, CourseObe, CourseScreen, CourseStaffScreen, ItemScreen,
// NewAssessmentScreen, StudentScreen, StudentWorkScreen, useCourses, useMarkSheet.
import { useState, useRef, useCallback, useEffect } from 'react';
import { callApi } from '../../store';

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

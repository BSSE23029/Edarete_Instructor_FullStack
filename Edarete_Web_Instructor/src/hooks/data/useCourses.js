// The courses: all of them (useHome), the list (useCourses), one (useCourse).
// Used by: ComponentFormScreen, CourseScreen, CourseStaffScreen, CoursesScreen, HomeScreen,
// ItemScreen, MarkTabScreen, NewAssessmentScreen, StudentScreen, StudentsScreen.
import { useApi } from './useApi';
import { PATHS } from '../../api/client';
import { useEffect, useMemo } from 'react';
import { rememberCourses, useTheme, courseColors, componentColours } from '../../theme';
import { homeModel } from '../../logic/course/home';

// Course data hooks. Everything comes from GET /teaching/home.
// Each hook returns at least { data, loading, error, refreshing, reload } (like useApi),
// so a screen can hand the result straight to <Screen load={...}>.

// ---------- useHome: all my courses, worked out by homeModel ----------
//
//   const { home, loading, error, refreshing, reload } = useHome();
//
//   courseIds - leave out for every course; pass one id to load only that course
//   home      - homeModel(data): the courses with their counts and totals, or null while loading
export function useHome(courseIds) {
  let query = {};
  if (courseIds !== undefined) {
    query = { course_ids: courseIds };
  }
  const api = useApi(PATHS.home, query);
  const isWholeList = courseIds === undefined;

  // Give every course its colour. Only the full list may do this: one course loaded
  // on its own would always get its default colour, even if another course has it.
  useEffect(() => {
    if (!isWholeList || !api.data || !api.data.courses) {
      return;
    }
    const goodCourses = api.data.courses.filter(course => !course.error);
    rememberCourses(goodCourses);
  }, [api.data, isWholeList]);

  // useMemo remembers the result and only runs homeModel again when api.data changes.
  // That matters: screens have effects that depend on `home` (and the courses inside it).
  // A brand new object on every render would re-run those effects on every render.
  const home = useMemo(() => {
    if (!api.data) {
      return null;
    }
    return homeModel(api.data);
  }, [api.data]);

  return {
    data: api.data,
    loading: api.loading,
    error: api.error,
    refreshing: api.refreshing,
    reload: api.reload,
    home: home,
  };
}

// ---------- useCourses: the list of my courses ----------
//
//   const { courses, loading, ... } = useCourses();
//
// courses is [] while loading. Used by the Courses tab, the Students tab and StudentScreen.
export function useCourses() {
  const result = useHome();
  let courses = [];
  if (result.home) {
    courses = result.home.courses;
  }
  return {
    data: result.data,
    loading: result.loading,
    error: result.error,
    refreshing: result.refreshing,
    reload: result.reload,
    home: result.home,
    courses: courses,
  };
}

// ---------- useCourse: one course, with its colours ----------
//
//   const { course, code, accent, shades, loading, ... } = useCourse(courseId);
//
//   courseId - the course's id (number or string)
//   loadAll  - true loads EVERY course I teach (the New assessment course picker);
//              false (default) loads only this course
//
// Returns the useHome fields plus:
//   course  - the course, or null       courses - every loaded course
//   code    - the course code, e.g. 'SE411T-B'
//   base, scale, accent, text, tint - the course colours (see theme courseColors)
//   shades  - a Map componentId -> colour
//   now     - the server's "now" (a time), used for countdowns
//   blocked - the server's message when it refused this course, or null
export function useCourse(courseId, loadAll = false) {
  const { dark } = useTheme();
  let courseIds = courseId; // only this course
  if (loadAll) {
    courseIds = undefined; // every course
  }
  const result = useHome(courseIds);

  let courses = [];
  if (result.home) {
    courses = result.home.courses;
  }

  // find this course (ids may be numbers or strings, so compare them as text)
  let course = null;
  for (const c of courses) {
    if (String(c.courseId) === String(courseId)) {
      course = c;
    }
  }

  // A course the server refused (e.g. no longer assigned) comes back as { courseId, error }.
  let blocked = null;
  if (result.data && result.data.courses) {
    for (const c of result.data.courses) {
      if (String(c.courseId) === String(courseId) && c.error) {
        blocked = c.error;
      }
    }
  }

  // The colours, also kept with useMemo so `shades` stays the same Map between renders.
  const colours = useMemo(() => {
    let storedColour;
    if (course) {
      storedColour = course.color;
    }
    return courseColors(courseId, dark, storedColour);
  }, [courseId, dark, course]);
  const shades = useMemo(
    () => componentColours(course, colours.base, dark),
    [course, colours.base, dark],
  );

  let now = Date.now();
  if (result.home && result.home.now) {
    now = result.home.now;
  }

  return {
    data: result.data,
    loading: result.loading,
    error: result.error,
    refreshing: result.refreshing,
    reload: result.reload,
    home: result.home,
    base: colours.base,
    scale: colours.scale,
    accent: colours.accent,
    text: colours.text,
    tint: colours.tint,
    shades: shades,
    course: course,
    courses: courses,
    code: course ? course.courseCode : '',
    now: now,
    blocked: blocked,
  };
}

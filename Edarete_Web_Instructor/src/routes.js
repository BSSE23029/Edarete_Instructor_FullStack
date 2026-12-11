// Every URL of the app, in one place. Screens build paths here and never write them by hand.
// The first segment is the tab; detail screens exist under every tab, so the tab that was
// open stays selected (see .work/mui-mapping.md for the route table).
export const TABS = ['home', 'courses', 'mark', 'students', 'me'];

// the tab of a pathname ('/courses/course/30' -> 'courses'; anything else -> 'home')
export function tabOf(pathname) {
  const first = pathname.split('/')[1];
  return TABS.includes(first) ? first : 'home';
}

// '?a=1&b=2' from an object, leaving out empty values
function query(params) {
  const q = new URLSearchParams(
    Object.entries(params || {}).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  ).toString();
  return q ? `?${q}` : '';
}

export const paths = {
  tab: tab => `/${tab}`,
  mark: params => `/mark${query(params)}`, // { status, courseId, kind }
  course: (tab, courseId) => `/${tab}/course/${courseId}`,
  item: (tab, courseId, subComponentId) => `/${tab}/course/${courseId}/item/${subComponentId}`,
  marks: (tab, courseId, subComponentId) => `/${tab}/course/${courseId}/item/${subComponentId}/marks`,
  studentWork: (tab, courseId, subComponentId, enrollmentId) =>
    `/${tab}/course/${courseId}/item/${subComponentId}/marks/${enrollmentId}`,
  student: (tab, regNo) => `/${tab}/student/${encodeURIComponent(regNo)}`, // + state { title, enrolments }
  // the forms: opened with state { background: location } so the page behind stays mounted
  newAssessment: (courseId, params) => `/course/${courseId}/new-assessment${query(params)}`, // { componentId, editId }
  componentForm: (courseId, componentId) => `/course/${courseId}/component${query({ componentId })}`,
  courseStaff: courseId => `/course/${courseId}/staff`,
  rolePicker: '/me/role',
};

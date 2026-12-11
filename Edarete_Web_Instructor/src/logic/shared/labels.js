// Names, role labels and icon names.
// Used by: CourseStaffScreen, CourseTabs, HomeScreen, MarkTabScreen, NewAssessmentScreen,
// ProfileScreen, RolePickerScreen, Timetable.

// ---------- names and icons ----------
// "Sana Malik" from a user row { first_name, last_name }; `fallback` when the name is empty
export function fullName(user, fallback = '') {
  const parts = [];
  if (user && user.first_name) parts.push(user.first_name);
  if (user && user.last_name) parts.push(user.last_name);
  const name = parts.join(' ');
  if (name) return name;
  return fallback;
}

// One icon name (components/Icon.js) per assessment kind (kindOf on the server).
// Changing a value changes that kind's icon on every list.
const KIND_ICON = {
  quiz: 'help-circle-outline',
  assignment: 'document-text-outline',
  lab: 'flask-outline',
  mid: 'newspaper-outline',
  final: 'newspaper-outline',
  project: 'briefcase-outline',
  viva: 'mic-outline',
};

// A kind's icon; anything else ('lecture', 'book', 'other', undefined) -> 'easel-outline'
export function kindIcon(kind) {
  return KIND_ICON[kind] || 'easel-outline';
}

// S4 and Profile: the instructor -> easel, a TA -> people, a lab engineer -> flask
const ROLE_ICON = {
  Instructor: 'easel-outline',
  TA: 'people-outline',
  'Lab Engineer': 'flask-outline',
};

const ROLE_LABEL = { TA: 'Teaching assistant', 'Lab Engineer': 'Lab engineer' };

// A role_name ('Instructor' | 'TA' | 'Lab Engineer') -> its icon name.
// An unknown name gets 'person-outline'.
export function roleIcon(name) {
  return ROLE_ICON[name] || 'person-outline';
}

// A role_name -> the words shown. An unknown name is shown as it is; none -> ''.
export function roleLabel(name) {
  return ROLE_LABEL[name] || name || '';
}

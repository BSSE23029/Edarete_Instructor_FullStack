// How figures are written: rounding, percentages, plurals.
// Used by: ComponentFormScreen, CourseCard, CourseGrades, CourseObe, CourseResults, CourseScreen,
// CourseTabs, CoursesScreen, ItemScreen, MarkTabScreen, MarksScreen, NewAssessmentQuestions,
// NewAssessmentSteps, RolePickerScreen, StudentScreen, StudentWorkScreen, StudentsScreen,
// Timetable, countdown, validate.

// ---------- numbers ----------
// A missing number is "—", never 0: on a grading screen a zero that means
// "we could not load it" reads as real data.
// DASH: what a missing number shows. Changing it changes every "—" (trim2, formatPercent, ...).
const DASH = '—';

// DISPLAY_DECIMALS: the default places of roundHalfUp / formatPercent / trim2. 1 would show
// "71.3%" wherever no `decimals` is passed.
const DISPLAY_DECIMALS = 2;

// A number, a numeric string ('1,250' allowed) or nothing -> the number, or null when there
// is none (null, undefined, '', 'abc')
function toNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  let n;
  if (typeof value === 'number') {
    n = value;
  } else {
    // every comma goes, so '1,250' is read as 1250
    n = Number(String(value).replaceAll(',', ''));
  }
  if (Number.isFinite(n)) return n;
  return null;
}

// Half-up rounding (1.005 -> 1.01, never banker's). Returns null when there is no number.
//   decimals  default DISPLAY_DECIMALS (2)
export function roundHalfUp(value, decimals = DISPLAY_DECIMALS) {
  const n = toNumber(value);
  if (n === null) return null;

  // Step 1: move the decimals we keep in front of the point. 2 decimals -> times 100.
  // The sign is put aside, so -1.005 rounds the same way as 1.005.
  const factor = 10 ** decimals;
  const scaledWithError = Math.abs(n) * factor; // 1.005 * 100 = 100.49999999999999 (float error)

  // Step 2: keep 15 significant digits, which drops the float error.
  // (100.49999999999999).toPrecision(15) = '100.500000000000' -> 100.5
  const scaled = Number(scaledWithError.toPrecision(15));

  // Step 3: round to a whole number (100.5 -> 101, a half goes up), put the sign back and
  // move the point back: 101 / 100 = 1.01
  const rounded = (Math.sign(n) * Math.round(scaled)) / factor;

  // Step 4: -0.001 would give -0, shown as "-0.00"; return a plain 0 instead
  if (rounded === 0) return 0;
  return rounded;
}

// A count out of a total, written the same way everywhere: "3/7" (rings, chips, row ends and
// lines like "23/26 closed").
export function ofTotal(n, m) {
  return `${n}/${m}`;
}

// A whole percent for a ring or a row ("72%"), or "None" when there is no figure yet.
export function percentOrNone(value) {
  if (value === null || value === undefined) return 'None';
  return formatPercent(value, { decimals: 0 });
}

// 71.255 -> "71.26%"; { decimals: 0 } -> "71%"; missing -> "—"
//   value              a 0-100 number (or numeric string)
//   options.decimals   default DISPLAY_DECIMALS (2)
export function formatPercent(value, options = {}) {
  const decimals =
    options.decimals === undefined ? DISPLAY_DECIMALS : options.decimals;
  const rounded = roundHalfUp(value, decimals);
  if (rounded === null) return DASH;
  return `${rounded.toFixed(decimals)}%`;
}

// At most 2 decimals, no trailing zeros: 10.00 -> "10", 12.5 -> "12.5", null -> "—"
export function trim2(value) {
  const rounded = roundHalfUp(value);
  if (rounded === null) return DASH;
  return String(rounded);
}

// "3 courses", "1 course", "0 courses"
//   count  a number or numeric string; missing -> 0
//   one    the singular: 'course', 'student', ...
//   many   default one + 's' (pass it for irregular words: 'items share')
export function plural(count, one, many = `${one}s`) {
  let number = toNumber(count);
  if (number === null) number = 0;
  const word = number === 1 ? one : many;
  return `${number} ${word}`;
}

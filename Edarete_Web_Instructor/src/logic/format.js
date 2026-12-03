// How figures, names and times are written. Pure - no React - so each rule can be
// unit-tested (__tests__/logic.test.js). Number rules are copied from Edarete web
// (Dashboard/format.js); time rules from Views/portalTime.js, on dayjs.
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);

// ---------- text checks (plain string code: the app uses no regular expressions) ----------

// isDigits: true when text has at least one character and every one is 0-9.
//   '0123' -> true; '', '12a', ' 1', '1.5', '-1' -> false
//   Callers: cloName (teaching), policyLabel (forms), fitsShape and the date checks below.
export function isDigits(text) {
  const characters = String(text).split('');
  return (
    characters.length > 0 && characters.every(ch => ch >= '0' && ch <= '9')
  );
}

// fitsShape: true when text is as long as shape and has a digit 0-9 wherever shape has '#',
// and the very same character everywhere else.
//   ('2026-10-19', '####-##-##') -> true; ('2026-1-19', '####-##-##') -> false
//   ('09:30', '##:##') -> true; ('9:30', '##:##') -> false
//   Callers: the date and time checks here and in schedule.js (validateLectures).
export function fitsShape(text, shape) {
  const value = String(text);
  if (value.length !== shape.length) return false;
  for (let i = 0; i < shape.length; i++) {
    const fits = shape[i] === '#' ? isDigits(value[i]) : value[i] === shape[i];
    if (!fits) return false;
  }
  return true;
}

// wordsOf: the words of a text, split at any run of white space (spaces, tabs, line breaks -
// whatever trim() removes); no empty words.
//   '  Ali  Raza\tKhan ' -> ['Ali', 'Raza', 'Khan'], '   ' -> [], '' -> []
//   Callers: Avatar's initials, and LoginScreen joins them to drop the spaces of a pasted code.
export function wordsOf(text) {
  const words = [];
  let word = '';
  for (const ch of String(text)) {
    if (ch.trim() === '') {
      if (word) words.push(word);
      word = '';
    } else {
      word = word + ch;
    }
  }
  if (word) words.push(word);
  return words;
}

// lowerAscii: A-Z made a-z, every other character kept, so each character stays at its place
// (toLowerCase can turn one character into two). 'Mid-Term 1' -> 'mid-term 1'
function lowerAscii(text) {
  const characters = String(text).split('');
  const lowered = characters.map(ch =>
    ch >= 'A' && ch <= 'Z' ? ch.toLowerCase() : ch,
  );
  return lowered.join('');
}

// indexIgnoringCase: where part (written in lower case) first appears in text, A-Z and a-z
// counted as the same letter; -1 when it does not.
//   ('Lab Quiz', 'quiz') -> 4, ('MIDTERM', 'mid') -> 0, ('Viva', 'lab') -> -1
//   Callers: includesIgnoringCase, and kindOf / nameForChip (forms.js) for the kind words.
export function indexIgnoringCase(text, part) {
  return lowerAscii(text).indexOf(part);
}

// includesIgnoringCase: true when text holds part (lower case), A-Z and a-z the same.
//   ('Course Instructor', 'instructor') -> true
//   Callers: CourseScreen's instructorOf.
export function includesIgnoringCase(text, part) {
  return indexIgnoringCase(text, part) !== -1;
}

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

// A countdown as m:ss, worked out at render time from the seconds left (never stored as text).
// A fraction rounds up, below 0 shows 0:00: 65 -> '1:05'
export function formatCountdown(seconds) {
  const total = Math.max(0, Math.ceil(Number(seconds) || 0));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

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

// Open a tab. A tab lives in the 'Tabs' route; each tab is its own stack whose first screen
// is `<Tab>Main` (App.js). React Navigation 7 needs every parent named.
//   params  the tab's main screen params, or undefined
export function goTab(navigation, tab, params) {
  navigation.navigate('Tabs', {
    screen: tab,
    params: { screen: `${tab}Main`, params: params },
  });
}

// Open a detail screen inside the tab the user came from. The forms (New assessment, New
// component) are modals above 'Tabs', so we pop back to 'Tabs' and let the current tab's
// stack show `screen`.
//   navigation  the calling screen's navigation
//   screen      the detail route to show: 'Item' (after creating or saving an assessment) or
//               'Course' (after saving or deleting a component)
//   params      that route's params
// With no 'Tabs' route in the navigation state it only goes back.
export function openInTab(navigation, screen, params) {
  const routes = navigation.getState().routes;
  let tabsState = null;
  for (const route of routes) {
    if (route.name === 'Tabs') {
      tabsState = route.state;
      break;
    }
  }
  let tab = null;
  if (tabsState && tabsState.routes) {
    const index = tabsState.index || 0; // no index yet = the first tab
    const current = tabsState.routes[index];
    if (current) tab = current.name;
  }
  if (!tab) {
    navigation.goBack();
    return;
  }
  navigation.popTo('Tabs', { screen: tab, params: { screen, params } });
}

// Open a course's screen by its id, in the current stack (the Courses tab), on Assessments.
export function openCourse(navigation, course) {
  navigation.navigate('Course', { courseId: course.courseId });
}

// ---------- Pakistan time (dayjs) ----------
// Every schedule time is a PAKISTAN wall-clock time. Pakistan is UTC+05:00 all year (no
// daylight saving since 2009), so a fixed offset is exact and needs no time-zone database.
// The API sends "2026-09-18T06:28:00.000Z" (an instant) or "2026-09-18 11:28:00" (the
// digits). Never `new Date(v)` on a schedule value: use portalMs.
// PK_MINUTES: Pakistan's offset from UTC (300 = +05:00). Every schedule time hangs on it.
const PK_MINUTES = 5 * 60;

// DATE_SHAPE: a day key's shape for fitsShape, '2026-09-18' ('#' = a digit; the month and
// day are not range-checked here).
const DATE_SHAPE = '####-##-##';

// isClockText: 'HH:mm', 'HH:mm:ss' or 'HH:mm:ss.fraction' (one or more fraction digits),
// digits only - the hours and minutes are not range-checked here.
//   '11:28', '11:28:00', '11:28:00.500' -> true; '11:28:', '11:28:00.', '1:28' -> false
function isClockText(text) {
  if (fitsShape(text, '##:##') || fitsShape(text, '##:##:##')) return true;
  return fitsShape(text.slice(0, 9), '##:##:##.') && isDigits(text.slice(9));
}

// isPakistanDigits: Pakistan digits with no zone - a date, with an optional time (after a T or
// one space), seconds and fraction.
//   '2026-09-18', '2026-09-18 11:28', '2026-09-18T11:28:00.000' -> true
//   '2026-09-18Z', '2026-09-18 11:28 +0500', '18-09-2026' -> false
function isPakistanDigits(text) {
  if (!fitsShape(text.slice(0, 10), DATE_SHAPE)) return false;
  if (text.length === 10) return true;
  return (text[10] === 'T' || text[10] === ' ') && isClockText(text.slice(11));
}

// ZONE_SHAPES: the zones written as an offset, for fitsShape: +05:00, +0500 (or with a -)
const ZONE_SHAPES = ['+##:##', '-##:##', '+####', '-####'];

// zoneAtEnd: the zone that ends a text - 'Z' / 'z', or an offset in a ZONE_SHAPES shape;
// '' when there is none. '...06:28:00.000Z' -> 'Z', '...11:28:00 +0500' -> '+0500'
function zoneAtEnd(text) {
  const last = text.slice(-1);
  if (last === 'Z' || last === 'z') return last;
  for (const shape of ZONE_SHAPES) {
    const end = text.slice(-shape.length);
    if (fitsShape(end, shape)) return end;
  }
  return '';
}

// instantParts: a date and time WITH a zone at the end, as its pieces; white space may come
// before the zone. null when the text is not one.
//   '2026-09-18 11:28:00 +0500' -> { date: '2026-09-18', time: '11:28:00', zone: '+0500' }
//   '2026-09-18T06:28:00.000Z' -> { date: '2026-09-18', time: '06:28:00.000', zone: 'Z' }
//   The date and time may be joined by T, t or one space.
function instantParts(text) {
  const date = text.slice(0, 10);
  const separator = text.slice(10, 11);
  const zone = zoneAtEnd(text);
  if (!fitsShape(date, DATE_SHAPE) || !zone) return null;
  if (separator !== 'T' && separator !== 't' && separator !== ' ') return null;
  // what lies between: the time, then any white space before the zone (dropped here)
  const time = text.slice(11, text.length - zone.length).trimEnd();
  if (!isClockText(time)) return null;
  return { date, time, zone };
}

// '7' -> '07' (two-digit hours for TIME_OPTIONS keys)
function pad(n) {
  return String(n).padStart(2, '0');
}

// An epoch time, shown on Pakistan clocks: epoch ms -> a dayjs at +05:00
function pk(ms) {
  return dayjs(ms).utcOffset(PK_MINUTES);
}

// "YYYY-MM-DD" + "HH:mm" digits as a dayjs, for date arithmetic only (no zone involved)
function digits(date, time = '00:00') {
  return dayjs.utc(`${date}T${time}`);
}

// Pakistan digits (isPakistanDigits) -> epoch ms (a dayjs). '2026-09-18 11:28:00.5' is 06:28 UTC.
function pakistanDigitsToTime(text) {
  // Step 1: the first space becomes a T: '2026-09-18 11:28:00.5' -> '2026-09-18T11:28:00.5'
  const isoText = text.replace(' ', 'T');
  // Step 2: any fraction of a second is dropped (the only dot is the fraction's)
  //   -> '2026-09-18T11:28:00'
  const withoutFraction = isoText.split('.')[0];
  // Step 3: read the digits as if they were UTC, then take Pakistan's 5 hours off
  return dayjs.utc(withoutFraction).subtract(PK_MINUTES, 'minute');
}

// An instant's pieces (instantParts) -> a dayjs. '2026-09-18 11:28:00 +0500' is 06:28 UTC.
// The date and time are joined by a T and any space before the zone is gone, also when the text
// already had a T ('2026-09-18T11:28:00 +0500'); '+0500' gets its colon -> '+05:00'.
//   -> dayjs('2026-09-18T11:28:00+05:00')
function instantToTime(parts) {
  let zone = parts.zone;
  if (zone.length === 5) zone = `${zone.slice(0, 3)}:${zone.slice(3)}`;
  return dayjs(`${parts.date}T${parts.time}${zone}`);
}

// Any schedule value (Date, epoch ms, ISO with zone, Pakistan digits) -> epoch ms, or null.
//   value  "2026-09-18 11:28:00" (Pakistan digits) | "...Z" / "+05:00" (an instant) | Date |
//          ms | null / '' / "0000-00-00..." (-> null)
export function portalMs(value) {
  if (value === null || value === undefined || value === '') return null;

  // a Date or epoch ms already is an instant
  if (value instanceof Date || typeof value === 'number') {
    const time = dayjs(value);
    if (time.isValid() && Number.isFinite(time.valueOf()))
      return time.valueOf();
    return null;
  }

  if (typeof value !== 'string') return null;
  const text = value.trim();
  // the server's "no date"
  if (text.startsWith('0000-00-00')) return null;

  let time = null;
  const instant = instantParts(text);
  if (isPakistanDigits(text)) {
    time = pakistanDigitsToTime(text);
  } else if (instant) {
    time = instantToTime(instant);
  }

  if (time && time.isValid()) return time.valueOf();
  return null;
}

// Any schedule value -> { date: "YYYY-MM-DD", time: "HH:mm" } in Pakistan, or null.
export function wallClockParts(value) {
  const ms = portalMs(value);
  if (ms === null) return null;
  const pakistanTime = pk(ms);
  return {
    date: pakistanTime.format('YYYY-MM-DD'),
    time: pakistanTime.format('HH:mm'),
  };
}

// A Pakistan date + "HH:mm" -> the wire shape "YYYY-MM-DD HH:mm:00"
export function wallClockToWire(date, time) {
  return `${date} ${time}:00`;
}

// The Pakistan day key "YYYY-MM-DD" of a value ('' when there is none)
export function dateKey(value) {
  const parts = wallClockParts(value);
  if (parts === null) return '';
  return parts.date || '';
}

// Today's "YYYY-MM-DD" in Pakistan
export function portalToday() {
  return dateKey(Date.now());
}

// "1:10 pm" on Pakistan clocks, lower case as the wireframe writes it; '' when it has none
export function formatPortalTime(value) {
  const ms = portalMs(value);
  if (ms === null) return '';
  return pk(ms).format('h:mm a');
}

// A schedule value as epoch ms, 0 when it has none (for sorting)
function portalMsOrZero(value) {
  const ms = portalMs(value);
  if (ms === null) return 0;
  return ms;
}

// A sort comparator on two schedule values, earliest first (missing = 0).
// Pass (b, a) for newest first.
export function byPortalTime(a, b) {
  return portalMsOrZero(a) - portalMsOrZero(b);
}

// ---------- dates as words (on Pakistan digits, never the phone's zone) ----------
// DAYS: weekday names, Sunday = 0 (Timetable week strip)
export const DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

// { date, time } + minutes -> { date, time } (crosses days, months and years)
//   minutes  a number (may be negative); whole days are days * 1440
export function addMinutes(date, time, minutes) {
  const later = digits(date, time).add(Number(minutes), 'minute');
  return { date: later.format('YYYY-MM-DD'), time: later.format('HH:mm') };
}

// wallClockStart: the date and the "HH:mm" at the start of a wall-clock value (a T or one space
// between them; whatever follows is ignored), or null.
//   '2026-10-19 09:30:00' -> { date: '2026-10-19', time: '09:30' }; '09:30' / null -> null
function wallClockStart(value) {
  const text = String(value || '');
  const date = text.slice(0, 10);
  const separator = text.slice(10, 11);
  const time = text.slice(11, 16);
  if (!fitsShape(date, DATE_SHAPE) || !fitsShape(time, '##:##')) return null;
  if (separator !== 'T' && separator !== ' ') return null;
  return { date, time };
}

// Minutes from one wall-clock value to another ("YYYY-MM-DD HH:mm[:ss]", or with T);
// anything else -> null. ('2026-10-19 09:00', '2026-10-19 10:30') -> 90
export function minutesBetween(from, to) {
  const start = wallClockStart(from);
  const end = wallClockStart(to);
  if (!start || !end) return null;
  return digits(end.date, end.time).diff(
    digits(start.date, start.time),
    'minute',
  );
}

// "2026-10-19" -> "Mon 19 Oct" / "19 Oct" / "Monday, 19 October"; '' or missing -> ''
export function dayLabel(date) {
  if (!date) return '';
  return digits(date).format('ddd D MMM');
}
export function dayDate(date) {
  if (!date) return '';
  return digits(date).format('D MMM');
}
export function longDay(date) {
  if (!date) return '';
  return digits(date).format('dddd, D MMMM');
}

// Any schedule value -> "16 Oct" ('' when it has none)
export function shortDate(value) {
  return dayDate(dateKey(value));
}

// "09:00" -> "9:00 am", "13:30" -> "1:30 pm"
export function timeLabel(time) {
  return digits('2000-01-01', time).format('h:mm a');
}

// DAY_CHOICES: how many days NewAssessmentSteps' date picker offers, today included.
const DAY_CHOICES = 30;

// Day choices: today (Pakistan) and the next DAY_CHOICES - 1 days
//   today  default portalToday(); "YYYY-MM-DD"
//   -> [{ key: "YYYY-MM-DD", label: 'Today, Mon 19 Oct' | 'Tomorrow, ...' | 'Wed 21 Oct' }]
export function dayOptions(today = portalToday()) {
  const options = [];
  for (let i = 0; i < DAY_CHOICES; i++) {
    const date = addMinutes(today, '00:00', i * 1440).date; // 1440 minutes = 1 day
    let label;
    if (i === 0) {
      label = `Today, ${dayLabel(date)}`;
    } else if (i === 1) {
      label = `Tomorrow, ${dayLabel(date)}`;
    } else {
      label = dayLabel(date);
    }
    options.push({ key: date, label: label });
  }
  return options;
}

// Half-hour steps through the day: '00:00', '00:30', '01:00', ... '23:30'
// 48 = 24 h x 2 half hours (hour = i / 2, ':30' when i is odd); a smaller count ends earlier.
function buildTimeOptions() {
  const options = [];
  for (let i = 0; i < 48; i++) {
    const hour = pad(Math.floor(i / 2));
    const minutes = i % 2 === 1 ? '30' : '00';
    const key = `${hour}:${minutes}`;
    options.push({ key: key, label: timeLabel(key) });
  }
  return options;
}
export const TIME_OPTIONS = buildTimeOptions();

// "Good morning" by the Pakistan clock (HomeScreen's band): before 12 morning, before 17
// afternoon, else evening.
export function greeting() {
  const hour = pk(Date.now()).hour();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

// Dates and times as words, on Pakistan digits (never the device's zone).
// Used by: HomeScreen, ItemScreen, MarksScreen, NewAssessmentScreen, NewAssessmentSteps,
// StudentWorkScreen, Timetable, body, calendar, countdown, defaults, draft, lectures.
import { digits, DATE_SHAPE, dateKey, portalToday, pad, pk } from './portalTime';
import { fitsShape } from './text';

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

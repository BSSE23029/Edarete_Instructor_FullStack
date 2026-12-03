// The staff timetable's rules, ported from Edarete web (Teaching/Schedule/scheduleModel.js
// scheduleEntry, Teaching/Lectures/lectureSeries.js). Every ITEM of GET /teaching/home (lecture,
// lab, quiz, assignment, exam) sits on the calendar at its own startTime / endTime; the weekly
// slots of GET /teaching/timetable only pre-fill "Add lectures". All dates are Pakistan
// "YYYY-MM-DD" keys and all times "HH:mm" (format.wallClockParts). Pure functions - no React -
// unit-tested in __tests__/timetable.test.js.
import { addMinutes, fitsShape, portalMs, wallClockParts } from './format';

// The "YYYY-MM-DD" day key n days after date (n may be negative).
export function addDays(date, n) {
  return addMinutes(date, '00:00', n * 1440).date;
}

// 1 = Monday ... 7 = Sunday (lectureSeries.weekdayOf).
export function weekdayOf(date) {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  // getUTCDay counts Sunday as 0, so Sunday becomes 7
  if (!day) return 7;
  return day;
}

// The Monday of the week date falls in (weeks run Monday to Sunday).
export function mondayOf(date) {
  return addDays(date, 1 - weekdayOf(date));
}

// daysFrom(start): a generator - calling it returns a paused iterator; each .next() runs it up to
// the next `yield` and hands back the following day key, so it gives days one at a time, never
// running ahead (it is endless: the caller takes only as many as it needs).
//   start  a day key 'YYYY-MM-DD' (weekOf passes the week's Monday)
export function* daysFrom(start) {
  for (let day = start; ; day = addDays(day, 1)) {
    yield day;
  }
}

// The seven day keys, Monday first, of the week date falls in (the week strip): the first seven
// days daysFrom gives from that Monday.
export function weekOf(date) {
  const days = daysFrom(mondayOf(date));
  return Array.from({ length: 7 }, () => days.next().value);
}

// The "Add lectures" day chips; key is lectureSeries' 1 = Monday ... 7 = Sunday.
export const WEEKDAYS = [
  { key: 1, label: 'Mon' },
  { key: 2, label: 'Tue' },
  { key: 3, label: 'Wed' },
  { key: 4, label: 'Thu' },
  { key: 5, label: 'Fri' },
  { key: 6, label: 'Sat' },
  { key: 7, label: 'Sun' },
];
// The lengths a lecture is offered in (minutes), as on the web.
export const DURATIONS = [45, 60, 75, 90, 120, 180];
// "Number of weeks" runs 1 to MAX_WEEKS (the web's limit).
const MAX_WEEKS = 30;

// A length in minutes as words: 90 -> "1 h 30 min", 45 -> "45 min", 120 -> "2 h".
export function minutesLabel(m) {
  const hours = Math.floor(m / 60);
  const minutes = m % 60;
  const parts = [];
  if (hours) parts.push(`${hours} h`);
  if (minutes) parts.push(`${minutes} min`);
  return parts.join(' ');
}

// One home item -> where it sits on the calendar, or null when it has neither time:
//   timed  starts and ends on one day (an end at 00:00 the next day still counts) ->
//          label "09:00–10:30"
//   multi  runs across midnight (an assignment open for a week) -> drawn ONCE, as its deadline on
//          its last day: "Due 23:59"
//   point  only one of the two times, or an end not after the start -> "Due 23:59" (the end) or
//          "Opens 09:00" (only a start)
//   -> { a, shape, date (the day it is drawn on), time (sorts the day), label }
export function scheduleEntry(a) {
  let startTime;
  let endTime;
  if (a) {
    startTime = a.startTime;
    endTime = a.endTime;
  }
  const s = wallClockParts(startTime);
  const e = wallClockParts(endTime);
  if (!s && !e) return null;

  if (s && e && portalMs(endTime) > portalMs(startTime)) {
    // an end at exactly midnight the next day still belongs to the start's day
    const endsAtMidnight = e.time === '00:00' && e.date === addDays(s.date, 1);
    if (s.date === e.date || endsAtMidnight) {
      return {
        a,
        shape: 'timed',
        date: s.date,
        time: s.time,
        label: `${s.time}–${e.time}`,
      };
    }
    // a deadline at midnight is drawn on the day before
    let lastDay = e.date;
    if (e.time === '00:00') lastDay = addDays(e.date, -1);
    return {
      a,
      shape: 'multi',
      date: lastDay,
      time: e.time,
      label: `Due ${e.time}`,
    };
  }

  // Only one time is usable: prefer the end (a deadline), else the start.
  if (e) {
    return {
      a,
      shape: 'point',
      date: e.date,
      time: e.time,
      label: `Due ${e.time}`,
    };
  }
  return {
    a,
    shape: 'point',
    date: s.date,
    time: s.time,
    label: `Opens ${s.time}`,
  };
}

// Sorts calendar entries by day, then time, then the item's name.
function compareEntries(x, y) {
  const byDate = x.date.localeCompare(y.date);
  if (byDate) return byDate;
  const byTime = x.time.localeCompare(y.time);
  if (byTime) return byTime;
  return String(x.a.name).localeCompare(String(y.a.name));
}

// Every home item that has a time, as calendar entries in day and time order.
// Items with neither time are left out.
export function scheduleEntries(items) {
  const entries = [];
  for (const item of items || []) {
    const entry = scheduleEntry(item);
    if (entry) entries.push(entry);
  }
  entries.sort(compareEntries);
  return entries;
}

// ---------- Add lectures (lectureSeries.js) ----------
// A lecture pattern, the "Add lectures" form's values:
//   { courseId, days: [1, 3] (1 = Mon), startTime: '09:00', minutes: 90, weeks: '14' (text),
//     firstDate: '2026-10-19', visible: true }

// isTimeOfDay: "HH:mm" on a 24-hour clock, 00:00 to 23:59, two digits each.
//   '09:00', '23:59' -> true; '9:00', '24:00', '12:60', '' -> false
//   Callers: validateLectures (the start time), patternFromTimetable (each slot's times).
function isTimeOfDay(text) {
  const value = String(text);
  if (!fitsShape(value, '##:##')) return false;
  return Number(value.slice(0, 2)) <= 23 && Number(value.slice(3)) <= 59;
}

// What is wrong with a pattern, as { field: message } (empty = fine).
export function validateLectures(p) {
  const e = {};
  const weeks = Number(p.weeks);
  if (!p.courseId) e.courseId = 'Pick a course.';
  if (!p.days || !p.days.length) e.days = 'Pick at least one day of the week.';
  if (!isTimeOfDay(String(p.startTime || ''))) {
    e.startTime = 'Pick when the lecture starts.';
  }
  if (!(p.minutes >= 5 && p.minutes <= 720)) {
    e.minutes = 'A lecture lasts from 5 minutes to 12 hours.';
  }
  if (!Number.isInteger(weeks) || weeks < 1 || weeks > MAX_WEEKS) {
    e.weeks = `Repeat for 1 to ${MAX_WEEKS} weeks.`;
  }
  // the shape only, '2026-10-19' (as before: the month and day are not range-checked)
  if (!fitsShape(String(p.firstDate || ''), '####-##-##')) {
    e.firstDate = 'Pick the date of the first lecture.';
  }
  return e;
}

// The lectures a pattern makes, in date order: [{ start, end }] as "YYYY-MM-DD HH:mm" (the body
// of POST /teaching/lectures); [] when the pattern is not valid. Week 1 is the Monday-to-Sunday
// week that holds firstDate, and only its days on or after firstDate count.
export function sessionsOf(p) {
  if (Object.keys(validateLectures(p)).length) return [];
  const monday = mondayOf(p.firstDate);
  const totalDays = Number(p.weeks) * 7;
  const sessions = [];
  for (let i = 0; i < totalDays; i++) {
    const date = addDays(monday, i);
    if (date < p.firstDate) continue;
    if (!p.days.includes(weekdayOf(date))) continue;
    const end = addMinutes(date, p.startTime, p.minutes);
    sessions.push({
      start: `${date} ${p.startTime}`,
      end: `${end.date} ${end.time}`,
    });
  }
  return sessions;
}

// A timetable slot's day name -> 1 = Monday ... 7 = Sunday.
const DAY_NUMBER = {
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
  Sunday: 7,
};

// "HH:mm" -> minutes since midnight.
function minutesOfDay(time) {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
}

// A slot's time cut to "HH:mm" ('09:00:00' -> '09:00'; missing -> '').
function slotTime(time) {
  return String(time || '').slice(0, 5);
}

// Most days first; on a tie, the earlier start.
function compareGroups(x, y) {
  const byDays = y.days.length - x.days.length;
  if (byDays) return byDays;
  return x.start.localeCompare(y.start);
}

// The pattern a course's weekly slots describe: the start and end shared by the most slots, and
// the weekdays that have them (lectureSeries.patternFromTimetable).
//   slots  GET /teaching/timetable's slots [{ day: 'Monday', start: '09:00', end: '10:30' }]
//   -> { days: [1, 3], startTime: '09:00', minutes: 90 } | null when there is none
export function patternFromTimetable(slots) {
  // Group the usable slots by their start and end, in the order first seen.
  const groups = []; // [{ start, end, days }]
  for (const slot of slots || []) {
    if (!slot) continue;
    const start = slotTime(slot.start);
    const end = slotTime(slot.end);
    if (!DAY_NUMBER[slot.day] || !isTimeOfDay(start) || !isTimeOfDay(end)) {
      continue;
    }
    let group = groups.find(g => g.start === start && g.end === end);
    if (!group) {
      group = { start: start, end: end, days: [] };
      groups.push(group);
    }
    group.days.push(DAY_NUMBER[slot.day]);
  }
  if (!groups.length) return null;

  groups.sort(compareGroups);
  const best = groups[0];

  // Each weekday once, Monday first.
  const days = [];
  for (const day of best.days) {
    if (!days.includes(day)) days.push(day);
  }
  days.sort((x, y) => x - y);

  // A lecture that ends past midnight wraps round (+1440); an end equal to the start
  // means a full 24 hours rather than 0.
  const minutes =
    (minutesOfDay(best.end) - minutesOfDay(best.start) + 1440) % 1440 || 1440;
  return { days: days, startTime: best.start, minutes: minutes };
}

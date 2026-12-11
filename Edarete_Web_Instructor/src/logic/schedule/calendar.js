// The timetable calendar: days, weeks and the entries shown on them. Dates are "YYYY-MM-DD", times
// "HH:mm".
// Used by: Timetable, lectures.
import { addMinutes } from '../shared/dates';
import { wallClockParts, portalMs } from '../shared/portalTime';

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
export const MAX_WEEKS = 30;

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

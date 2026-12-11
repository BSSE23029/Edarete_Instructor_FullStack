// "Add lectures": the checks, the series of sessions, and the pre-fill from the weekly timetable.
// Used by: Timetable.
import { fitsShape } from '../shared/text';
import { MAX_WEEKS, mondayOf, addDays, weekdayOf } from './calendar';
import { addMinutes } from '../shared/dates';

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

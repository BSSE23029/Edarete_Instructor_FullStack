// Pakistan time (UTC+05:00, no daylight saving): reading the server's times and writing them back.
// Used by: HomeScreen, LoginScreen, MarkTabScreen, MarksScreen, NewAssessmentScreen,
// StudentWorkScreen, Timetable, body, calendar, countdown, dates, draft, status.
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { fitsShape, isDigits } from './text';

dayjs.extend(utc);

// A countdown as m:ss, worked out at render time from the seconds left (never stored as text).
// A fraction rounds up, below 0 shows 0:00: 65 -> '1:05'
export function formatCountdown(seconds) {
  const total = Math.max(0, Math.ceil(Number(seconds) || 0));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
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
export const DATE_SHAPE = '####-##-##';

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
export function pad(n) {
  return String(n).padStart(2, '0');
}

// An epoch time, shown on Pakistan clocks: epoch ms -> a dayjs at +05:00
export function pk(ms) {
  return dayjs(ms).utcOffset(PK_MINUTES);
}

// "YYYY-MM-DD" + "HH:mm" digits as a dayjs, for date arithmetic only (no zone involved)
export function digits(date, time = '00:00') {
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

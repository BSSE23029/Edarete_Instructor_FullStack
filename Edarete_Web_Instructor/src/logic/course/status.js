// The status of one assessment and the work group it belongs to.
// Used by: CourseTabs, MarkTabScreen, StatusChip, clo, countdown, home.
import { portalMs } from '../shared/portalTime';

// ---------- small helpers ----------

// any value -> a number, 0 when it is not one (null, '', 'abc')
export function numberOrZero(value) {
  const number = Number(value);
  if (Number.isFinite(number)) return number;
  return 0;
}

// a schedule value (see format.portalMs) -> epoch ms, or the fallback when there is no time.
// By default a missing time counts as "forever", so it sorts last.
export function timeMs(value, fallback = Infinity) {
  const time = portalMs(value);
  if (time === null || time === undefined) return fallback;
  return time;
}

// sort comparator: earliest end time first (no end time = last)
export function byEndTime(x, y) {
  return timeMs(x.endTime) - timeMs(y.endTime);
}

// ---------- status of one assessment ----------

// upcoming | open | late_open | closed - an assessment's window, by the clock
//   a    { startTime, endTime, allowLate, lateUntil } (a missing start or end = no limit there)
//   now  the server's clock if known; none = Date.now()
export function staffStatus(a, now) {
  const assessment = a || {};
  const time = timeMs(now, Date.now());
  const start = portalMs(assessment.startTime);
  const end = portalMs(assessment.endTime);
  let lateUntil = null;
  if (assessment.allowLate) lateUntil = portalMs(assessment.lateUntil);

  if (start && time < start) return 'upcoming';
  if (end && time > end) {
    // past the end: still open if a late window is running
    if (lateUntil && time <= lateUntil) return 'late_open';
    return 'closed';
  }
  return 'open';
}

// Where an item sits for the instructor: live | mark | graded | upcoming | none | closed.
// "mark" = students handed in but fewer are marked (itemsListModel.bucketOf).
//   a  an assessment with its status already set: { status, graded (false = a lecture),
//      submitted, marked }
export function bucketOf(a) {
  if (a.status === 'upcoming') return 'upcoming';
  if (a.status === 'open' || a.status === 'late_open') return 'live';
  if (a.graded === false) return 'closed';
  const submitted = numberOrZero(a.submitted);
  const marked = numberOrZero(a.marked);
  if (!submitted && !marked) return 'none';
  if (marked < submitted) return 'mark';
  return 'graded';
}

// Marked against handed in. A paper item (a quiz marked in class) has marks but no
// hand-ins: its marks count as handed in, so it reads "35/35", never "35/0".
//   a  an assessment { marked, submitted } (missing counts as 0) -> { marked, of }
export function markedOf(a) {
  const marked = numberOrZero(a.marked);
  const submitted = numberOrZero(a.submitted);
  return { marked: marked, of: Math.max(submitted, marked) };
}

// Status chip vocabulary: label + Chip tone ('acc' | 'good' | 'warn' | 'neutral').
// Keys are staffStatus values + bucketOf's mark / graded; editing a label renames that chip
// everywhere.
export const STATUS = {
  upcoming: { label: 'Upcoming', tone: 'acc' },
  open: { label: 'Open', tone: 'good' },
  late_open: { label: 'Late window', tone: 'warn' },
  closed: { label: 'Closed', tone: 'neutral' },
  mark: { label: 'To grade', tone: 'warn' },
  graded: { label: 'Marked', tone: 'good' },
};

// ---------- the work groups (the Mark tab's switch and Home's rings) ----------
// Every graded item sits in exactly ONE group, so the counts always add up to all of them.
//   to_grade  closed, and fewer marked than handed in (bucket 'mark')
//   open      taking submissions now, late window included (bucket 'live')
//   upcoming  not open yet
//   marked    closed and every hand-in marked (bucket 'graded')
//   none      "Missed": closed and nothing was handed in (bucket 'none')
export const WORK = [
  { key: 'to_grade', label: 'To grade' },
  { key: 'open', label: 'Open' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'marked', label: 'Marked' },
  { key: 'none', label: 'Missed' },
];

// workOf(a): the WORK key of a courseModel item (its bucket already set)
export function workOf(a) {
  if (a.bucket === 'mark') return 'to_grade';
  if (a.bucket === 'live') return 'open';
  if (a.bucket === 'upcoming') return 'upcoming';
  if (a.bucket === 'graded') return 'marked';
  return 'none';
}

// Time left, as words.
// Used by: CourseTabs, MarkTabScreen.
import { portalMs } from '../shared/portalTime';
import { timeMs } from './status';
import { plural } from '../shared/numbers';
import { shortDate } from '../shared/dates';

// ---------- time left ----------
// "19 h", "3 days", "45 min" until a moment; null once it has passed.
//   value  the moment (startTime / endTime / lateUntil, any value portalMs reads)
//   now    the clock to count from; none = Date.now()
//   -> under 60 min 'N min'; under 48 h 'N h'; else 'N days' (or '1 day')
export function timeUntil(value, now) {
  const due = portalMs(value);
  const from = timeMs(now, Date.now());
  if (due === null || due < from) return null;
  const minutes = Math.max(1, Math.round((due - from) / 60000));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours} h`;
  return plural(Math.round(hours / 24), 'day');
}

// "Closes in 2 days", "Opens in 19 h", "Late window closes in 3 h" - the web's wording.
//   a    { status, startTime, endTime, lateUntil }, status from staffStatus; any unknown
//        status reads like 'open' (counts down to endTime while it is ahead)
//   now  the clock to count from
//   -> the sentence, or null once the moment has passed / when closed
export function countdown(a, now) {
  if (a.status === 'upcoming') {
    const left = timeUntil(a.startTime || a.endTime, now);
    if (!left) return null;
    if (a.startTime) return `Opens in ${left}`;
    return `Due in ${left}`;
  }
  if (a.status === 'closed') return null;

  if (a.status === 'late_open') {
    const left = timeUntil(a.lateUntil || a.endTime, now);
    if (!left) return null;
    return `Late window closes in ${left}`;
  }

  const left = timeUntil(a.endTime, now);
  if (!left) return null;
  return `Closes in ${left}`;
}

// "closed 16 Oct" / "closes 16 Oct" / "opens 16 Oct" for a /teaching/home item
//   a    { status, startTime, endTime }; no endTime -> 'no due date'
//   now  the clock to compare with
export function whenLabel(a, now) {
  if (a.status === 'upcoming' && a.startTime) {
    return `opens ${shortDate(a.startTime)}`;
  }
  if (!a.endTime) return 'no due date';
  const hasPassed = timeMs(a.endTime, 0) < timeMs(now, Date.now());
  const word = hasPassed ? 'closed' : 'closes';
  return `${word} ${shortDate(a.endTime)}`;
}

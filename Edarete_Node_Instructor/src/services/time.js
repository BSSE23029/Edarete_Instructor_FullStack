// Times. The app sends wall-clock times in Pakistan ("2026-12-09 14:00:00", UTC+5, no daylight
// saving); the database stores real moments (Date); replies send ISO strings.
const PKT_OFFSET_MS = 5 * 60 * 60 * 1000;

// '2026-12-09 14:00:00' (Pakistan) -> Date; '' / null -> null; an ISO string is read as it is
function fromWire(text) {
  if (text === null || text === undefined || text === '') return null;
  const s = String(text).trim();
  const m = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})(?::(\d{2}))?$/.exec(s);
  const date = m ? new Date(`${m[1]}T${m[2]}:${m[3] || '00'}+05:00`) : new Date(s);
  return Number.isNaN(date.getTime()) ? null : date;
}

// Date -> '2026-12-09 14:00:00' on Pakistan clocks ('' for none)
function toWire(date) {
  if (!date) return '';
  return new Date(new Date(date).getTime() + PKT_OFFSET_MS).toISOString().slice(0, 19).replace('T', ' ');
}

const iso = date => (date ? new Date(date).toISOString() : null);

// 'open' | 'closed' | 'upcoming' for an item at `now`
function statusOf(item, now) {
  if (item.endTime && new Date(item.endTime) < now) return 'closed';
  if (new Date(item.startTime) > now) return 'upcoming';
  return 'open';
}

module.exports = { fromWire, toWire, iso, statusOf, PKT_OFFSET_MS };

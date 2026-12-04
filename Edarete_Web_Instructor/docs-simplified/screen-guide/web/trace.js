// Records the calls of the app's functions (src/logic, store, api, theme, native/style) for the guide's
// Logic mode. bundle.mjs wraps every exported function so it goes through __guideTrace; this module is
// imported first, before any of them load.
//   window.__GUIDE_CALLS__   Map 'file|name' -> { file, name, count, recent: [{ args, result, error, ms, at }] }
//   window.__GUIDE_QUIET__   run something without recording it (the guide's own calls)
// the guide's clock: Wed 14 Oct 2026, 3 pm in Pakistan (sample-data.js NOW), ticking from there, so
// "today", "due this week" and "closes in 2 days" line up with the sample dates on any day
const RealDate = Date;
const offset = RealDate.UTC(2026, 9, 14, 10, 0, 0) - RealDate.now();
class GuideDate extends RealDate {
  constructor(...a) { if (a.length) super(...a); else super(RealDate.now() + offset); }
  static now() { return RealDate.now() + offset; }
}
globalThis.Date = GuideDate;

const calls = new Map();
let quiet = 0;
// calls worth showing in the Data log: the data-shaping functions, not the per-render helpers
// (formatPercent, courseColors, selectCan run hundreds of times a screen)
const LOGGED = /src\/logic\/(teaching|stats|assessment|forms|schedule)\.js$|src\/store\/index\.js$/;

function record(file, name, args, out) {
  const key = `${file}|${name}`;
  let c = calls.get(key);
  if (!c) { c = { file, name, count: 0, recent: [] }; calls.set(key, c); }
  c.count++;
  if (quiet) return;
  c.recent.unshift(out);
  if (c.recent.length > 8) c.recent.pop();
  if (LOGGED.test(file) && !/^select/.test(name)) {
    const log = (window.__GUIDE_LOG__ = window.__GUIDE_LOG__ || []);
    log.push({ t: Date.now(), kind: 'fn', file, name, rec: out });
    if (log.length > 600) log.splice(0, log.length - 600);
    window.dispatchEvent(new Event('guide-log'));
  }
}

globalThis.__guideTrace = (file, name, self, args, fn) => {
  const t0 = performance.now();
  const out = { args, at: Date.now() };
  try {
    const result = fn.apply(self, args);
    out.ms = performance.now() - t0;
    if (result && typeof result.then === 'function') {
      out.pending = true;
      result.then(v => { out.result = v; out.pending = false; }, e => { out.error = e && e.message; out.pending = false; });
    } else out.result = result;
    record(file, name, args, out);
    return result;
  } catch (e) {
    out.ms = performance.now() - t0;
    out.error = e && e.message;
    record(file, name, args, out);
    throw e;
  }
};
globalThis.__guideWrap = (file, name, fn) =>
  function traced(...args) { return globalThis.__guideTrace(file, name, this, args, fn); };

window.__GUIDE_CALLS__ = calls;
window.__GUIDE_QUIET__ = fn => { quiet++; try { return fn(); } finally { quiet--; } };

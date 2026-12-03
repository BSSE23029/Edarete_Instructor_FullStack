// The new-assessment wizard's rules (G2-G4), with no React in sight: the steps,
// the checks on Basics, the weightage sentence, and the exact body that
// POST /AddSubcomponentBundle (and an edit's PUT /SubcomponentBundleEdit) expects (keys as the
// web sends them). The CLOs travel on the questions: the server refuses assessment-level ones.
// Tested in __tests__/newAssessment.test.js. Question rules live in forms.js.
import { fixedWeightage, weightageSplit } from './stats';
import {
  addMinutes,
  minutesBetween,
  plural,
  trim2,
  wallClockParts,
  wallClockToWire,
} from './format';
import { buildQuestions, parseSavedQuestions } from './forms';

// Checking and GitHub are set up on the web, so the phone skips them (drawn dashed).
// The five bars of the wizard's stepper. The wizard visits only three of them (Basics,
// Questions, Settings); NewAssessmentScreen's barIndexOf(step) maps each step to its bar.
// skip: true = the bar is shown but never visited.
export const STEPS = [
  { key: 'basics', label: 'Basics' },
  { key: 'questions', label: 'Questions' },
  { key: 'checking', label: 'Checking', skip: true },
  { key: 'github', label: 'GitHub', skip: true },
  { key: 'settings', label: 'Settings' },
];

// The subtitle "Step 1 of 5: Basics" for each step key.
export const STEP_TITLES = {
  basics: 'Basics',
  questions: 'Questions',
  settings: 'Settings and review',
};

// The "Stays open for" chips. Add a row to offer a length; `minutes` sets the close time.
// emptyBasics starts on '7d' and nearestDuration starts from DURATIONS[4]: keep both.
export const DURATIONS = [
  { key: '1h', label: '1 h', minutes: 60 },
  { key: '2h', label: '2 h', minutes: 120 },
  { key: '1d', label: '1 day', minutes: 1440 },
  { key: '3d', label: '3 days', minutes: 3 * 1440 },
  { key: '7d', label: '7 days', minutes: 7 * 1440 },
  { key: '14d', label: '14 days', minutes: 14 * 1440 },
];

// A duration key -> its length in minutes. A DURATIONS key ('1h' ... '14d') gives its
// listed minutes; an edited item's own length ('90') gives 90; anything else gives 0.
export function minutesOf(key) {
  const listed = DURATIONS.find(d => d.key === key);
  if (listed && listed.minutes) return listed.minutes;
  return Number(key) || 0;
}

// The closest listed length (a DURATIONS key) for a copied item's open length in minutes.
// We start from '7d' and only switch to a row that is strictly closer, so a tie keeps the
// earlier match.
function nearestDuration(minutes) {
  let best = DURATIONS[4];
  for (const duration of DURATIONS) {
    const distance = Math.abs(duration.minutes - minutes);
    const bestDistance = Math.abs(best.minutes - minutes);
    if (distance < bestDistance) best = duration;
  }
  return best.key;
}

// The Basics step's starting values (strings, as the inputs hold them). courseId,
// componentId and date may be passed in; time '09:00' and duration '7d' are the starting
// choices.
export function emptyBasics(options = {}) {
  const courseId = options.courseId;
  const componentId = options.componentId;
  // only a missing date falls back to '' (as a default parameter would)
  const date = options.date === undefined ? '' : options.date;
  return {
    courseId: courseId ? String(courseId) : '',
    componentId: componentId ? String(componentId) : '',
    name: '',
    totalMarks: '',
    weightage: '', // '' = share the rest of the component
    date: date,
    time: '09:00',
    duration: '7d',
    startFrom: 'blank',
  };
}

// The Settings step's starting values, as the web's: late work off (2 days at 10% a day
// when switched on), visible to students, no notification; a quiz allows no skipping
// (3 skips when Limited) and gives each question its own clock. lateDays must be one of
// NewAssessmentSteps' LATE_DAYS.
export function emptySettings() {
  return {
    allowLate: false,
    lateDays: '2',
    latePercent: '10',
    visible: true, //      subcomponent_isPublic
    notify: false, //      advanced_sendNotifications
    skipMode: 'off', //    advanced_quizSkipMode: 'off' | 'unlimited' | 'limited'
    skipLimit: '3', //     advanced_quizSkipLimit (1-100), used when 'limited'
    sharedTime: false, //  advanced_quizCumulativeTime: one clock for the whole quiz
    extra: {}, //          a copied or edited item's own advanced_* keys
  };
}

/**
 * When it closes: start + "stays open for", as wall-clock { date, time }.
 * Takes the whole basics object; returns null while the date, time or duration is missing.
 */
export function closesAt(basics) {
  const date = basics.date;
  const time = basics.time;
  const minutes = minutesOf(basics.duration);
  if (!date || !time || !minutes) return null;
  return addMinutes(date, time, minutes);
}

// An existing item's weightage as a fixed number, or null when it shares the rest.
function fixedWeightageOf(item) {
  if (item === null || item === undefined) return fixedWeightage(undefined);
  return fixedWeightage(item.weightage);
}

// "2 items fixed at 10% each" or "2 items fixed at 25% in all".
function fixedItemsText(fixedItems, fixedTotal) {
  const allSame = fixedItems.every(w => w === fixedItems[0]);
  let amount;
  if (allSame) {
    amount = `${trim2(fixedItems[0])}% each`;
  } else {
    amount = `${trim2(fixedTotal)}% in all`;
  }
  return `${plural(fixedItems.length, 'item')} fixed at ${amount}`;
}

/**
 * How this item's weightage works out inside its component.
 *   component      the picked component { name, weightage }, or null before a pick
 *   others         the component's existing items [{ weightage }]; a weightage of
 *                  null / '' / -1 shares the rest
 *   weightageText  basics.weightage as typed: '' = share the rest, else 0-100
 *   -> { share, left, error, text }  (share = the % this item will carry)
 */
export function weightageInfo(component, others = [], weightageText = '') {
  if (!component) return { share: null, left: null, error: null, text: '' };
  const name = component.name || 'This component';
  const before = weightageSplit(component.weightage, others);
  if (before.component === null) {
    return {
      share: 0,
      left: 0,
      error: null,
      text: `${name} carries no weightage, so this one counts 0%.`,
    };
  }

  // Describe the items already in the component.
  const fixedItems = others
    .map(o => fixedWeightageOf(o))
    .filter(w => w !== null);
  const parts = [];
  if (fixedItems.length) {
    parts.push(fixedItemsText(fixedItems, before.fixed));
  }
  if (before.autoCount) {
    parts.push(
      `${plural(before.autoCount, 'item shares', 'items share')} the rest`,
    );
  }
  const desc = parts.length ? parts.join(' and ') : 'no items yet';
  const head = `${name} is ${trim2(before.component)}% of the course: ${desc}`;

  let own = '';
  if (weightageText !== null && weightageText !== undefined) {
    own = String(weightageText).trim();
  }

  // Left blank: this item joins the others that share the rest.
  if (own === '') {
    const withThisOne = others.slice(); // a copy, so the caller's list is untouched
    withThisOne.push({ weightage: null });
    const share = weightageSplit(component.weightage, withThisOne).each;
    const fix = share === 0 ? ' Set a weightage or change one.' : '';
    return {
      share,
      left: before.left,
      error: null,
      text: `${head}, so this one shares ${trim2(share)}%.${fix}`,
    };
  }

  const w = Number(own);
  if (!Number.isFinite(w) || w < 0 || w > 100) {
    return {
      share: null,
      left: before.left,
      error:
        "Weightage must be a number from 0 to 100, or left blank to share the component's " +
        'weightage.',
      text: '',
    };
  }
  // 1e-9 forgives tiny rounding errors in the sum
  if (w > before.left + 1e-9) {
    return {
      share: w,
      left: before.left,
      error: `Only ${trim2(
        before.left,
      )}% is left in ${name}: ${desc}. Lower this or leave it blank.`,
      text: '',
    };
  }
  return {
    share: w,
    left: before.left,
    error: null,
    text: `${head}. This one is fixed at ${trim2(w)}%, leaving ${trim2(
      before.left - w,
    )}% to share.`,
  };
}

/**
 * Step 1's checks.
 *   v    the basics values (emptyBasics' shape)
 *   ctx  { component (or null), others (the component's assessments) }
 *   -> { field: message }; empty when Basics is fine
 */
export function validateBasics(v, ctx = {}) {
  const e = {};
  if (!v.courseId) e.courseId = 'Pick a course.';
  if (!v.componentId) e.componentId = 'Please select a component.';
  if (!String(v.name || '').trim()) e.name = 'Subcomponent name is required.';
  const marks = Number(v.totalMarks);
  const marksTyped = String(v.totalMarks).trim() !== '';
  if (!(marksTyped && Number.isFinite(marks) && marks > 0)) {
    e.totalMarks = 'Total marks must be more than 0.';
  }
  const w = weightageInfo(ctx.component, ctx.others || [], v.weightage);
  if (w.error) e.weightage = w.error;
  if (!v.date || !v.time) e.start = 'Pick when it opens.';
  if (!minutesOf(v.duration)) e.duration = 'Pick how long it stays open.';
  return e;
}

// Every advanced_* default the web sends, so a phone-made item matches a web-made one.
// Changing a value changes what every new phone-made assessment is created with (a copied
// or edited item keeps every advanced_* value it had, from settings.extra).
const ADVANCED_DEFAULTS = {
  advanced_labSetup: { language: 'cpp', runMode: 'local' },
  advanced_useServerCompiler: false,
  advanced_useFlutterEditor: false,
  advanced_useReactNativeEditor: false,
  advanced_useFlutterServer: false,
  advanced_useReactNativeServer: false,
  advanced_allowLateSubmission: false,
  advanced_lateSubmissionUntil: '',
  advanced_latePenalty: { tiers: [] },
  advanced_sendNotifications: false,
  advanced_attendanceNotRequired: true,
  advanced_bypassStartQuiz: false,
  advanced_bypassLateJoin: false,
  advanced_bypassCompleteQuiz: false,
  advanced_bypassBlockQuiz: false,
  advanced_mouseLeave: true,
  advanced_tabSwitch: true,
  advanced_keyboard: true,
  advanced_devTools: true,
  advanced_externalScreen: true,
  advanced_mic: true,
  advanced_tabWindowAccess: true,
  advanced_fullscreen: true,
  advanced_countdown: true,
  advanced_sessionRecording: false,
  advanced_requiresLabBridge: false,
  advanced_lifelinesEnabled: false,
  advanced_lifelinesExtended: false,
  advanced_lifelinesExtensionAmount: 1,
  advanced_testTimeoutSeconds: 10,
  advanced_browserGuard: true,
  advanced_lockdown: true,
  advanced_taskDetection: false,
  advanced_allowlistMode: false,
  advanced_killBannedApps: false,
};

/**
 * "% off per day" for N days late -> the server's tiers (each day costs a bit more).
 *   days           settings.lateDays (text or number)
 *   percentPerDay  settings.latePercent (text, e.g. '10'); 0 -> no tiers
 *   -> { tiers: [{ upToHours: 24, 48, ..., percent: p, 2p, ... (at most 100) }] }
 */
export function latePenalty(days, percentPerDay) {
  const dayCount = Math.max(0, Math.floor(Number(days) || 0));
  const percent = Math.max(0, Number(percentPerDay) || 0);
  if (!percent) return { tiers: [] };
  const tiers = [];
  for (let day = 1; day <= dayCount; day++) {
    tiers.push({
      upToHours: 24 * day,
      percent: Math.min(100, percent * day),
    });
  }
  return { tiers: tiers };
}

// The late window's end: the close time ({ date, time }) + N days.
export function lateUntil(end, days) {
  return addMinutes(end.date, end.time, (Number(days) || 0) * 1440);
}

// The quiz skip limit the server accepts: a whole number from 1 to 100 (3 when unreadable).
function skipLimitFor(skipLimit) {
  const rounded = Math.round(Number(skipLimit)) || 3;
  return Math.min(100, Math.max(1, rounded));
}

/**
 * The full POST /AddSubcomponentBundle body; an edit (PUT /SubcomponentBundleEdit?id=) sends
 * the same with each kept question's id. The keys and their order must match the web's.
 *   basics     the Basics values (emptyBasics' shape)
 *   questions  the draft questions (forms.emptyQuestion's shape)
 *   settings   the Settings values (emptySettings' shape)
 *   edit       true when saving an existing item
 */
export function buildBody(
  basics,
  questions,
  settings = emptySettings(),
  edit = false,
) {
  const start = wallClockToWire(basics.date, basics.time);
  const end = closesAt(basics);
  const endWire = end ? wallClockToWire(end.date, end.time) : '';
  let late = null;
  if (settings.allowLate && end) late = lateUntil(end, settings.lateDays);

  let weightage = '';
  if (basics.weightage !== null && basics.weightage !== undefined) {
    weightage = String(basics.weightage).trim();
  }

  const body = {
    courseId: Number(basics.courseId),
    componentId: Number(basics.componentId),
    subcomponent_subComponentNum: String(basics.name).trim(),
    subcomponent_totalMarks: String(Number(basics.totalMarks)),
    subcomponent_weightage: weightage,
    subcomponent_date: start,
    subcomponent_startTime: start,
    subcomponent_endTime: endWire,
    subcomponent_isPublic: !!settings.visible,
    questions: JSON.stringify(buildQuestions(questions, edit)),
    githubEnabled: 'false',
    github_templateRepoUrl: '',
    github_assignmentSlug: '',
    github_invitationUrl: '',
    github_codeLayout: 'shared',
    github_allowedPaths: '',
  };

  // Order matters: the web defaults first, then the copied item's own advanced_* keys on
  // top (a copy keeps its lab and proctoring settings), then this form's choices last.
  Object.assign(body, ADVANCED_DEFAULTS, settings.extra || {});

  body.advanced_allowLateSubmission = !!late;
  if (late) {
    body.advanced_lateSubmissionUntil = wallClockToWire(late.date, late.time);
    body.advanced_latePenalty = latePenalty(
      settings.lateDays,
      settings.latePercent,
    );
  } else {
    body.advanced_lateSubmissionUntil = '';
    body.advanced_latePenalty = { tiers: [] };
  }
  body.advanced_sendNotifications = !!settings.notify;
  body.advanced_quizSkipMode = settings.skipMode;
  body.advanced_quizSkipLimit = skipLimitFor(settings.skipLimit);
  body.advanced_quizCumulativeTime = !!settings.sharedTime;
  body.addRubric = 'false';
  return body;
}

// A saved flag: true / 'true' / 1 / '1' -> true, anything else false.
function truthy(v) {
  return v === true || v === 'true' || v === 1 || v === '1';
}

// The saved item's component id. It may be { value } or a plain id; when missing,
// the current Basics' component stays.
function savedComponentId(rec, basics) {
  const saved = rec.componentId;
  if (saved === null || saved === undefined) return basics.componentId;
  if (saved.value !== null && saved.value !== undefined) return saved.value;
  return saved;
}

// How many whole days the late window ran past the close time (at least 1); 2 when the
// item had no close time or no late window.
function savedLateDays(end, late) {
  if (!end || !late) return 2;
  const minutes = minutesBetween(
    `${end.date} ${end.time}`,
    `${late.date} ${late.time}`,
  );
  return Math.max(1, Math.round(minutes / 1440));
}

// The first tier of the saved late penalty, or undefined when there is none.
function firstPenaltyTier(rec) {
  const penalty = rec.advanced_latePenalty;
  if (penalty === null || penalty === undefined) return undefined;
  if (!penalty.tiers) return undefined;
  return penalty.tiers[0];
}

// Which "Stays open for" choice the draft gets. No saved length keeps the current choice;
// an edit whose length is not listed keeps its own length in minutes (so its end time
// stays); otherwise the closest listed length.
function draftDuration(length, edit, basics) {
  if (!length) return basics.duration;
  const listed = DURATIONS.some(d => d.minutes === length);
  if (edit && !listed) return String(length);
  return nearestDuration(length);
}

/**
 * "Copy an earlier one": one record from GET /SubcomponentBundleEdit -> a fresh draft.
 * New name, no late-until date, every other advanced_* key kept; keeps the time of day and the
 * length (the questions keep their ids, which only an edit sends). edit = the item itself, to
 * save in place: its own name and day too.
 *   rec     one record of GET /SubcomponentBundleEdit?id=...
 *   basics  the current Basics values (the course and, for a copy, the date stay)
 *   edit    true when editing the item itself
 *   -> { basics, questions, settings }
 */
export function draftFromBundle(rec, basics, edit = false) {
  const start = wallClockParts(rec.subcomponent_startTime);
  const end = wallClockParts(rec.subcomponent_endTime);
  let length = null;
  if (start && end) {
    length = minutesBetween(
      `${start.date} ${start.time}`,
      `${end.date} ${end.time}`,
    );
  }
  const questions = parseSavedQuestions(rec.questions);

  // Keep every advanced_* key the item was saved with.
  const extra = {};
  for (const key of Object.keys(rec)) {
    if (key.startsWith('advanced_')) extra[key] = rec[key];
  }
  if (!edit) {
    // the source's own window, disk name and shared code never go to a new item (web
    // settingsFromBundle)
    delete extra.advanced_lateSubmissionUntil;
    delete extra.advanced_markingAssessmentName;
    delete extra.advanced_questionCode;
  }

  const late = wallClockParts(rec.advanced_lateSubmissionUntil);
  const lateDays = savedLateDays(end, late);
  const tier = firstPenaltyTier(rec);
  const w = fixedWeightage(rec.subcomponent_weightage);

  // Copy the current basics, then overwrite the fields the saved item decides.
  const draftBasics = Object.assign({}, basics);
  draftBasics.componentId = String(savedComponentId(rec, basics));
  if (edit) {
    draftBasics.name = String(rec.subcomponent_subComponentNum || '');
  } else {
    draftBasics.name = `${
      rec.subcomponent_subComponentNum || 'Assessment'
    } copy`;
  }
  draftBasics.date = edit && start ? start.date : basics.date;
  if (rec.subcomponent_totalMarks == null) {
    draftBasics.totalMarks = '';
  } else {
    draftBasics.totalMarks = String(Number(rec.subcomponent_totalMarks));
  }
  draftBasics.weightage = w === null ? '' : String(w);
  draftBasics.time = start ? start.time : basics.time;
  draftBasics.duration = draftDuration(length, edit, basics);
  draftBasics.startFrom = 'copy';

  let skipLimit = 3;
  if (
    rec.advanced_quizSkipLimit !== null &&
    rec.advanced_quizSkipLimit !== undefined
  ) {
    skipLimit = rec.advanced_quizSkipLimit;
  }

  return {
    basics: draftBasics,
    questions: questions,
    settings: {
      allowLate: truthy(rec.advanced_allowLateSubmission),
      lateDays: String(Math.min(14, lateDays)),
      latePercent: tier ? String(tier.percent) : '10',
      // an item saved without the flag counts as visible
      visible:
        rec.subcomponent_isPublic == null || truthy(rec.subcomponent_isPublic),
      notify: truthy(rec.advanced_sendNotifications),
      skipMode: rec.advanced_quizSkipMode || 'off',
      skipLimit: String(skipLimit),
      sharedTime: truthy(rec.advanced_quizCumulativeTime),
      extra: extra,
    },
  };
}

/**
 * What the review card must point back to: the first problem in Basics or Questions.
 *   basicsErrors    validateBasics' result ({} when fine)
 *   questionErrors  forms.validateQuestions' result: keys q1, q2, ..., questions, total
 *   -> { step: 0 | 1, field, label } or null
 */
export function firstProblem(basicsErrors, questionErrors) {
  const LABELS = {
    courseId: 'course',
    componentId: 'component',
    name: 'name',
    totalMarks: 'total marks',
    weightage: 'weightage',
    start: 'open time',
    duration: 'open window',
  };
  const b = Object.keys(basicsErrors || {})[0];
  if (b) return { step: 0, field: b, label: `Fix ${LABELS[b] || b} in Basics` };
  const q = Object.keys(questionErrors || {})[0];
  if (q) {
    const label =
      q === 'total' ? 'Fix marks in Questions' : 'Fix questions in Questions';
    return { step: 1, field: q, label: label };
  }
  return null;
}

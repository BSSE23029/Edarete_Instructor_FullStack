// The new-assessment wizard's steps and starting values.
// Used by: NewAssessmentScreen, NewAssessmentSteps, body, draft, validate.
import { addMinutes } from '../shared/dates';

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
export function nearestDuration(minutes) {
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

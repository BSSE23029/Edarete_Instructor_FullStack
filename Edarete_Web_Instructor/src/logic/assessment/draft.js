// Turns a saved assessment back into the wizard form (server -> form).
// Used by: NewAssessmentScreen.
import { minutesBetween } from '../shared/dates';
import { DURATIONS, nearestDuration } from './defaults';
import { wallClockParts } from '../shared/portalTime';
import { parseSavedQuestions } from './questionWire';
import { fixedWeightage } from '../stats/weightage';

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

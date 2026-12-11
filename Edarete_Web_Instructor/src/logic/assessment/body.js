// Builds the request body that creates or edits an assessment (form -> server).
// Used by: NewAssessmentScreen, NewAssessmentSteps.
import { addMinutes } from '../shared/dates';
import { emptySettings, closesAt } from './defaults';
import { wallClockToWire } from '../shared/portalTime';
import { buildQuestions } from './questionWire';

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

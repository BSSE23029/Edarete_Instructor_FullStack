// The questions of an assessment: blank ones, their checks, Bloom hints and bulk typing.
// Used by: NewAssessmentQuestions, NewAssessmentScreen, NewAssessmentSteps, questionWire.
import { roundToTwoDecimals } from '../forms/component';

// ---------- questions of a new assessment (G3) ----------
// The draft shape, its checks (the server's own messages) and the wire shape for
// POST /AddSubcomponentBundle.
// The question type chips (G3). Keys are the server's qType values.
export const QUESTION_TYPES = [
  { key: 'mcq', label: 'MCQ' },
  { key: 'code', label: 'Code' },
  { key: 'textfield', label: 'Text answer' },
];

// 'mcq' -> 'MCQ', 'textfield' -> 'Text answer'; an unknown type is shown as it is
export function typeLabel(type) {
  const found = QUESTION_TYPES.find(q => q.key === type);
  if (found && found.label) return found.label;
  return type;
}

// Counts every key made while the app runs, so two keys made in the same millisecond still
// differ. It lives outside the function so it keeps its value between calls.
let keyCounter = 0;

// A unique React key: the prefix ('q' questions, 'o' options), the time, then the counter.
//   'q' -> 'qm1x2y3z7'
function nextKey(prefix = 'q') {
  keyCounter = keyCounter + 1;
  return `${prefix}${Date.now().toString(36)}${keyCounter}`;
}

// A blank MCQ option. `key` is its stable React key (options can be removed), never sent.
export function emptyOption(text = '', correct = false) {
  return {
    key: nextKey('o'),
    text: text,
    correct: correct,
  };
}

// A blank question: no CLO yet (the questions carry the CLOs, several each), counted in OBE,
// 1 minute to answer (the web's 60 s).
export function emptyQuestion(qType = 'mcq') {
  return {
    key: nextKey(),
    qType: qType,
    text: '',
    options: [emptyOption(), emptyOption()],
    marks: '',
    minutes: '1', //      the time to answer it, typed in minutes (sent as `duration` seconds)
    cloIds: [], //        the CLO ids it assesses, as strings
    inObe: true, //       false = its marks count toward the grade, not toward any CLO
    code: {}, //          starter files of a code question (kept when copied; edited on the web)
    modelAnswer: '', //   a text question's model answer (kept when copied)
  };
}

// "Tag every untagged question": cloId added to each question that has no CLO yet.
// -> a new list; tagged questions stay as they are (the same objects)
export function tagUntagged(list, cloId) {
  return list.map(function (question) {
    if (question.cloIds.length) return question;
    // copy the question so the old list is not changed (React needs a new object)
    const tagged = Object.assign({}, question);
    tagged.cloIds = [cloId];
    return tagged;
  });
}

// The verbs of one Bloom level. The server sends either a list of verbs or { verbs: [...] }.
function verbsOfLevel(level) {
  if (Array.isArray(level)) return level;
  if (level && level.verbs) return level.verbs;
  return [];
}

// The level codes ('C1', 'C3', ...) whose verb list holds this verb
function levelsWithVerb(levels, verb) {
  const codes = [];
  for (const code of Object.keys(levels)) {
    if (verbsOfLevel(levels[code]).includes(verb)) {
      codes.push(code);
    }
  }
  return codes;
}

// letterRuns: each run of the letters a-z in a text (anything else splits them).
//   'write a c++ loop' -> ['write', 'a', 'c', 'loop'], '' -> []
function letterRuns(text) {
  const runs = [];
  let run = '';
  for (const ch of text) {
    if (ch >= 'a' && ch <= 'z') {
      run = run + ch;
    } else {
      if (run) runs.push(run);
      run = '';
    }
  }
  if (run) runs.push(run);
  return runs;
}

// A7: a hint when a question reads like another Bloom level than its CLOs (suggestions only).
// The level is the one of the text's first word that is a dictionary verb.
//   cloLevels  its CLOs' levels, e.g. ['C2']; unknown ones are skipped, none -> no hint
//   levels     the dictionary: { C1: [verbs] } or { C1: { verbs } }
//   -> 'Reads like C3 (write); its CLO is C2', or null
export function bloomHint(text, cloLevels, levels) {
  const knownLevels = (cloLevels || []).filter(Boolean);
  if (!knownLevels.length) return null;

  const dictionary = levels || {};
  const words = letterRuns(String(text || '').toLowerCase());

  // the first word that is a verb of any level
  let verb = null;
  for (const word of words) {
    if (levelsWithVerb(dictionary, word).length) {
      verb = word;
      break;
    }
  }
  if (!verb) return null;

  // a verb may sit in 2 levels: no hint when one of them is a CLO's own level
  const verbLevels = levelsWithVerb(dictionary, verb);
  for (const code of verbLevels) {
    if (knownLevels.includes(code)) return null;
  }

  const its = knownLevels.length > 1 ? 'its CLOs are' : 'its CLO is';
  return `Reads like ${verbLevels[0]} (${verb}); ${its} ${knownLevels.join(
    ', ',
  )}`;
}

// true for a finite number or number text: 4, '4.5' -> true; '', '  ', 'abc', null -> false
export function isNumber(value) {
  if (value === null || value === undefined) return false;
  return String(value).trim() !== '' && Number.isFinite(Number(value));
}

// A draft question's marks as a number: { marks: '4' } -> 4 (0 when not a number)
export function marksOf(question) {
  if (isNumber(question.marks)) return Number(question.marks);
  return 0;
}

// The draft questions' marks added up, 2 decimals (null list -> 0)
export function questionMarksTotal(list) {
  let sum = 0;
  for (const question of list || []) {
    sum = sum + marksOf(question);
  }
  return roundToTwoDecimals(sum);
}

// A question's options whose text is not blank
export function filledOptions(question) {
  return (question.options || []).filter(o => String(o.text || '').trim());
}

// The first problem with one question, or null.
//   number   its 1-based number, used in the message ('Question 2: ...')
//   needClo  true when every question must have a CLO
function questionProblem(question, number, needClo) {
  if (!question.qType) return `Question ${number}: pick a question type.`;
  if (!String(question.text || '').trim()) {
    return `Question ${number}: add the question content.`;
  }
  if (!(marksOf(question) > 0)) {
    return `Question ${number}: marks must be more than 0.`;
  }
  // written as !(x > 0) so NaN (text that is not a number) is refused too
  if (!(Number(question.minutes) > 0)) {
    return `Question ${number}: give it a time in minutes.`;
  }
  if (question.qType === 'mcq') {
    const options = filledOptions(question);
    if (options.length < 2) {
      return `Question ${number}: an MCQ needs at least 2 options.`;
    }
    if (!options.some(o => o.correct)) {
      return `Question ${number}: mark the correct option.`;
    }
  }
  if (needClo && !question.cloIds.length) {
    return `Question ${number}: pick the CLO it assesses.`;
  }
  return null;
}

// Check the whole list. -> { q1: '...', q3: '...', questions: '...', total: '...' }
//   options.graded      default true: a graded component needs at least one question (server rule)
//   options.needClo     default false: the course has CLOs, so every question needs one (web rule)
//   options.totalMarks  the questions' marks must add up to it (web rule); missing counts as 0
export function validateQuestions(list, options = {}) {
  const totalMarks = options.totalMarks;
  const needClo = options.needClo === undefined ? false : options.needClo;
  const graded = options.graded === undefined ? true : options.graded;
  const questions = list || [];
  const errors = {};

  for (let i = 0; i < questions.length; i++) {
    const problem = questionProblem(questions[i], i + 1, needClo);
    if (problem) {
      errors[`q${i + 1}`] = problem;
    }
  }

  if (graded && !questions.length) {
    errors.questions = 'Add at least one question.';
  }

  const sum = questionMarksTotal(list);
  const total = Number(totalMarks) || 0;
  // a tiny tolerance, as decimal sums are not always exact in floats
  if (questions.length && Math.abs(sum - total) > 1e-9) {
    errors.total = `Marks in questions add up to ${sum}; they must reach ${total}.`;
  }
  return errors;
}

// Bulk import: one line "Question text | marks" -> a text-answer question (no CLO yet).
// Blank lines are left out and not counted. Bad lines (no text, marks not more than 0) are
// reported by their number among the non-blank lines.
//   -> { added: [draft questions], skipped: [1-based line numbers] }
export function parseBulkLines(text) {
  const added = [];
  const skipped = [];
  // split at each \n; trim() also drops the \r of a Windows line break (\r\n)
  const lines = String(text || '')
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);

  for (let i = 0; i < lines.length; i++) {
    const parts = lines[i].split('|');
    const questionText = parts[0].trim();
    let marksText = '';
    if (parts.length > 1) marksText = parts[1].trim();

    if (!questionText || !(Number(marksText) > 0)) {
      skipped.push(i + 1);
    } else {
      const question = emptyQuestion('textfield');
      question.text = questionText;
      question.marks = String(Number(marksText)); // ' 4.50 ' -> '4.5'
      added.push(question);
    }
  }
  return { added: added, skipped: skipped };
}

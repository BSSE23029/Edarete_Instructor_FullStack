// Every form's pure checks and helpers (Lecture 9: validate() returns { field: message },
// an empty object means the form is fine). No React - unit-tested in __tests__.

import { convert } from 'html-to-text';
import isEmail from 'validator/lib/isEmail';
import { indexIgnoringCase, isDigits } from './format';

// Rounds a number to 2 decimals (marks sums, minutes): 1.666 -> 1.67
function roundToTwoDecimals(n) {
  return Math.round(n * 100) / 100;
}

// ---------- S2 / S3 sign in ----------
// step 1 checks the email only; step 2 also checks the code from the email.
// -> { email?, otp? }. The 6 below is the code length: keep it equal to CODE_LENGTH in
//    LoginScreen.js (a 5-character code = change both).
export function validateLogin(form, step) {
  const errors = {};
  const email = String(form.email || '').trim();
  const otp = String(form.otp || '').trim();
  // validator's isEmail: 'sana@uni.edu.pk' passes; 'sana@uni', 'sa na@uni.pk' fail
  if (!isEmail(email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (step === 2 && otp.length !== 6) {
    errors.otp = 'Enter the code from your email.';
  }
  return errors;
}

// ---------- G5 new / edit component ----------
// The web's rules: the CLO ticks are optional, and a course total past 100 is a warning on the
// screen (ComponentFormScreen), never a refusal here.
// The name: required, at most 255 characters, unique in the course (any case).
// The weightage: checked only when graded, a number from 0 to 100.
// ctx = { names: the course's other component names } (edit mode leaves its own name out)
// -> { name?, weightage? }
export function validateComponent(form, ctx = {}) {
  const errors = {};
  const name = String(form.name || '').trim();
  const otherNames = ctx.names || [];

  if (!name) {
    errors.name = 'Give the component a name.';
  } else if (name.length > 255) {
    errors.name = 'At most 255 characters.';
  } else if (isNameTaken(name, otherNames)) {
    errors.name = `"${name}" is already a component in this course.`;
  }

  const weightageText = String(form.weightage).trim();
  const weightage = Number(form.weightage);
  // NaN fails both comparisons, so text that is not a number is refused too
  const inRange = weightage >= 0 && weightage <= 100;
  if (form.graded && (weightageText === '' || !inRange)) {
    errors.weightage = 'A number from 0 to 100.';
  }
  return errors;
}

// true when the name matches one of the other names, ignoring case and outer spaces
function isNameTaken(name, otherNames) {
  for (const other of otherNames) {
    if (String(other).trim().toLowerCase() === name.toLowerCase()) {
      return true;
    }
  }
  return false;
}

// The best-of chips of a graded component (web bestPolicy.js PRESET_DROPS 0, 1, 2, 5). `key` is
// the policy text POST / PUT /teaching/component sends: "N" = every item counts, "N-k" = each
// student's k lowest are dropped. Add a row to offer another k.
export const POLICY_CHIPS = [
  { key: 'N', label: 'All (N)' },
  { key: 'N-1', label: 'Best N-1' },
  { key: 'N-2', label: 'Best N-2' },
  { key: 'N-5', label: 'Best N-5' },
];

// droppedOf: how many items a policy text "N" or "N-k" drops (spaces and case ignored), or null
// when the text is not one.
//   'N' -> 0, ' n - 2 ' -> 2, 'n-5' -> 5; 'N-', 'N 5', 'best two', '' -> null
//   Caller: policyLabel.
function droppedOf(policyText) {
  const text = policyText.trim();
  if (text[0] !== 'N' && text[0] !== 'n') return null;
  const afterN = text.slice(1).trim();
  if (afterN === '') return 0;
  if (afterN[0] !== '-') return null;
  const k = afterN.slice(1).trim();
  if (!isDigits(k)) return null;
  return Number(k);
}

// A best-of policy in words.
//   'N' / null -> 'every item counts', 'N-1' -> 'drops the lowest', 'N-2' -> 'drops the lowest 2'
//   an older free-text note -> the note as it is
export function policyLabel(policy) {
  let policyText = '';
  if (policy !== null && policy !== undefined) {
    policyText = String(policy);
  }

  const dropped = droppedOf(policyText);
  if (dropped === null) {
    const note = policyText.trim();
    if (note) return note;
    return 'every item counts';
  }

  if (dropped === 0) return 'every item counts';
  if (dropped === 1) return 'drops the lowest';
  return `drops the lowest ${dropped}`;
}

// ---------- component kinds ----------
// A component's kind is decided by its NAME on the server (there is no kind field):
// "Quiz 1" is a quiz, "Mid" an exam, "Lecture" is never graded. So the Kind chips
// edit the name, and the selected chip is read back from the name.
// WORDS: checked in order, the first match wins ("Lab Quiz" is a lab). `part` is looked for
// anywhere in the name, any case ('Midterm' holds 'mid'). `toWordEnd` makes the part nameForChip
// swaps run on to the end of that word ('Midterm 1' -> the 'Midterm', not only the 'Mid').
const WORDS = [
  { kind: 'lecture', part: 'lecture' },
  { kind: 'book', part: 'book' },
  { kind: 'lab', part: 'lab' },
  { kind: 'quiz', part: 'quiz' },
  { kind: 'assignment', part: 'assign', toWordEnd: true },
  { kind: 'mid', part: 'mid', toWordEnd: true },
  { kind: 'final', part: 'final' },
  { kind: 'project', part: 'project' },
  { kind: 'viva', part: 'viva' },
];

// isWordCharacter: a letter A-Z / a-z, a digit 0-9 or '_' (what runs on to a word's end)
function isWordCharacter(ch) {
  return (
    (ch >= 'a' && ch <= 'z') ||
    (ch >= 'A' && ch <= 'Z') ||
    isDigits(ch) ||
    ch === '_'
  );
}

// wordAt: where a WORDS row sits in a name: { start, end } (end is just after it), or null when
// the name does not hold its part. Callers: kindOf, nameForChip.
//   ('Midterm 1', mid row) -> { start: 0, end: 7 }, ('Lab Quiz', quiz row) -> { start: 4, end: 8 }
function wordAt(name, word) {
  const start = indexIgnoringCase(name, word.part);
  if (start === -1) return null;
  let end = start + word.part.length;
  if (word.toWordEnd) {
    while (end < name.length && isWordCharacter(name[end])) {
      end = end + 1;
    }
  }
  return { start, end };
}

// The Kind chips, as the web's kind tiles (AddComponentDialog KINDS). `word` is what
// nameForChip writes into the name; Custom clears the name for one of the instructor's own. Add a
// row to add a chip (its key must be a kindOf value, or 'custom').
export const KIND_CHIPS = [
  { key: 'quiz', label: 'Quiz', word: 'Quiz' },
  { key: 'assignment', label: 'Assignment', word: 'Assignment' },
  { key: 'lab', label: 'Lab', word: 'Lab' },
  { key: 'mid', label: 'Mid', word: 'Mid' },
  { key: 'final', label: 'Final', word: 'Final' },
  { key: 'project', label: 'Project', word: 'Project' },
  { key: 'viva', label: 'Viva', word: 'Viva' },
  { key: 'lecture', label: 'Lecture', word: 'Lecture' },
  { key: 'book', label: 'Book', word: 'Book' },
  { key: 'custom', label: 'Custom' },
];

// The server's kind for a name: lecture, book, lab, quiz, assignment, mid, final, project,
// viva, or 'other' when no word matches (null -> 'other')
export function kindOf(name) {
  const nameText = String(name || '');
  for (const word of WORDS) {
    if (wordAt(nameText, word)) {
      return word.kind;
    }
  }
  return 'other';
}

// Which chip a kind lights up: its own, and 'custom' for a name of no kind ('other')
export function chipOf(kind) {
  if (kind === 'other') return 'custom';
  return kind;
}

// Graded is fixed by the kind: lectures and books never, the named kinds always;
// null = free choice (viva, other).
export function gradedFor(kind) {
  if (kind === 'lecture' || kind === 'book') return false;
  const alwaysGraded = ['quiz', 'assignment', 'lab', 'mid', 'final', 'project'];
  if (alwaysGraded.includes(kind)) return true;
  return null;
}

// Picking a chip: swap the kind word in the name, or add it when the name has none.
//   ('Quiz 1', 'lab') -> 'Lab 1', ('Week 3', 'quiz') -> 'Week 3 Quiz', (any, 'custom') -> ''
export function nameForChip(name, chipKey) {
  const chip = KIND_CHIPS.find(c => c.key === chipKey);
  const currentKind = kindOf(name);
  if (chipKey === 'custom') return '';
  // an unknown chip, or the chip already lit: the name stays as it is
  if (!chip || chipOf(currentKind) === chipKey) return name;

  const trimmed = String(name || '').trim();
  if (currentKind === 'other') {
    if (trimmed) return `${trimmed} ${chip.word}`;
    return chip.word;
  }
  const currentWord = WORDS.find(w => w.kind === currentKind);
  const at = wordAt(trimmed, currentWord);
  return trimmed.slice(0, at.start) + chip.word + trimmed.slice(at.end);
}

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
function isNumber(value) {
  if (value === null || value === undefined) return false;
  return String(value).trim() !== '' && Number.isFinite(Number(value));
}

// A draft question's marks as a number: { marks: '4' } -> 4 (0 when not a number)
function marksOf(question) {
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
function filledOptions(question) {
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

// The web stores question text as HTML inside codeContent.pre.style.
// replaceAll (not replace) below, so every match is replaced, not only the first.

// Plain text -> &, <, > escaped. '&' goes first, or the '&' of '&lt;' would be escaped again.
//   'a < b & c' -> 'a &lt; b &amp; c'
function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

// A question's typed text -> '<p>...</p>' with line breaks as <br>; a Windows line break
// (\r\n) is one break too.
//   'Line 1\nLine 2' -> '<p>Line 1<br>Line 2</p>', 'a\r\nb' -> '<p>a<br>b</p>'
function textToHtml(text) {
  const escaped = escapeHtml(String(text).trim());
  const withBreaks = escaped
    .replaceAll('\r\n', '<br>')
    .replaceAll('\n', '<br>');
  return `<p>${withBreaks}</p>`;
}

// How html-to-text reads a question: no wrapping at 80 characters, one line break
// between paragraphs ('<p>a</p><p>b</p>' -> 'a\nb', not a blank line), link text
// without its [url], and images left out.
const HTML_TO_TEXT_OPTIONS = {
  wordwrap: false,
  selectors: [
    { selector: 'p', options: { leadingLineBreaks: 1, trailingLineBreaks: 1 } },
    { selector: 'a', options: { ignoreHref: true } },
    { selector: 'img', format: 'skip' },
  ],
};

// The saved HTML of a question (or undefined) -> plain text with line breaks; tags dropped,
// entities decoded. '<p>a &amp; b<br>c</p>' -> 'a & b\nc'
export function htmlToText(html) {
  return convert(String(html || ''), HTML_TO_TEXT_OPTIONS).trim();
}

// One draft question -> the server's question object, as the web's questionToWire.
//   index   its place in the list (0-based); sent as questionNum, 1-based
//   withId  true for an edit: a kept question's id is sent first
function questionToWire(question, index, withId) {
  const wire = {};
  if (withId && question.id !== null && question.id !== undefined) {
    wire.id = question.id;
  }
  wire.qType = question.qType;

  // only a code question sends its starter files
  let starterFiles = {};
  if (question.qType === 'code' && question.code) {
    starterFiles = question.code;
  }
  wire.codeContent = JSON.stringify({
    pre: { style: textToHtml(question.text) },
    code: starterFiles,
    post: { style: '' },
  });

  wire.questionMarks = String(marksOf(question));
  wire.duration = String(Math.round(Number(question.minutes) * 60)); // seconds: '1' min -> '60'
  wire.questionNum = String(index + 1);
  wire.cloid = question.cloIds.map(String);
  wire.inObe = question.inObe !== false;

  if (question.qType === 'mcq') {
    wire.options = filledOptions(question).map(function (option) {
      return {
        optionText: String(option.text).trim(),
        correct: !!option.correct,
      };
    });
  }
  if (question.qType === 'textfield') {
    wire.answerLines = '';
    wire.modelAnswer = question.modelAnswer || '';
  }
  if (question.qType === 'code') {
    wire.answerLines = '';
  }
  return wire;
}

// Draft questions -> the server's question objects (before JSON.stringify).
//   withId  default false; true (an edit, PUT /SubcomponentBundleEdit) sends each kept
//           question's id. A null list -> [].
export function buildQuestions(list, withId = false) {
  const wireQuestions = [];
  const questions = list || [];
  for (let i = 0; i < questions.length; i++) {
    wireQuestions.push(questionToWire(questions[i], i, withId));
  }
  return wireQuestions;
}

// JSON text or an already-parsed object -> the object; `fallback` when the text is not JSON.
function safeJson(text, fallback) {
  if (text && typeof text === 'object') return text;
  try {
    return JSON.parse(text);
  } catch (e) {
    return fallback;
  }
}

// A saved CLO id as text. The server sends an id, or { value: id }.
//   5 -> '5', { value: 7 } -> '7'
function cloIdText(clo) {
  if (clo !== null && clo !== undefined) {
    if (clo.value !== null && clo.value !== undefined) {
      return String(clo.value);
    }
  }
  return String(clo);
}

// Saved marks as text: '4.0000' -> '4', missing -> '', text that is not a number stays as it is
function savedMarksText(questionMarks) {
  if (
    questionMarks === null ||
    questionMarks === undefined ||
    questionMarks === ''
  ) {
    return '';
  }
  if (Number.isFinite(Number(questionMarks))) {
    return String(Number(questionMarks));
  }
  return String(questionMarks);
}

// A saved question (from GET /SubcomponentBundleEdit) -> a draft question. Its id is kept for an
// edit; buildQuestions sends it only then (a copy is a new question).
function draftFromSaved(saved) {
  let content = safeJson(saved.codeContent, {});
  if (!content) content = {};

  const options = (saved.options || []).map(function (option) {
    let optionText = '';
    if (option.optionText !== null && option.optionText !== undefined) {
      optionText = String(option.optionText);
    }
    // the server sends the flag as true, 'true' or 1
    const correct =
      option.correct === true ||
      option.correct === 'true' ||
      option.correct === 1;
    return emptyOption(optionText, correct);
  });

  // cloid is one id or a list of ids
  let cloid = saved.cloid;
  if (cloid === null || cloid === undefined) cloid = [];
  const cloList = Array.isArray(cloid) ? cloid : [cloid];

  const draft = emptyQuestion(saved.qType || 'textfield');

  draft.id = saved.id;
  if (draft.id === null || draft.id === undefined) draft.id = saved.questionId;

  draft.cloIds = cloList.map(cloIdText).filter(c => c !== '');

  // seconds -> minutes: 90 -> '1.5'
  if (isNumber(saved.duration)) {
    draft.minutes = String(roundToTwoDecimals(Number(saved.duration) / 60));
  } else {
    draft.minutes = '1';
  }

  draft.inObe = saved.inObe !== false && saved.inObe !== 'false';

  let savedHtml;
  if (content.pre) savedHtml = content.pre.style;
  draft.text = htmlToText(savedHtml);

  // no saved options: keep two blank ones
  if (options.length) {
    draft.options = options;
  } else {
    draft.options = emptyQuestion().options;
  }

  draft.marks = savedMarksText(saved.questionMarks);

  if (content.code && typeof content.code === 'object') {
    draft.code = content.code;
  } else {
    draft.code = {};
  }

  draft.modelAnswer = saved.modelAnswer || '';
  return draft;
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

// rec.questions of GET /SubcomponentBundleEdit (JSON text or an array) -> draft questions
// ([] when broken)
export function parseSavedQuestions(text) {
  const savedQuestions = safeJson(text, []) || [];
  return savedQuestions.map(saved => draftFromSaved(saved));
}

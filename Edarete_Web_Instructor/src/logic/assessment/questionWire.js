// Translation between the form's questions and the server's. Out: buildQuestions. In:
// parseSavedQuestions.
// Used by: body, clo, draft.
import { convert } from 'html-to-text';
import { marksOf, filledOptions, emptyOption, emptyQuestion, isNumber } from './questions';
import { roundToTwoDecimals } from '../forms/component';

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

// rec.questions of GET /SubcomponentBundleEdit (JSON text or an array) -> draft questions
// ([] when broken)
export function parseSavedQuestions(text) {
  const savedQuestions = safeJson(text, []) || [];
  return savedQuestions.map(saved => draftFromSaved(saved));
}

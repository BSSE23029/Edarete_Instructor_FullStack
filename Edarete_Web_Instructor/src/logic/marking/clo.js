// CLO names, and each question's CLOs and results.
// Used by: ComponentFormScreen, ItemScreen, NewAssessmentScreen, StudentWorkScreen.
import { isDigits } from '../shared/text';
import { htmlToText } from '../assessment/questionWire';
import { typedMarkToNumber } from './entry';
import { numberOrZero } from '../course/status';

// ---------- CLO names ----------

// a CLO's number as text ('' when it has none)
function cloNumberText(c) {
  if (c.number === null || c.number === undefined) return '';
  return String(c.number);
}

// A CLO's short name: "CLO 3" from a bare number; a number that is already a code ("CLO-5")
// as is, not "CLO CLO-5". (/clo/dropdown labels can be the DOMAIN, e.g. "Cognitive", so two
// CLOs read the same: the forms use these names instead.)
//   c  one CLO { number, code?, label? } -> 'CLO 3' / 'CLO-5'
export function cloName(c) {
  const numberText = cloNumberText(c);
  if (isDigits(numberText)) return `CLO ${c.number}`;
  return c.code || c.label || numberText;
}

// The CLO picker's options.
//   data  the GET /teaching/course/clos reply { clos: [...] }, or null while loading
//   -> [{ key: String(cloId), label: cloName(c) }] ([] when null)
export function cloOptionsOf(data) {
  let clos = [];
  if (data && data.clos) clos = data.clos;
  return clos.map(c => ({ key: String(c.cloId), label: cloName(c) }));
}

// ---------- question CLOs (B1, B2, C2, A6) ----------
// In Edarete a CLO lives on the QUESTION only; a question may carry several CLOs and counts its
// full marks toward each of them.

// JSON text (or an already-parsed object) -> the value; the fallback when it is not JSON
function parseJson(text, fallback) {
  if (text && typeof text === 'object') return text;
  try {
    const value = JSON.parse(text);
    if (value === null || value === undefined) return fallback;
    return value;
  } catch (e) {
    return fallback;
  }
}

// a question's CLO ids as a list: cloid may be one id, a list, or missing
function cloIdsOf(question) {
  if (Array.isArray(question.cloid)) return question.cloid;
  if (question.cloid) return [question.cloid];
  return [];
}

// a question's html text, kept in codeContent.pre.style (undefined when missing)
function questionHtml(question) {
  const content = parseJson(question.codeContent, {});
  if (!content.pre) return undefined;
  return content.pre.style;
}

// the item's own questions.
//   bundle  the GET /SubcomponentBundleEdit reply: [rec] or rec; rec.questions = JSON text or a
//           list of { id, codeContent, cloid }; null while loading
//   -> [{ id, num (1-based), title (the text's first line), cloIds: ['31'] }] ([] when broken)
export function paperOf(bundle) {
  const record = Array.isArray(bundle) ? bundle[0] : bundle;
  let stored;
  if (record !== null && record !== undefined) stored = record.questions;
  let list = parseJson(stored, []);
  if (!Array.isArray(list)) list = [];

  const paper = [];
  for (let i = 0; i < list.length; i += 1) {
    const question = list[i];
    paper.push({
      id: question.id,
      num: i + 1,
      title: htmlToText(questionHtml(question)).split('\n')[0],
      cloIds: cloIdsOf(question).map(String),
    });
  }
  return paper;
}

// the paper's row for one question of the mark sheet (by id, else by number)
//   paper  paperOf(...); q  { questionId, questionNum }
//   -> the paperOf row, or {} when the paper has no match (the row then just says "Q1")
export function questionOf(paper, q) {
  const byId = paper.find(
    p => p.id != null && String(p.id) === String(q.questionId),
  );
  if (byId) return byId;
  const byNumber = paper.find(p => String(p.num) === String(q.questionNum));
  if (byNumber) return byNumber;
  return {};
}

// cloLabeller: data = the GET /teaching/course/clos reply (or null while loading)
//   -> a function: id => 'CLO 1' (cloName), or undefined for an id the course does not list
//      (callers drop it)
export function cloLabeller(data) {
  const options = cloOptionsOf(data);
  function labelOf(id) {
    const option = options.find(c => c.key === String(id));
    if (!option) return undefined;
    return option.label;
  }
  return labelOf;
}

// every typed mark the class got on one question, as numbers
function marksOnQuestion(students, questionId) {
  const marks = [];
  for (const student of students) {
    const questionMarks = student.questionMarks || [];
    for (const mark of questionMarks) {
      const sameQuestion = String(mark.questionId) === String(questionId);
      if (sameQuestion && typedMarkToNumber(mark.marks) != null) {
        marks.push(Number(mark.marks));
      }
    }
  }
  return marks;
}

// the average of a list of numbers (null when it is empty)
function averageOf(numbers) {
  if (!numbers.length) return null;
  let total = 0;
  for (const number of numbers) total = total + number;
  return total / numbers.length;
}

// questionRows: one row per question of the mark sheet, with its paper text and CLOs and the
// class's mean mark on it.
//   bundle  as paperOf; marks  the GET /marking/subcomponent reply (null while loading)
//   -> [{ questionId, num, title ('' when unknown), maxMarks, cloIds, mean (null = no marks) }]
export function questionRows(bundle, marks) {
  const paper = paperOf(bundle);
  let students = [];
  let questions = [];
  if (marks) {
    if (marks.students) students = marks.students;
    if (marks.subcomponent && marks.subcomponent.questions) {
      questions = marks.subcomponent.questions;
    }
  }

  return questions.map(q => {
    const paperRow = questionOf(paper, q);
    return {
      questionId: q.questionId,
      num: q.questionNum,
      title: paperRow.title || '',
      maxMarks: numberOrZero(q.maxMarks),
      cloIds: paperRow.cloIds || [],
      mean: averageOf(marksOnQuestion(students, q.questionId)),
    };
  });
}

// cloTotals: marks per CLO, a question counting toward every CLO it carries.
//   rows  [{ clos, got, max }]: clos = the question's CLO names (or ids: any key), got null = not
//         marked (the CLO is still listed, nothing added)
//   -> [{ clo, got, max, questions }] in first-seen order (max counts only marked questions)
export function cloTotals(rows) {
  // a Map keeps the CLOs in first-seen order and keeps 3 and '3' apart
  const totals = new Map();
  for (const row of rows) {
    for (const clo of row.clos) {
      let total = totals.get(clo);
      if (!total) {
        total = { clo: clo, got: 0, max: 0, questions: 0 };
        totals.set(clo, total);
      }
      if (row.got != null) {
        total.got = total.got + numberOrZero(row.got);
        total.max = total.max + numberOrZero(row.max);
      }
      total.questions = total.questions + 1;
    }
  }
  const result = [];
  for (const total of totals.values()) result.push(total);
  return result;
}

// one side of a retag ({ clos: [{ cloCode }] }) -> 'CLO1, CLO2', or 'None' when it has none
function cloCodesText(side) {
  let clos = [];
  if (side && side.clos) clos = side.clos;
  const text = clos.map(c => c.cloCode).join(', ');
  return text || 'None';
}

// retagChanges: what a POST /obe/activity/clos reply changes, for the review list.
//   reply  { questions: [{ questionId, label, changed, before: { clos: [{ cloCode }] }, after }] }
//   -> [{ questionId, label, before: 'CLO1', after: 'CLO1, CLO2' }] ('None' = no CLO);
//      only the changed questions
export function retagChanges(reply) {
  let questions = [];
  if (reply && reply.questions) questions = reply.questions;
  const changed = questions.filter(q => q.changed);
  return changed.map(q => ({
    questionId: q.questionId,
    label: q.label,
    before: cloCodesText(q.before),
    after: cloCodesText(q.after),
  }));
}

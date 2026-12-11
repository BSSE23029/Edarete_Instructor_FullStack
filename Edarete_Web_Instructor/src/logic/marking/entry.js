// Mark entry. Flow: typed text -> cleanMark -> checkEntry -> markRow -> save.
// Used by: MarksScreen, StudentWorkScreen, clo, useMarkSheet.
import { isDigits } from '../shared/text';

// ---------- mark entry (A3 quick marking, B2 one student's work) ----------
// Data: GET /marking/subcomponent -> { subcomponent:
// { questions, totalMarks, questionsOutOf }, students }

// a typed mark ('3', '', null) -> a number, or null when nothing is typed
export function typedMarkToNumber(value) {
  if (value === '' || value === null || value === undefined) return null;
  return Number(value);
}

// has a mark been typed in this box? (an unmarked student is not "0")
function isTyped(value) {
  return value !== '' && value !== null && value !== undefined;
}

// a stored mark as text for a box ('' when there is none)
function markText(value) {
  if (value === null || value === undefined) return '';
  return String(value);
}

// starting values from what the server has: { [enrollmentId]: { total, q: { [questionId]: '3' } } }
//   students  [{ enrollmentId, questionMarks: [{ questionId, marks }], gradebook: { obtained } }]
export function initialEntries(students = []) {
  const entries = {};
  for (const student of students) {
    const questionBoxes = {};
    const questionMarks = student.questionMarks || [];
    for (const mark of questionMarks) {
      questionBoxes[mark.questionId] = markText(mark.marks);
    }
    let obtained = null;
    if (student.gradebook) obtained = student.gradebook.obtained;
    entries[student.enrollmentId] = {
      total: markText(obtained),
      q: questionBoxes,
    };
  }
  return entries;
}

// is the typed value a number between 0 and the maximum?
function isInRange(value, maximum) {
  return Number(value) >= 0 && Number(value) <= maximum;
}

// one student's entry -> error text or null
//   entry      { total: '7', q: { [questionId]: '3' } } (as typed)
//   questions  [{ questionId, questionNum, maxMarks }]; [] = one total
//   outOf      the item's total; only checked when there are no questions
//   -> 'Q1 must be 0 to 10' / 'Must be 0 to 20' / null (blank is fine)
export function checkEntry(entry, questions, outOf) {
  if (questions.length) {
    for (const q of questions) {
      const value = entry.q[q.questionId];
      if (isTyped(value) && !isInRange(value, q.maxMarks)) {
        return `Q${q.questionNum} must be 0 to ${q.maxMarks}`;
      }
    }
    return null;
  }
  const total = entry.total;
  if (total === '' || isInRange(total, outOf)) return null;
  return `Must be 0 to ${outOf}`;
}

// has any mark been typed (any question, or the total)?
//   entry and questions as checkEntry
export function hasMarks(entry, questions) {
  if (questions.length) {
    return questions.some(q => isTyped(entry.q[q.questionId]));
  }
  return isTyped(entry.total);
}

// a student's total: the sum of the questions, or the typed total; null while nothing is typed
//   entry, questions  as checkEntry
export function totalOf(entry, questions) {
  if (!hasMarks(entry, questions)) return null;
  if (!questions.length) return typedMarkToNumber(entry.total);
  let total = 0;
  for (const q of questions) {
    // a blank (or unreadable) question counts as 0
    total = total + (typedMarkToNumber(entry.q[q.questionId]) || 0);
  }
  return total;
}

// one row of POST /marking/savemarks
//   enrollmentId  the student's enrollment id
//   entry, questions, outOf  as checkEntry
//   -> { enrollmentId, obtained (null = unmarked), outOf,
//        questions?: [{ questionId, obtained }] (typed questions only; left out when the item
//        has no questions) }
export function markRow(enrollmentId, entry, questions, outOf) {
  const row = {
    enrollmentId: enrollmentId,
    obtained: totalOf(entry, questions),
    outOf: outOf,
  };
  if (questions.length) {
    const typed = questions.filter(q => isTyped(entry.q[q.questionId]));
    row.questions = typed.map(q => ({
      questionId: q.questionId,
      obtained: Number(entry.q[q.questionId]),
    }));
  }
  return row;
}

// only digits and dots survive the keyboard (two dots are not stopped here)
//   text  what was typed in a mark box: '7,5' -> '75', ' 8.5 ' -> '8.5', 'abc' -> ''
export function cleanMark(text) {
  return text
    .split('')
    .filter(ch => ch === '.' || isDigits(ch))
    .join('');
}

// an item's total marks: totalMarks, else questionsOutOf, else 0
//   sub  { totalMarks, questionsOutOf } or undefined
export function outOfOf(sub) {
  if (!sub) return 0;
  return Number(sub.totalMarks) || Number(sub.questionsOutOf) || 0;
}

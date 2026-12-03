// The instructor's rules, ported from Edarete web (Teaching/Home/homeModel.js,
// common/itemsListModel.js, Assessments/assessmentsModel.js, assessmentModel statusOf),
// plus the countdown on the staff lists, the mark-entry rules (A3, B2) and question CLOs (B1, B2,
// C2, A6). Pure functions - no React - unit-tested in __tests__/logic.test.js and
// __tests__/marking.test.js (question CLOs).
import { isDigits, plural, portalMs, shortDate } from './format';
import { htmlToText } from './forms';

// ---------- small helpers ----------

// any value -> a number, 0 when it is not one (null, '', 'abc')
function numberOrZero(value) {
  const number = Number(value);
  if (Number.isFinite(number)) return number;
  return 0;
}

// a schedule value (see format.portalMs) -> epoch ms, or the fallback when there is no time.
// By default a missing time counts as "forever", so it sorts last.
function timeMs(value, fallback = Infinity) {
  const time = portalMs(value);
  if (time === null || time === undefined) return fallback;
  return time;
}

// sort comparator: earliest end time first (no end time = last)
function byEndTime(x, y) {
  return timeMs(x.endTime) - timeMs(y.endTime);
}

// ---------- status of one assessment ----------

// upcoming | open | late_open | closed - an assessment's window, by the clock
//   a    { startTime, endTime, allowLate, lateUntil } (a missing start or end = no limit there)
//   now  the server's clock if known; none = Date.now()
export function staffStatus(a, now) {
  const assessment = a || {};
  const time = timeMs(now, Date.now());
  const start = portalMs(assessment.startTime);
  const end = portalMs(assessment.endTime);
  let lateUntil = null;
  if (assessment.allowLate) lateUntil = portalMs(assessment.lateUntil);

  if (start && time < start) return 'upcoming';
  if (end && time > end) {
    // past the end: still open if a late window is running
    if (lateUntil && time <= lateUntil) return 'late_open';
    return 'closed';
  }
  return 'open';
}

// Where an item sits for the instructor: live | mark | graded | upcoming | none | closed.
// "mark" = students handed in but fewer are marked (itemsListModel.bucketOf).
//   a  an assessment with its status already set: { status, graded (false = a lecture),
//      submitted, marked }
export function bucketOf(a) {
  if (a.status === 'upcoming') return 'upcoming';
  if (a.status === 'open' || a.status === 'late_open') return 'live';
  if (a.graded === false) return 'closed';
  const submitted = numberOrZero(a.submitted);
  const marked = numberOrZero(a.marked);
  if (!submitted && !marked) return 'none';
  if (marked < submitted) return 'mark';
  return 'graded';
}

// Marked against handed in. A paper item (a quiz marked in class) has marks but no
// hand-ins: its marks count as handed in, so it reads "35/35", never "35/0".
//   a  an assessment { marked, submitted } (missing counts as 0) -> { marked, of }
export function markedOf(a) {
  const marked = numberOrZero(a.marked);
  const submitted = numberOrZero(a.submitted);
  return { marked: marked, of: Math.max(submitted, marked) };
}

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

// Status chip vocabulary: label + Chip tone ('acc' | 'good' | 'warn' | 'neutral').
// Keys are staffStatus values + bucketOf's mark / graded; editing a label renames that chip
// everywhere.
export const STATUS = {
  upcoming: { label: 'Upcoming', tone: 'acc' },
  open: { label: 'Open', tone: 'good' },
  late_open: { label: 'Late window', tone: 'warn' },
  closed: { label: 'Closed', tone: 'neutral' },
  mark: { label: 'To grade', tone: 'warn' },
  graded: { label: 'Marked', tone: 'good' },
};

// ---------- one course, and the whole home page ----------

// one assessment of a course -> a copy with its status, bucket and course details added
function courseItem(a, course, now) {
  // a copy, so the server's object is left untouched
  const item = Object.assign({}, a);
  item.status = staffStatus(a, now);
  item.courseId = course.courseId;
  item.courseCode = course.courseCode;
  item.bucket = bucketOf(item);
  return item;
}

// how many of the items have this status
function countStatus(items, status) {
  return items.filter(a => a.status === status).length;
}

// one component of a course -> a copy with counts of its items
function courseComponent(component, items) {
  const own = items.filter(a => a.componentId === component.componentId);
  // a copy, so the server's object is left untouched
  const result = Object.assign({}, component);
  result.total = own.length;
  result.closed = countStatus(own, 'closed');
  result.running = countStatus(own, 'open') + countStatus(own, 'late_open');
  result.toCome = countStatus(own, 'upcoming');
  result.toGrade = own.filter(a => a.bucket === 'mark').length;
  return result;
}

// One course from GET /teaching/home -> everything its rows, rings and page need.
//   course  { courseId, courseCode, students, assessments, components, classResult }
//   now     the server's clock (from homeModel), else Date.now()
//   -> course + { items, graded, components, closed, toGrade, weightTotal, classAvg }
export function courseModel(course, now) {
  const assessments = course.assessments || [];
  const items = assessments.map(a => courseItem(a, course, now));

  const graded = items.filter(a => a.graded !== false);
  const closed = graded.filter(a => a.status === 'closed').sort(byEndTime);
  const toGrade = closed.filter(a => a.bucket === 'mark');

  const courseComponents = course.components || [];
  const components = courseComponents.map(c => courseComponent(c, items));

  // the weightage of the graded components, added up
  let weightTotal = 0;
  for (const component of components) {
    if (component.graded)
      weightTotal = weightTotal + numberOrZero(component.weightage);
  }

  let classAvg = null;
  const classResult = course.classResult;
  if (classResult !== null && classResult !== undefined) {
    const percent = classResult.percent;
    if (percent !== null && percent !== undefined) classAvg = percent;
  }

  // a copy of the course, with the worked-out fields set on it
  const result = Object.assign({}, course);
  result.students = numberOrZero(course.students);
  result.items = items;
  result.graded = graded;
  result.components = components;
  result.closed = closed;
  result.toGrade = toGrade;
  result.weightTotal = weightTotal;
  result.classAvg = classAvg;
  return result;
}

// does this course have a class result (a percent, and some students behind it)?
function hasClassResult(course) {
  const classResult = course.classResult;
  if (classResult === null || classResult === undefined) return false;
  if (classResult.percent === null || classResult.percent === undefined)
    return false;
  return Boolean(classResult.students);
}

// how many students stand behind the course's class result (0 when it has none)
function studentsWithResult(course) {
  if (hasClassResult(course)) return course.classResult.students;
  return 0;
}

// The whole home payload -> courses, totals and the lists the home shows.
//   payload  the GET /teaching/home reply { now, courses: [course | { courseId, error }] };
//            a course with `error` (refused by the server) is left out
//   -> { now, courses: courseModel[], totals: { students, classAvg, closed, graded, work }, items }
//      classAvg    the class result across courses, each course's mean weighted by how many
//                  students have one (null when none has a result yet)
//      closed / graded  graded assessments closed / all graded assessments
//      work        how many graded items sit in each WORK group; the groups split the graded
//                  items, so they add up to all
// Every overall figure on the staff screens comes from here, computed once.
export function homeModel(payload) {
  let now = Date.now();
  if (payload && payload.now) now = payload.now;

  let rawCourses = [];
  if (payload && payload.courses) rawCourses = payload.courses;
  const courses = rawCourses
    .filter(c => !c.error)
    .map(c => courseModel(c, now));

  // add up the totals, one course at a time
  let students = 0;
  let closed = 0;
  let graded = 0;
  let ratedStudents = 0;
  let weightedPercents = 0;
  const items = [];
  for (const course of courses) {
    students = students + course.students;
    closed = closed + course.closed.length;
    graded = graded + course.graded.length;
    ratedStudents = ratedStudents + studentsWithResult(course);
    if (hasClassResult(course)) {
      weightedPercents =
        weightedPercents +
        course.classResult.percent * course.classResult.students;
    }
    for (const item of course.items) items.push(item);
  }

  let classAvg = null;
  if (ratedStudents) classAvg = weightedPercents / ratedStudents;

  // how many graded items sit in each work group
  const work = {};
  for (const group of WORK) {
    let count = 0;
    for (const item of items) {
      if (item.graded !== false && workOf(item) === group.key) count += 1;
    }
    work[group.key] = count;
  }

  return {
    now: now,
    courses: courses,
    totals: {
      students: students,
      classAvg: classAvg,
      closed: closed,
      graded: graded,
      work: work,
    },
    items: items,
  };
}

// ---------- the work groups (the Mark tab's switch and Home's rings) ----------
// Every graded item sits in exactly ONE group, so the counts always add up to all of them.
//   to_grade  closed, and fewer marked than handed in (bucket 'mark')
//   open      taking submissions now, late window included (bucket 'live')
//   upcoming  not open yet
//   marked    closed and every hand-in marked (bucket 'graded')
//   none      "Missed": closed and nothing was handed in (bucket 'none')
export const WORK = [
  { key: 'to_grade', label: 'To grade' },
  { key: 'open', label: 'Open' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'marked', label: 'Marked' },
  { key: 'none', label: 'Missed' },
];

// workOf(a): the WORK key of a courseModel item (its bucket already set)
export function workOf(a) {
  if (a.bucket === 'mark') return 'to_grade';
  if (a.bucket === 'live') return 'open';
  if (a.bucket === 'upcoming') return 'upcoming';
  if (a.bucket === 'graded') return 'marked';
  return 'none';
}

// ---------- time left ----------
// "19 h", "3 days", "45 min" until a moment; null once it has passed.
//   value  the moment (startTime / endTime / lateUntil, any value portalMs reads)
//   now    the clock to count from; none = Date.now()
//   -> under 60 min 'N min'; under 48 h 'N h'; else 'N days' (or '1 day')
export function timeUntil(value, now) {
  const due = portalMs(value);
  const from = timeMs(now, Date.now());
  if (due === null || due < from) return null;
  const minutes = Math.max(1, Math.round((due - from) / 60000));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours} h`;
  return plural(Math.round(hours / 24), 'day');
}

// "Closes in 2 days", "Opens in 19 h", "Late window closes in 3 h" - the web's wording.
//   a    { status, startTime, endTime, lateUntil }, status from staffStatus; any unknown
//        status reads like 'open' (counts down to endTime while it is ahead)
//   now  the clock to count from
//   -> the sentence, or null once the moment has passed / when closed
export function countdown(a, now) {
  if (a.status === 'upcoming') {
    const left = timeUntil(a.startTime || a.endTime, now);
    if (!left) return null;
    if (a.startTime) return `Opens in ${left}`;
    return `Due in ${left}`;
  }
  if (a.status === 'closed') return null;

  if (a.status === 'late_open') {
    const left = timeUntil(a.lateUntil || a.endTime, now);
    if (!left) return null;
    return `Late window closes in ${left}`;
  }

  const left = timeUntil(a.endTime, now);
  if (!left) return null;
  return `Closes in ${left}`;
}

// "closed 16 Oct" / "closes 16 Oct" / "opens 16 Oct" for a /teaching/home item
//   a    { status, startTime, endTime }; no endTime -> 'no due date'
//   now  the clock to compare with
export function whenLabel(a, now) {
  if (a.status === 'upcoming' && a.startTime) {
    return `opens ${shortDate(a.startTime)}`;
  }
  if (!a.endTime) return 'no due date';
  const hasPassed = timeMs(a.endTime, 0) < timeMs(now, Date.now());
  const word = hasPassed ? 'closed' : 'closes';
  return `${word} ${shortDate(a.endTime)}`;
}

// ---------- mark entry (A3 quick marking, B2 one student's work) ----------
// Data: GET /marking/subcomponent -> { subcomponent:
// { questions, totalMarks, questionsOutOf }, students }

// a typed mark ('3', '', null) -> a number, or null when nothing is typed
function typedMarkToNumber(value) {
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

// ---------- people (the Students tab) ----------

// the key one person is merged by: registration number, else name, else enrolment
function personKey(row) {
  return String(row.regNo || row.regNum || row.name || row.enrollmentId);
}

// Every person I teach once: the class reports' rows merged by registration number (else the
// name), each with their enrolments, A to Z.
//   reports  [[course, overall rows], ...]: one class report's overall rows per course
//   -> [{ key, name, regNo, enrolments: [{ courseId, courseCode, enrollmentId }] }]
export function peopleOf(reports) {
  const peopleByKey = new Map();
  for (const report of reports) {
    const course = report[0];
    const rows = report[1];
    for (const row of rows) {
      const key = personKey(row);
      let person = peopleByKey.get(key);
      if (!person) {
        // the first row seen for a person sets their name and number
        person = {
          key: key,
          name: row.name || 'Unnamed student',
          regNo: row.regNo || row.regNum || '',
          enrolments: [],
        };
        peopleByKey.set(key, person);
      }
      person.enrolments.push({
        courseId: course.courseId,
        courseCode: course.courseCode,
        enrollmentId: row.enrollmentId,
      });
    }
  }
  const people = [];
  for (const person of peopleByKey.values()) people.push(person);
  people.sort((a, b) => a.name.localeCompare(b.name));
  return people;
}

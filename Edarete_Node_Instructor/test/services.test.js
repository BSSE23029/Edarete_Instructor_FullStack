// Unit tests for the pure parts (no database, no HTTP): `npm test` (Node's built-in runner).
const test = require('node:test');
const assert = require('node:assert/strict');
const results = require('../src/services/results');
const { fromWire, toWire, statusOf } = require('../src/services/time');
const { kindOfName } = require('../src/services/kinds');

// a tiny course: one quiz component (best N-1) and one exam, two students
function book() {
  const marks = new Map([
    [11, new Map([[1, { obtained: 2 }], [2, { obtained: 10 }]])],
    [12, new Map([[1, { obtained: 8 }], [2, { obtained: 10 }]])],
    [13, new Map([[1, { obtained: 30, questionMarks: [{ questionId: 100, marks: 20 }, { questionId: 101, marks: 10 }] }], [2, { obtained: null }]])],
  ]);
  return {
    components: [
      { _id: 1, name: 'Quiz', graded: true, weightage: 40, policy: 'N-1', cloIds: [7] },
      { _id: 2, name: 'Mid exam', graded: true, weightage: 60, policy: 'N', cloIds: [8] },
    ],
    items: [
      { _id: 11, componentId: 1, kind: 'quiz', graded: true, totalMarks: 10, questions: [] },
      { _id: 12, componentId: 1, kind: 'quiz', graded: true, totalMarks: 10, questions: [] },
      { _id: 13, componentId: 2, kind: 'exam', graded: true, totalMarks: 50, questions: [
        { questionId: 100, maxMarks: 25, cloIds: [7] },
        { questionId: 101, maxMarks: 25, cloIds: [8] },
      ] },
    ],
    roster: [
      { enrollmentId: 1, name: 'A', regNum: 'R1' },
      { enrollmentId: 2, name: 'B', regNum: 'R2' },
    ],
    clos: [{ _id: 7, code: 'CLO1' }, { _id: 8, code: 'CLO2' }],
    marks,
  };
}

test('best N-1 drops the lowest quiz, components weigh by weightage', () => {
  // student 1: quizzes 20% and 80% -> best one 80%; mid 60% -> 0.4*80 + 0.6*60 = 68
  assert.equal(results.studentPercent(book(), 1), 68);
  // student 2: quizzes 100%; mid not marked -> only the quiz component counts
  assert.equal(results.studentPercent(book(), 2), 100);
});

test('ranking puts the best first', () => {
  const r = results.ranking(book());
  assert.deepEqual(r.map(x => [x.enrollmentId, x.rank]), [[2, 1], [1, 2]]);
});

test('CLO attainment adds question marks per CLO', () => {
  const att = results.attainment(book(), { marks: 50, students: 50 });
  const clo1 = att.find(c => c.clo._id === 7);
  // student 1, CLO1: quizzes (whole items, tagged with the quiz component's CLO1) 2+8 of 20,
  // plus Q100 20 of 25 -> 30 / 45 = 66.7%
  assert.equal(clo1.students.find(s => s.enrollmentId === 1).percent, 66.7);
  assert.equal(clo1.attained, true);
});

test('item statistics', () => {
  const s = results.itemStats({ totalMarks: 10 }, [2, 6, 10]);
  assert.equal(s.avg, 60);
  assert.equal(s.median, 60);
  assert.deepEqual(s.buckets, [0, 1, 0, 1, 1]);
});

test('grading preview gives every student a grade under both schemes', () => {
  const p = results.gradingPreview(book());
  assert.equal(p.cohort.n, 2);
  assert.equal(p.students[0].grades.absolute, 'A+'); // 100%
  assert.equal(p.students[1].grades.absolute, 'C+'); // 68%
  assert.ok(p.students.every(s => s.grades.relative_sigma));
});

test('Pakistan wall-clock times round-trip', () => {
  const d = fromWire('2026-12-09 14:00:00');
  assert.equal(d.toISOString(), '2026-12-09T09:00:00.000Z');
  assert.equal(toWire(d), '2026-12-09 14:00:00');
  assert.equal(fromWire(''), null);
  assert.equal(statusOf({ startTime: d, endTime: new Date(d.getTime() + 3600e3) }, new Date('2026-12-01')), 'upcoming');
});

test('kinds from component names', () => {
  assert.equal(kindOfName('Mid exam'), 'exam');
  assert.equal(kindOfName('Quiz'), 'quiz');
  assert.equal(kindOfName('Lab'), 'lab');
  assert.equal(kindOfName('Viva'), 'viva');
  assert.equal(kindOfName('Seminar'), 'other');
});

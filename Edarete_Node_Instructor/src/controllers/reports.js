// Results: the whole class (ranks, distribution, each closed item's spread, CLOs) and one student.
const { courseForUser, loadBook } = require('../services/book');
const results = require('../services/results');
const { iso } = require('../services/time');
const { notFound } = require('../services/errors');

// the closed graded items, oldest first
const closedItems = (book, now) => results.gradedItems(book).filter(i => i.endTime && new Date(i.endTime) < now);
const componentName = (book, item) => (book.components.find(c => c._id === item.componentId) || {}).name || 'Assessment';

// GET /api/teaching/report/class?course_id=
async function classReport(req, res, next) {
  try {
    const course = await courseForUser(req.user, req.query.course_id);
    const book = await loadBook(course);
    const now = new Date();
    const ranked = results.ranking(book);
    const values = ranked.map(r => r.percent).filter(v => v !== null);
    const clo = results.attainment(book);
    res.json({
      courseId: course._id,
      now: now.toISOString(),
      students: book.roster.length,
      overall: ranked.map(r => ({
        enrollmentId: r.enrollmentId,
        regNo: r.regNum,
        regNum: r.regNum,
        name: r.name,
        percent: r.percent,
        rank: r.rank,
        ...results.workCounts(book, r.enrollmentId, now),
      })),
      distribution: results.distribution(values),
      assessments: closedItems(book, now).map(item => {
        const markMap = book.marks.get(item._id) || new Map();
        const got = [...markMap.values()].map(m => m.obtained).filter(o => o !== null && o !== undefined);
        const submitted = [...markMap.values()].filter(m => m.submitted).length;
        return {
          subComponentId: item._id,
          componentId: item.componentId,
          componentName: componentName(book, item),
          kind: item.kind,
          name: item.name,
          endTime: iso(item.endTime),
          totalMarks: item.totalMarks,
          marked: got.length,
          submitted,
          ...results.itemStats(item, got),
        };
      }),
      clo: {
        clos: clo.map(c => ({
          cloId: c.clo._id,
          code: c.clo.code,
          label: c.clo.code,
          description: c.clo.description,
          level: c.clo.level,
          questions: c.questions,
          notCounted: c.notCounted,
          students: c.assessed,
          avgPercent: c.average,
          attained: c.met,
          attainedPercent: c.metShare,
        })),
        scored: clo.filter(c => c.assessed).length,
        met: clo.filter(c => c.attained).length,
      },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/teaching/report/student?course_id=&enrollment_id=
async function studentReport(req, res, next) {
  try {
    const course = await courseForUser(req.user, req.query.course_id);
    const book = await loadBook(course);
    const enrollmentId = Number(req.query.enrollment_id);
    const student = book.roster.find(s => s.enrollmentId === enrollmentId);
    if (!student) throw notFound('That student is not in this course.');
    const now = new Date();
    const ranked = results.ranking(book);
    const me = ranked.find(r => r.enrollmentId === enrollmentId);
    const clo = results.attainment(book);
    res.json({
      courseId: course._id,
      now: now.toISOString(),
      student: { enrollmentId, name: student.name, regNum: student.regNum },
      overall: { percent: me.percent, rank: me.rank, of: ranked.length },
      assessments: closedItems(book, now).map(item => {
        const m = (book.marks.get(item._id) || new Map()).get(enrollmentId);
        const obtained = m && m.obtained !== null && m.obtained !== undefined ? m.obtained : null;
        return {
          subComponentId: item._id,
          componentName: componentName(book, item),
          kind: item.kind,
          name: item.name,
          obtained,
          totalMarks: item.totalMarks,
          percent: obtained === null ? null : results.pct(obtained, item.totalMarks),
          status: obtained !== null ? 'marked' : m && m.submitted ? 'submitted' : 'missing',
        };
      }),
      clos: clo.map(c => {
        const s = c.students.find(x => x.enrollmentId === enrollmentId);
        return { cloId: c.clo._id, code: c.clo.code, percent: s.percent, met: s.met };
      }),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { classReport, studentReport };

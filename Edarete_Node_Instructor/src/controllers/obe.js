// OBE (outcome-based education): CLO attainment, the CLO list with Bloom levels and PLOs,
// and the course grades (preview, publish, undo).
const crypto = require('crypto');
const { outcomes } = require('../db/courses');
const { grades } = require('../db/work');
const { activity } = require('../db/activity');
const { withTransaction } = require('../db/mongo');
const { courseForUser, loadBook } = require('../services/book');
const results = require('../services/results');
const { badRequest, conflict } = require('../services/errors');
const { ploShape, domainOf } = require('./shapes');

const KPI = { marks: 50, students: 50 };
const showPct = v => ({ value: v, display: v === null ? '–' : `${v}%` });

// GET /api/obe/course/clo/attainment?course_id=
async function attainment(req, res, next) {
  try {
    const course = await courseForUser(req.user, req.query.course_id);
    const book = await loadBook(course);
    const list = results.attainment(book, KPI);
    res.json({
      course: { courseId: course._id, courseCode: course.courseCode },
      definition: { marksKpi: KPI.marks, studentKpi: KPI.students, marksKpiDisplay: `${KPI.marks}%`, studentKpiDisplay: `${KPI.students}%` },
      clos: list.map(c => ({
        cloId: c.clo._id,
        code: c.clo.code,
        assessments: c.items,
        classAverage: showPct(c.average),
        studentsAssessed: c.assessed,
        studentsMet: c.met,
        metShare: showPct(c.metShare),
        attained: c.attained,
        studentsMetDisplay: `${c.met} / ${c.assessed}`,
        attainedDisplay: c.assessed ? (c.attained ? 'Attained' : 'Not attained') : 'Not assessed yet',
      })),
      students: book.roster.map(s => ({
        enrollmentId: s.enrollmentId,
        regNo: s.regNum,
        regNum: s.regNum,
        name: s.name,
        inObe: true,
        clos: list.map(c => {
          const mine = c.students.find(x => x.enrollmentId === s.enrollmentId);
          return { cloId: c.clo._id, percent: showPct(mine.percent), met: mine.met };
        }),
      })),
      viewer: { isStaff: true },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/obe/course/outcomes?course_id=  each CLO with its Bloom level, PLOs and evidence
async function courseOutcomes(req, res, next) {
  try {
    const course = await courseForUser(req.user, req.query.course_id);
    const [book, plos] = await Promise.all([loadBook(course), outcomes.plos()]);
    const plosById = new Map(plos.map(p => [p._id, p]));
    const att = results.attainment(book, KPI);
    res.json({
      course: { courseId: course._id, courseCode: course.courseCode },
      clos: book.clos.map((clo, i) => {
        const a = att.find(x => x.clo._id === clo._id);
        return {
          cloId: clo._id,
          code: clo.code,
          name: `CLO-${i + 1}`,
          description: clo.description,
          bloom: { domain: clo.domain || domainOf(clo.level), level: clo.level },
          plos: (clo.ploIds || []).map(id => plosById.get(id)).filter(Boolean).map(ploShape),
          evidence: { questions: a.questions, activities: a.items, notCounted: a.notCounted },
        };
      }),
    });
  } catch (err) {
    next(err);
  }
}

// a fingerprint of one scheme's grades: if a mark changes, the fingerprint changes
const checksumOf = (courseId, scheme, students) =>
  crypto
    .createHash('sha1')
    .update(JSON.stringify([courseId, scheme, students.map(s => [s.enrollmentId, s.grades[scheme]])]))
    .digest('hex')
    .slice(0, 16);

async function previewOf(course) {
  const book = await loadBook(course);
  const preview = results.gradingPreview(book);
  const checksums = Object.fromEntries(results.SCHEMES.map(s => [s.key, checksumOf(course._id, s.key, preview.students)]));
  const publishBlockers = preview.cohort.n ? [] : ['No student has a result yet.'];
  return { book, preview, checksums, publishBlockers };
}

// POST /api/course/grading/preview { course_id, policies }  (saves nothing)
async function gradingPreview(req, res, next) {
  try {
    const course = await courseForUser(req.user, req.body.course_id);
    const { preview, checksums, publishBlockers } = await previewOf(course);
    res.json({
      course: { courseId: course._id, courseCode: course.courseCode },
      schemes: results.SCHEMES,
      gradeOrder: results.GRADE_ORDER,
      passFloor: results.PASS_FLOOR,
      ...preview,
      checksums,
      publishBlockers,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/obe/course/grading/publish { course_id, scheme, checksum, dryRun }
// Step 1 (dryRun, the default): the list of grade changes. Step 2 (dryRun: false): write them,
// in one transaction. The checksum must still match the preview the user looked at; if marks
// changed since, 409 asks for a fresh preview. The reply's `revert` undoes the publish.
async function gradingPublish(req, res, next) {
  try {
    const dryRun = req.body.dryRun !== false;
    const course = await courseForUser(req.user, req.body.course_id, { needOwner: true });
    const scheme = req.body.scheme;
    if (!results.SCHEMES.some(s => s.key === scheme)) throw badRequest('Pick a grading scheme.');
    const { preview, checksums, publishBlockers } = await previewOf(course);
    if (publishBlockers.length) throw conflict(publishBlockers[0]);
    if (req.body.checksum && req.body.checksum !== checksums[scheme])
      throw conflict('The marks changed since this preview. Preview the grades again.');

    const existing = new Map((await grades.ofCourse(course._id)).map(g => [g.enrollmentId, g.grade]));
    const diff = preview.students.map(s => {
      const before = existing.get(s.enrollmentId) ?? null;
      const after = s.grades[scheme];
      return {
        enrollmentId: s.enrollmentId,
        regNum: s.regNum,
        name: s.name,
        percentDisplay: s.percentDisplay,
        before,
        after,
        action: before === after ? 'unchanged' : 'set',
      };
    });
    const toWrite = diff.filter(d => d.action === 'set');
    if (!dryRun && toWrite.length) {
      await withTransaction(async session => {
        await grades.setMany(course._id, toWrite.map(d => ({ enrollmentId: d.enrollmentId, grade: d.after })), { scheme, publishedBy: req.user._id }, session);
        await activity.log(req.user._id, 'grades.publish', { courseId: course._id, scheme, written: toWrite.length }, session);
      });
    }
    res.json({
      dryRun,
      published: !dryRun,
      written: dryRun ? 0 : toWrite.length,
      wouldWrite: toWrite.length,
      unchanged: diff.length - toWrite.length,
      diff,
      revert: { course_id: course._id, rows: toWrite.map(d => ({ enrollmentId: d.enrollmentId, grade: d.before })) },
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/obe/course/grading/revert { course_id, rows: [{ enrollmentId, grade|null }] }
async function gradingRevert(req, res, next) {
  try {
    const course = await courseForUser(req.user, req.body.course_id, { needOwner: true });
    const rows = Array.isArray(req.body.rows) ? req.body.rows : [];
    if (!rows.length) throw badRequest('Nothing to undo.');
    const bad = rows.find(r => r.grade !== null && !results.GRADE_ORDER.includes(r.grade));
    if (bad) throw badRequest(`"${bad.grade}" is not a grade.`);
    await withTransaction(async session => {
      await grades.setMany(course._id, rows, { scheme: 'revert', publishedBy: req.user._id }, session);
      await activity.log(req.user._id, 'grades.revert', { courseId: course._id, rows: rows.length }, session);
    });
    res.json({ reverted: rows.length });
  } catch (err) {
    next(err);
  }
}

module.exports = { attainment, courseOutcomes, gradingPreview, gradingPublish, gradingRevert };

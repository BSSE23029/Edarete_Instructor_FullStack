// The teaching screens: Home (every course at a glance), one item, the CLO list, the weekly
// timetable, adding lectures, and the Bloom verb dictionary.
const { courses, outcomes, roster } = require('../db/courses');
const { components, items, marks } = require('../db/work');
const { activity } = require('../db/activity');
const { withTransaction } = require('../db/mongo');
const { courseForUser, itemForUser, loadBook } = require('../services/book');
const results = require('../services/results');
const { fromWire, iso, statusOf } = require('../services/time');
const { badRequest } = require('../services/errors');
const { cloShape, itemShape } = require('./shapes');

// GET /api/teaching/home[?course_ids=1,2]  every course I teach, with its work and result
async function home(req, res, next) {
  try {
    let list = await courses.listForStaff(req.user._id);
    if (req.query.course_ids) {
      const wanted = String(req.query.course_ids).split(',').map(Number);
      list = list.filter(c => wanted.includes(c._id));
    }
    // one book per course, loaded in parallel
    const books = await Promise.all(list.map(loadBook));
    res.json({
      now: new Date().toISOString(),
      coursesTaught: list.length,
      courses: books.map(book => ({
        courseId: book.course._id,
        courseCode: book.course.courseCode,
        courseName: book.course.courseName,
        creditHours: book.course.creditHours,
        color: book.course.color,
        students: book.roster.length,
        components: book.components
          .filter(c => c.kind !== 'lecture')
          .map(c => ({
            componentId: c._id,
            name: c.name,
            kind: c.kind,
            graded: c.graded,
            weightage: c.weightage,
            policy: c.policy,
            color: c.color || null,
            cloIds: c.cloIds || [],
          })),
        assessments: book.items.map(i => itemShape(i, book.marks.get(i._id))),
        classResult: results.classResult(book),
      })),
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/teaching/item?course_id=&sub_component_id=  one item, student by student
async function item(req, res, next) {
  try {
    const { item: it, course } = await itemForUser(req.user, req.query.sub_component_id);
    if (req.query.course_id && Number(req.query.course_id) !== course._id) throw badRequest('That item is in another course.');
    const now = new Date();
    const [people, markRows, clos] = await Promise.all([
      roster.ofCourse(course._id),
      marks.ofItem(it._id),
      outcomes.closOfCourse(course._id),
    ]);
    const byStudent = new Map(markRows.map(m => [m.enrollmentId, m]));
    // the CLOs this item's questions are tagged with
    const tagged = new Set((it.questions || []).flatMap(q => q.cloIds || []).map(Number));
    const labels = clos.filter(c => tagged.has(c._id)).map(c => ({ label: c.code }));

    const rows = people.map(s => {
      const m = byStudent.get(s.enrollmentId);
      const obtained = m && m.obtained !== null && m.obtained !== undefined ? m.obtained : null;
      return {
        enrollmentId: s.enrollmentId,
        regNo: s.regNum,
        regNum: s.regNum,
        name: s.name,
        mark: obtained === null ? null : { obtained },
        clos: it.kind === 'lecture' ? [] : labels,
        // 'submitted' | 'not_started' (the staging API's names; the app counts anything but
        // 'not_started' as handed in)
        submission: { state: m && m.submitted ? 'submitted' : 'not_started' },
      };
    });
    const submitted = rows.filter(r => r.submission.state === 'submitted').length;
    const graded = rows.filter(r => r.mark).length;
    res.json({
      courseId: course._id,
      now: now.toISOString(),
      item: {
        subComponentId: it._id,
        componentId: it.componentId,
        name: it.name,
        kind: it.kind,
        graded: it.graded,
        totalMarks: it.totalMarks,
        startTime: iso(it.startTime),
        endTime: iso(it.endTime),
        status: statusOf(it, now),
      },
      summary: {
        students: rows.length,
        submitted,
        graded,
        notGraded: rows.filter(r => r.submission.state === 'submitted' && !r.mark).length,
      },
      students: rows,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/teaching/course/clos?course_id=  the course's CLOs with their PLOs
async function clos(req, res, next) {
  try {
    const course = await courseForUser(req.user, req.query.course_id);
    const [list, plos] = await Promise.all([outcomes.closOfCourse(course._id), outcomes.plos()]);
    const plosById = new Map(plos.map(p => [p._id, p]));
    res.json({
      courseId: course._id,
      plos: plos.map(p => ({ ploId: p._id, code: p.code, name: p.name })),
      clos: list.map(c => cloShape(c, plosById)),
      may: { add: false, edit: false, remove: false, map: true },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/teaching/timetable?course_id=  the course's weekly slots
async function timetable(req, res, next) {
  try {
    const course = await courseForUser(req.user, req.query.course_id);
    res.json({
      courseId: course._id,
      enabled: true,
      slots: (course.slots || []).map(s => ({ scheduleId: s.scheduleId, day: s.day, start: s.start, end: s.end, lectures: 1 })),
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/teaching/lectures { course_id, sessions: [{ start, end }], visible }
// Makes one lecture per session, numbered on from the course's last lecture. A session that
// starts at the same moment as an existing lecture is skipped. All are saved together.
async function addLectures(req, res, next) {
  try {
    const course = await courseForUser(req.user, req.body.course_id, { needOwner: true });
    const sessions = Array.isArray(req.body.sessions) ? req.body.sessions : [];
    if (!sessions.length) throw badRequest('Add at least one lecture.');
    if (sessions.length > 120) throw badRequest('At most 120 lectures at a time.');

    // the app sends Pakistan wall-clock times: '2026-12-09 14:00'
    const parsed = sessions.map(s => ({ start: fromWire(s.start), end: fromWire(s.end), raw: s }));
    for (const p of parsed) {
      if (!p.start || !p.end) throw badRequest('Each lecture needs a start and an end time.');
      if (p.end <= p.start) throw badRequest('A lecture must end after it starts.');
    }
    const earliest = new Date(Math.min(...parsed.map(p => p.start.getTime())));
    const [lectureComp, existing, count] = await Promise.all([
      components.lectureOf(course._id),
      items.lecturesFrom(course._id, earliest),
      items.countLectures(course._id),
    ]);
    const taken = new Set(existing.map(e => e.startTime.getTime()));
    const skipped = [];
    const fresh = [];
    for (const p of parsed) {
      if (taken.has(p.start.getTime())) skipped.push({ start: p.raw.start, reason: 'A lecture already starts then.' });
      else {
        taken.add(p.start.getTime());
        fresh.push(p);
      }
    }
    fresh.sort((a, b) => a.start - b.start);

    const created = await withTransaction(async session => {
      const out = [];
      let n = count;
      for (const p of fresh) {
        n += 1;
        const doc = await items.insert(
          {
            courseId: course._id,
            componentId: lectureComp._id,
            kind: 'lecture',
            name: `Lecture ${n}`,
            graded: false,
            totalMarks: 0,
            weightage: null,
            startTime: p.start,
            endTime: p.end,
            isPublic: req.body.visible !== false,
            questions: [],
          },
          session,
        );
        out.push({ subComponentId: doc._id, name: doc.name, start: p.raw.start, end: p.raw.end, attendanceRows: 0 });
      }
      await activity.log(req.user._id, 'lectures.add', { courseId: course._id, count: out.length }, session);
      return out;
    });
    res.status(201).json({ courseId: course._id, created, skipped });
  } catch (err) {
    next(err);
  }
}

// GET /api/teaching/suggest?course_id=  Bloom's verbs per level, for writing questions
const BLOOM = {
  C1: ['define', 'list', 'name', 'state', 'recall', 'identify'],
  C2: ['explain', 'describe', 'summarise', 'compare', 'classify'],
  C3: ['apply', 'use', 'implement', 'write', 'solve', 'build', 'compute'],
  C4: ['analyse', 'debug', 'differentiate', 'examine', 'trace'],
  C5: ['evaluate', 'justify', 'critique', 'assess', 'argue'],
  C6: ['design', 'create', 'develop', 'propose', 'plan'],
  P3: ['set up', 'run', 'configure', 'follow'],
  P4: ['implement', 'assemble', 'integrate', 'test'],
  A3: ['present', 'defend', 'justify', 'discuss'],
};
async function suggest(req, res, next) {
  try {
    const course = await courseForUser(req.user, req.query.course_id);
    const list = await outcomes.closOfCourse(course._id);
    res.json({
      courseId: course._id,
      threshold: 50,
      clos: list.map(c => ({ cloid: c._id, level: c.level })),
      dictionaryVersion: 'edarete-node-1',
      dictionary: { levels: BLOOM },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { home, item, clos, timetable, addLectures, suggest };

// Marking: the mark sheet of one item, saving marks, and the photo / comment on a student's work.
const { roster } = require('../db/courses');
const { marks } = require('../db/work');
const { activity } = require('../db/activity');
const { withTransaction } = require('../db/mongo');
const { itemForUser } = require('../services/book');
const { toWire } = require('../services/time');
const { badRequest, notFound } = require('../services/errors');
const { removeUpload } = require('../middleware/upload');

// GET /api/marking/subcomponent?subComponentId=  the sheet: questions, students, saved marks
async function sheet(req, res, next) {
  try {
    const { item, course } = await itemForUser(req.user, req.query.subComponentId);
    const [people, rows] = await Promise.all([roster.ofCourse(course._id), marks.ofItem(item._id)]);
    const byStudent = new Map(rows.map(m => [m.enrollmentId, m]));
    res.json({
      subcomponent: {
        subComponentId: item._id,
        name: item.name,
        courseCode: course.courseCode,
        totalMarks: item.totalMarks,
        endTime: item.endTime,
        questions: (item.questions || []).map(q => ({ questionId: q.questionId, questionNum: q.questionNum, maxMarks: q.maxMarks })),
      },
      students: people.map(s => {
        const m = byStudent.get(s.enrollmentId) || {};
        const row = {
          enrollmentId: s.enrollmentId,
          studentName: s.name,
          regNum: s.regNum,
          gradebook: { obtained: m.obtained ?? null },
          questionMarks: m.questionMarks || [],
          work: { comment: (m.work && m.work.comment) || '', photoUrl: (m.work && m.work.photoUrl) || null },
        };
        if (m.submitted) row.submission = { submittedAt: toWire(m.submittedAt) };
        return row;
      }),
    });
  } catch (err) {
    next(err);
  }
}

const isBlank = v => v === null || v === undefined || v === '';

// One row of the save request -> { row } to save, or { reason } why it was skipped.
function checkRow(raw, item, enrolled) {
  const enrollmentId = Number(raw.enrollmentId);
  if (!enrolled.has(enrollmentId)) return { reason: `Student ${raw.enrollmentId} is not in this course.` };
  const total = Number(item.totalMarks);
  let obtained = isBlank(raw.obtained) ? null : Number(raw.obtained);
  if (obtained !== null && (!Number.isFinite(obtained) || obtained < 0 || obtained > total))
    return { reason: `${enrolled.get(enrollmentId)}: the mark must be between 0 and ${total}.` };

  const questions = item.questions || [];
  let questionMarks = [];
  if (questions.length && Array.isArray(raw.questions)) {
    const maxOf = new Map(questions.map(q => [q.questionId, Number(q.maxMarks)]));
    for (const q of raw.questions) {
      const max = maxOf.get(Number(q.questionId));
      const value = Number(q.obtained);
      if (max === undefined) return { reason: `${enrolled.get(enrollmentId)}: question ${q.questionId} is not in this item.` };
      if (!Number.isFinite(value) || value < 0 || value > max)
        return { reason: `${enrolled.get(enrollmentId)}: a question mark must be between 0 and ${max}.` };
      questionMarks.push({ questionId: Number(q.questionId), marks: value });
    }
    // the total is the sum of the question marks
    if (questionMarks.length) obtained = Math.round(questionMarks.reduce((s, q) => s + q.marks, 0) * 100) / 100;
  }
  if (obtained === null) questionMarks = [];
  return { row: { enrollmentId, obtained, questionMarks } };
}

// POST /api/marking/savemarks { subComponentId, outOf, marks: [{ enrollmentId, obtained, questions? }] }
// Every valid row is written in ONE transaction (all saved or none); an invalid row is skipped
// and reported back with the reason, so one typo does not lose the rest of the sheet.
async function saveMarks(req, res, next) {
  try {
    const { item, course } = await itemForUser(req.user, req.body.subComponentId, { needOwner: true });
    if (!item.graded || item.kind === 'lecture') throw badRequest('This item is not marked.');
    if (!Array.isArray(req.body.marks) || !req.body.marks.length) throw badRequest('There are no marks to save.');

    const people = await roster.ofCourse(course._id);
    const enrolled = new Map(people.map(p => [p.enrollmentId, p.name]));
    const rows = [];
    const skipped = [];
    for (const raw of req.body.marks) {
      const checked = checkRow(raw, item, enrolled);
      if (checked.row) rows.push(checked.row);
      else skipped.push({ enrollmentId: raw.enrollmentId, reason: checked.reason });
    }
    if (rows.length) {
      await withTransaction(async session => {
        await marks.saveMany(item._id, rows, session);
        await activity.log(req.user._id, 'marks.save', { subComponentId: item._id, rows: rows.length }, session);
      });
    }
    const n = rows.length;
    res.json({ message: n === 1 ? "Saved 1 student's marks." : `Saved ${n} students' marks.`, saved: n, skipped });
  } catch (err) {
    next(err);
  }
}

// POST /api/uploads  (multipart/form-data, field "photo")  -> 201 { url, fileName, size, mimeType }
// Step 1 of 2: the file only. Step 2 saves its url on the work (saveWork). Lecture 22.
function uploaded(req, res, next) {
  if (!req.file) return next(badRequest('No photo was sent.'));
  res.status(201).json({
    url: `/uploads/${req.file.filename}`,
    fileName: req.file.filename,
    size: req.file.size,
    mimeType: req.file.mimetype,
  });
}

// PUT /api/marking/work/:subComponentId/:enrollmentId { comment?, photoUrl? }
// Step 2: keep the photo's url (and/or a comment) on this student's work. A replaced photo's
// old file is deleted from disk so no orphan is left behind.
async function saveWork(req, res, next) {
  try {
    const { subComponentId, enrollmentId } = req.params; // from the path: /work/56/3001
    const { item, course } = await itemForUser(req.user, subComponentId, { needOwner: true });
    const people = await roster.ofCourse(course._id);
    if (!people.some(p => p.enrollmentId === Number(enrollmentId))) throw notFound('That student is not in this course.');

    const work = {};
    if (req.body.comment !== undefined) {
      if (String(req.body.comment).length > 2000) throw badRequest('The comment is too long (2000 characters at most).');
      work.comment = String(req.body.comment);
    }
    if (req.body.photoUrl !== undefined) {
      const url = req.body.photoUrl;
      if (url !== null && !/^\/uploads\/[\w.-]+$/.test(String(url))) throw badRequest('That is not an uploaded photo.');
      work.photoUrl = url;
    }
    if (!Object.keys(work).length) throw badRequest('Send a comment or a photoUrl.');

    const before = await marks.find(item._id, enrollmentId);
    await marks.setWork(item._id, enrollmentId, work);
    const oldUrl = before && before.work && before.work.photoUrl;
    if (work.photoUrl !== undefined && oldUrl && oldUrl !== work.photoUrl) await removeUpload(oldUrl);
    res.json({ work: { comment: work.comment ?? (before && before.work && before.work.comment) ?? '', photoUrl: work.photoUrl ?? oldUrl ?? null } });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/marking/work/:subComponentId/:enrollmentId/photo  -> 204, and the file is unlinked
async function removeWorkPhoto(req, res, next) {
  try {
    const { subComponentId, enrollmentId } = req.params;
    const { item } = await itemForUser(req.user, subComponentId, { needOwner: true });
    const before = await marks.find(item._id, enrollmentId);
    const url = before && before.work && before.work.photoUrl;
    if (!url) throw notFound('This work has no photo.');
    await marks.setWork(item._id, enrollmentId, { photoUrl: null });
    await removeUpload(url);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

module.exports = { sheet, saveMarks, uploaded, saveWork, removeWorkPhoto };

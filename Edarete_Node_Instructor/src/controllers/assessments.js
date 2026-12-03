// Assessments ("subcomponents"): create, read for edit / copy, save changes, delete, and
// re-tag their questions' CLOs. The wizard sends the Edarete "bundle" format
// (subcomponent_* fields, advanced_* settings, and the questions as a JSON string).
const { outcomes } = require('../db/courses');
const { components, items, marks } = require('../db/work');
const { activity } = require('../db/activity');
const { withTransaction } = require('../db/mongo');
const { courseForUser, itemForUser } = require('../services/book');
const { fromWire, toWire } = require('../services/time');
const { badRequest, conflict } = require('../services/errors');
const { removeUpload } = require('../middleware/upload');

// the keys that are stored as the item's own fields; every other key is kept in `bundle`
const OWN = new Set([
  'courseId',
  'componentId',
  'subcomponent_subComponentNum',
  'subcomponent_totalMarks',
  'subcomponent_weightage',
  'subcomponent_startTime',
  'subcomponent_endTime',
  'subcomponent_date',
  'questions',
  'actionPerformerURDD',
]);

const QUESTION_TYPES = ['mcq', 'textfield', 'code', 'file'];

// The questions string -> stored questions. Kept ids stay (an edit); new questions get ids.
async function questionsOf(text, cloIds, keepIds, session) {
  let list;
  try {
    list = typeof text === 'string' ? JSON.parse(text || '[]') : text || [];
  } catch (e) {
    throw badRequest('The questions are not valid JSON.');
  }
  if (!Array.isArray(list)) throw badRequest('The questions must be a list.');
  const out = [];
  for (let i = 0; i < list.length; i++) {
    const q = list[i];
    const maxMarks = Number(q.questionMarks);
    if (!Number.isFinite(maxMarks) || maxMarks < 0) throw badRequest(`Question ${i + 1} needs its marks.`);
    const tags = (Array.isArray(q.cloid) ? q.cloid : q.cloid === undefined || q.cloid === null ? [] : [q.cloid]).map(Number);
    if (tags.some(id => !cloIds.has(id))) throw badRequest(`Question ${i + 1} has a CLO that is not in this course.`);
    const id = keepIds && q.id !== undefined && keepIds.has(Number(q.id)) ? Number(q.id) : await items.nextQuestionId(session);
    out.push({
      questionId: id,
      questionNum: String(i + 1),
      maxMarks,
      cloIds: tags,
      qType: QUESTION_TYPES.includes(q.qType) ? q.qType : 'textfield',
      codeContent: typeof q.codeContent === 'string' ? q.codeContent : JSON.stringify(q.codeContent || {}),
      duration: String(q.duration || ''),
      inObe: q.inObe !== false && q.inObe !== 'false',
      ...(q.options ? { options: q.options } : {}),
      ...(q.modelAnswer !== undefined ? { modelAnswer: q.modelAnswer } : {}),
      ...(q.answerLines !== undefined ? { answerLines: q.answerLines } : {}),
    });
  }
  return out;
}

// Body -> the item's fields, checked. `current` = the saved item when editing.
async function itemFields(body, course, current, session) {
  const component = await components.findById(body.componentId);
  if (!component || component.courseId !== course._id) throw badRequest('Pick a component of this course.');
  if (!component.graded) throw badRequest(`${component.name} is not graded; pick a graded component.`);

  const name = String(body.subcomponent_subComponentNum || '').trim();
  if (!name) throw badRequest('Give the assessment a name.');
  const totalMarks = Number(body.subcomponent_totalMarks);
  if (!Number.isFinite(totalMarks) || totalMarks <= 0) throw badRequest('Total marks must be more than 0.');
  let weightage = null;
  if (body.subcomponent_weightage !== '' && body.subcomponent_weightage !== undefined && body.subcomponent_weightage !== null) {
    weightage = Number(body.subcomponent_weightage);
    if (!Number.isFinite(weightage) || weightage < 0 || weightage > 100) throw badRequest('The weightage must be between 0 and 100.');
  }
  const startTime = fromWire(body.subcomponent_startTime);
  if (!startTime) throw badRequest('Pick when the assessment opens.');
  const endTime = fromWire(body.subcomponent_endTime);
  if (endTime && endTime <= startTime) throw badRequest('It must close after it opens.');

  const cloIds = new Set((await outcomes.closOfCourse(course._id)).map(c => c._id));
  const keep = current ? new Set((current.questions || []).map(q => q.questionId)) : null;
  const questions = await questionsOf(body.questions, cloIds, keep, session);
  if (questions.length) {
    const sum = questions.reduce((s, q) => s + q.maxMarks, 0);
    if (Math.abs(sum - totalMarks) > 0.001) throw badRequest(`The questions add up to ${sum}, but the total is ${totalMarks}.`);
  }

  // everything else (advanced_*, github_*, visibility, ...) is kept as sent, for edit / copy
  const bundle = {};
  for (const [k, v] of Object.entries(body)) if (!OWN.has(k)) bundle[k] = v;
  const lateUntil = bundle.advanced_allowLateSubmission ? fromWire(bundle.advanced_lateSubmissionUntil) : null;

  return {
    courseId: course._id,
    componentId: component._id,
    kind: component.kind,
    name,
    graded: true,
    totalMarks,
    weightage,
    startTime,
    endTime,
    lateUntil,
    isPublic: bundle.subcomponent_isPublic !== false,
    questions,
    bundle,
  };
}

// POST /api/AddSubcomponentBundle  -> 201 { subComponentId }
async function create(req, res, next) {
  try {
    const course = await courseForUser(req.user, req.body.courseId, { needOwner: true });
    const fields = await itemFields(req.body, course, null);
    const doc = await items.insert(fields); // a name already used in the course -> 11000 -> 409
    await activity.log(req.user._id, 'assessment.add', { courseId: course._id, subComponentId: doc._id });
    res.status(201).json({ subComponentId: doc._id, message: `${doc.name} created.` });
  } catch (err) {
    next(err);
  }
}

// The saved item in the bundle format (what the wizard reads to edit or copy it).
function bundleRecord(item) {
  return {
    ...(item.bundle || {}),
    courseId: item.courseId,
    componentId: item.componentId,
    subComponentId: item._id,
    subcomponent_subComponentNum: item.name,
    subcomponent_totalMarks: String(item.totalMarks),
    subcomponent_weightage: item.weightage === null || item.weightage === undefined ? '' : String(item.weightage),
    subcomponent_startTime: toWire(item.startTime),
    subcomponent_endTime: toWire(item.endTime),
    subcomponent_isPublic: item.isPublic !== false,
    questions: JSON.stringify(
      (item.questions || []).map(q => ({
        id: q.questionId,
        qType: q.qType,
        codeContent: q.codeContent,
        questionMarks: String(q.maxMarks),
        duration: q.duration,
        questionNum: q.questionNum,
        cloid: (q.cloIds || []).map(String),
        inObe: q.inObe,
        ...(q.options ? { options: q.options } : {}),
        ...(q.modelAnswer !== undefined ? { modelAnswer: q.modelAnswer } : {}),
        ...(q.answerLines !== undefined ? { answerLines: q.answerLines } : {}),
      })),
    ),
  };
}

// GET /api/SubcomponentBundleEdit?id=  -> [record]
async function read(req, res, next) {
  try {
    const { item } = await itemForUser(req.user, req.query.id);
    res.json([bundleRecord(item)]);
  } catch (err) {
    next(err);
  }
}

// PUT /api/SubcomponentBundleEdit?id=  save changes. Removed questions take their marks with
// them; the item and the marks change in ONE transaction.
async function update(req, res, next) {
  try {
    const { item, course } = await itemForUser(req.user, req.query.id, { needOwner: true });
    const saved = await marks.ofItem(item._id);
    await withTransaction(async session => {
      const fields = await itemFields(req.body, course, item, session);
      const over = saved.filter(m => m.obtained !== null && m.obtained !== undefined && m.obtained > fields.totalMarks);
      if (over.length) throw conflict(`${over.length} saved mark(s) are above the new total of ${fields.totalMarks}. Change those marks first.`);
      const kept = new Set(fields.questions.map(q => q.questionId));
      const gone = (item.questions || []).map(q => q.questionId).filter(id => !kept.has(id));
      await items.update(item._id, fields, session);
      if (gone.length) await marks.dropQuestions(item._id, gone, session);
      await activity.log(req.user._id, 'assessment.update', { subComponentId: item._id, removedQuestions: gone.length }, session);
    });
    res.json({ subComponentId: item._id, message: 'Saved.' });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/crud/subcomponents?id=  the item and all its marks (one transaction), then
// the photos of its work are removed from disk.  -> 204
async function remove(req, res, next) {
  try {
    const { item } = await itemForUser(req.user, req.query.id, { needOwner: true });
    const saved = await marks.ofItem(item._id);
    await withTransaction(async session => {
      await marks.removeOfItem(item._id, session);
      await items.remove(item._id, session);
      await activity.log(req.user._id, 'assessment.delete', { subComponentId: item._id, name: item.name }, session);
    });
    await Promise.all(saved.filter(m => m.work && m.work.photoUrl).map(m => removeUpload(m.work.photoUrl)));
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

// POST /api/obe/activity/clos { sub_component_id, questions: [{ question_id, cloIds }], dryRun }
// dryRun (the default) only reports the change; dryRun: false saves it. The reply carries a
// `revert` body that puts the old tags back (the app's Undo).
async function retag(req, res, next) {
  try {
    const dryRun = req.body.dryRun !== false;
    const { item, course } = await itemForUser(req.user, req.body.sub_component_id, { needOwner: !dryRun });
    const clos = await outcomes.closOfCourse(course._id);
    const codeOf = new Map(clos.map(c => [c._id, c.code]));
    const want = new Map((req.body.questions || []).map(q => [Number(q.question_id), (q.cloIds || []).map(Number)]));
    for (const [qid, ids] of want) {
      if (!(item.questions || []).some(q => q.questionId === qid)) throw badRequest(`Question ${qid} is not in this item.`);
      if (ids.some(id => !codeOf.has(id))) throw badRequest('A picked CLO is not in this course.');
    }
    const tag = ids => ({ cloIds: ids, clos: ids.map(id => ({ cloId: id, cloCode: codeOf.get(id) })) });
    const questions = (item.questions || []).map((q, i) => {
      const before = (q.cloIds || []).map(Number);
      const after = want.has(q.questionId) ? want.get(q.questionId) : before;
      const same = before.length === after.length && before.every((v, j) => v === after[j]);
      return { questionId: q.questionId, label: `Q${i + 1}`, before: tag(before), after: tag(after), changed: !same };
    });
    const changed = questions.some(q => q.changed);
    if (!dryRun && changed) {
      const retagged = (item.questions || []).map(q => (want.has(q.questionId) ? { ...q, cloIds: want.get(q.questionId) } : q));
      await items.update(item._id, { questions: retagged });
      await activity.log(req.user._id, 'assessment.retag', { subComponentId: item._id });
    }
    res.json({
      dryRun,
      changed,
      written: !dryRun && changed,
      questions,
      revert: { sub_component_id: item._id, questions: questions.map(q => ({ question_id: q.questionId, cloIds: q.before.cloIds })) },
      warnings: questions.filter(q => !q.after.cloIds.length).map(q => `${q.label} has no CLO, so it does not count toward OBE.`),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { create, read, update, remove, retag };

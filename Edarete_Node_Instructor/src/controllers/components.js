// Components: the groups a course's work is weighed in (Assignment 15%, Quiz 15%, ...).
const { outcomes } = require('../db/courses');
const { components, items } = require('../db/work');
const { activity } = require('../db/activity');
const { courseForUser } = require('../services/book');
const { kindOfName, gradedForKind } = require('../services/kinds');
const { badRequest, conflict, notFound } = require('../services/errors');

// 'N' = every item counts; 'N-2' = the best N-2 count (the lowest 2 are dropped)
const POLICY = /^N(-[1-9]\d?)?$/;

// The checked fields of a component, from a POST / PUT body. Throws 400 on bad input.
async function fieldsOf(body, courseId) {
  const name = String(body.name || '').trim();
  if (!name) throw badRequest('Give the component a name.');
  if (name.length > 60) throw badRequest('The name is too long (60 characters at most).');
  const kind = kindOfName(name);
  const fixed = gradedForKind(kind);
  const graded = fixed === null ? body.graded !== false : fixed;

  let weightage = 0;
  let policy = null;
  let cloIds = [];
  if (graded) {
    weightage = Number(body.weightage);
    if (!Number.isFinite(weightage) || weightage < 0 || weightage > 100) throw badRequest('The weightage must be between 0 and 100.');
    policy = body.policy || 'N';
    if (!POLICY.test(policy)) throw badRequest('The policy must be "N" (all count) or "N-k" (best N-k).');
    const known = new Set((await outcomes.closOfCourse(courseId)).map(c => c._id));
    cloIds = (Array.isArray(body.cloIds) ? body.cloIds : []).map(Number);
    if (cloIds.some(id => !known.has(id))) throw badRequest('A picked CLO is not in this course.');
  }
  let color = null;
  if (body.color) {
    if (!/^#[0-9a-f]{6}$/i.test(String(body.color))) throw badRequest('The colour must look like #3366FF.');
    color = String(body.color);
  }
  return { name, kind, graded, weightage, policy, cloIds, color };
}

// the component, if it belongs to a course the user teaches
async function componentForUser(user, componentId) {
  const comp = await components.findById(componentId);
  if (!comp) throw notFound('No such component.');
  await courseForUser(user, comp.courseId, { needOwner: true });
  return comp;
}

// POST /api/teaching/component { course_id, name, graded, weightage, policy, color?, cloIds }
async function add(req, res, next) {
  try {
    const course = await courseForUser(req.user, req.body.course_id, { needOwner: true });
    const fields = await fieldsOf(req.body, course._id);
    const doc = await components.insert({ courseId: course._id, ...fields }); // duplicate name -> 409
    await activity.log(req.user._id, 'component.add', { courseId: course._id, componentId: doc._id });
    res.status(201).json({ componentId: doc._id, message: `${doc.name} added.` });
  } catch (err) {
    next(err);
  }
}

// PUT /api/teaching/component/update { component_id, ...the same fields }
async function update(req, res, next) {
  try {
    const comp = await componentForUser(req.user, req.body.component_id);
    const fields = await fieldsOf(req.body, comp.courseId);
    const used = await items.countInComponent(comp._id);
    if (used && fields.graded !== comp.graded) throw conflict('Graded cannot change while the component has items.');
    await components.update(comp._id, fields);
    await activity.log(req.user._id, 'component.update', { componentId: comp._id });
    res.json({ componentId: comp._id, message: 'Saved.' });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/teaching/component/delete?component_id=  only an empty component -> 204
async function remove(req, res, next) {
  try {
    const comp = await componentForUser(req.user, req.query.component_id);
    const used = await items.countInComponent(comp._id);
    if (used) throw conflict(`${comp.name} still has ${used} item${used === 1 ? '' : 's'}; delete those first.`);
    await components.remove(comp._id);
    await activity.log(req.user._id, 'component.delete', { componentId: comp._id });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

module.exports = { add, update, remove };

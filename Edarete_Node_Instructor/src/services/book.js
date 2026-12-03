// Loading a course's data, and checking who may see it.
const { courses, outcomes, roster } = require('../db/courses');
const { components, items, marks } = require('../db/work');
const { forbidden, notFound, badRequest } = require('./errors');

// The course, if the signed-in user is one of its staff; otherwise 404 / 403.
// Only instructors use this app, so writes need the Instructor appointment (`needOwner`).
async function courseForUser(user, courseId, { needOwner = false } = {}) {
  const id = Number(courseId);
  if (!Number.isInteger(id) || id <= 0) throw badRequest('A course_id is needed.');
  const course = await courses.findById(id);
  if (!course) throw notFound('No such course.');
  const me = (course.staff || []).find(s => s.userId === user._id);
  if (!me) throw forbidden('You are not on the staff of this course.');
  if (needOwner && me.role !== 'Instructor') throw forbidden('Only the course instructor may do this.');
  return course;
}

// The item (assessment or lecture) and its course, with the same check.
async function itemForUser(user, subComponentId, options) {
  const id = Number(subComponentId);
  if (!Number.isInteger(id) || id <= 0) throw badRequest('An assessment id is needed.');
  const item = await items.findById(id);
  if (!item) throw notFound('No such assessment.');
  const course = await courseForUser(user, item.courseId, options);
  return { item, course };
}

// Everything the calculations need about one course (services/results.js "book").
// The five reads do not depend on each other, so they run at the same time: Promise.all
// waits for all of them (and fails if any one fails).
async function loadBook(course) {
  const [comps, list, people, clos] = await Promise.all([
    components.ofCourse(course._id),
    items.ofCourse(course._id),
    roster.ofCourse(course._id),
    outcomes.closOfCourse(course._id),
  ]);
  const markRows = await marks.ofItems(list.map(i => i._id));
  const byItem = new Map();
  for (const m of markRows) {
    if (!byItem.has(m.subComponentId)) byItem.set(m.subComponentId, new Map());
    byItem.get(m.subComponentId).set(m.enrollmentId, m);
  }
  return { course, components: comps, items: list, roster: people, clos, marks: byItem };
}

module.exports = { courseForUser, itemForUser, loadBook };

// The course itself: its outline, and its staff (appointing TAs / Lab Engineers, their grants).
const { courses, outcomes } = require('../db/courses');
const { components } = require('../db/work');
const { users } = require('../db/users');
const { activity } = require('../db/activity');
const { withTransaction } = require('../db/mongo');
const { courseForUser } = require('../services/book');
const { badRequest, conflict, notFound } = require('../services/errors');
const { fullName } = require('./shapes');

// GET /api/course/outline?course_id=
async function outline(req, res, next) {
  try {
    const course = await courseForUser(req.user, req.query.course_id);
    const [clos, comps, plos, people] = await Promise.all([
      outcomes.closOfCourse(course._id),
      components.ofCourse(course._id),
      outcomes.plos(),
      users.findManyByIds(course.staff.map(s => s.userId)),
    ]);
    const plosById = new Map(plos.map(p => [p._id, p]));
    const userById = new Map(people.map(u => [u._id, u]));
    const graded = comps.filter(c => c.graded);
    const o = course.outline || {};
    res.json({
      courseId: course._id,
      enabled: { outline: true },
      revision: o.revision || 1,
      header: {
        code: course.courseCode,
        title: course.courseName,
        creditHours: String(course.creditHours),
        type: course.type,
        semester: course.semester || null,
      },
      staff: course.staff.map(s => {
        const u = userById.get(s.userId);
        return { role: s.role, name: u ? fullName(u) : 'Unknown', email: u ? u.email : '' };
      }),
      clos: clos.map(c => ({
        cloId: c._id,
        code: c.code,
        description: c.description,
        bloomLevel: c.level,
        plos: (c.ploIds || []).map(id => (plosById.get(id) || {}).code).filter(Boolean),
      })),
      components: graded.map(c => ({ componentId: c._id, name: c.name, graded: true, weightage: c.weightage, cloIds: c.cloIds || [] })),
      weightTotal: graded.reduce((s, c) => s + Number(c.weightage || 0), 0),
      schedule: o.schedule || [],
      sections: o.sections || [],
      materials: o.materials || [],
      readings: o.readings || [],
      prerequisites: o.prerequisites || [],
    });
  } catch (err) {
    next(err);
  }
}

// What an instructor can grant a TA / Lab Engineer (ids are stable numbers).
const GRANTABLE = [
  'add_subcomponentmarks',
  'update_subcomponentmarks',
  'add_subcomponents',
  'update_subcomponents',
  'add_classcomponent',
  'publish_obe_grades',
].map((permissionName, i) => ({ permissionName, permissionId: i + 1 }));
const APPOINTABLE = ['TA', 'Lab Engineer'];

const permissionNames = ids => {
  const list = (Array.isArray(ids) ? ids : []).map(Number);
  const names = list.map(id => (GRANTABLE.find(g => g.permissionId === id) || {}).permissionName);
  if (names.some(n => !n)) throw badRequest('An unknown permission was picked.');
  return names;
};

// GET /api/course/staff?courseId=
async function staffList(req, res, next) {
  try {
    const course = await courseForUser(req.user, req.query.courseId ?? req.query.course_id);
    const everyone = await users.listAll();
    const onStaff = new Set(course.staff.map(s => s.userId));
    const byId = new Map(everyone.map(u => [u._id, u]));
    const mine = course.staff.find(s => s.userId === req.user._id);
    res.json({
      courseId: course._id,
      mayDelegate: mine.role === 'Instructor',
      appointableRoles: APPOINTABLE,
      grantablePermissions: GRANTABLE,
      staff: course.staff.map(s => {
        const u = byId.get(s.userId);
        return {
          urdd: s.urdd,
          userId: s.userId,
          name: u ? fullName(u) : 'Unknown',
          role: s.role,
          ...(s.role === 'Instructor' ? {} : { permissions: s.permissions || [] }),
        };
      }),
      candidates: everyone
        .filter(u => !onStaff.has(u._id))
        .map(u => ({ userId: u._id, name: fullName(u), email: u.email, roles: (u.roles || []).map(r => r.role_name) })),
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/course/staff { courseId, userId | newUser: { email, first_name, last_name }, role, permissionIds }
// A new person is created and appointed in ONE transaction (both or neither).
async function appoint(req, res, next) {
  try {
    const course = await courseForUser(req.user, req.body.courseId, { needOwner: true });
    const role = req.body.role;
    if (!APPOINTABLE.includes(role)) throw badRequest('Pick TA or Lab Engineer.');
    const permissions = permissionNames(req.body.permissionIds);

    const entry = await withTransaction(async session => {
      let userId;
      if (req.body.newUser) {
        const { email, first_name, last_name } = req.body.newUser;
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(email || ''))) throw badRequest('Enter a valid email for the new person.');
        if (!String(first_name || '').trim()) throw badRequest('Enter the new person\'s first name.');
        userId = (await users.insert({ email, first_name, last_name }, session))._id; // taken email -> 409
      } else {
        const user = await users.findById(req.body.userId);
        if (!user) throw notFound('No such person.');
        userId = user._id;
      }
      if (course.staff.some(s => s.userId === userId)) throw conflict('That person is already on this course\'s staff.');
      const added = await courses.addStaff(course._id, { userId, role, permissions }, session);
      await activity.log(req.user._id, 'staff.appoint', { courseId: course._id, userId, role }, session);
      return added;
    });
    res.status(201).json({ urdd: entry.urdd, message: 'Appointed.' });
  } catch (err) {
    next(err);
  }
}

// PUT /api/course/staff?id=<urdd> { courseId, permissionIds }  change an assistant's grants
async function regrant(req, res, next) {
  try {
    const course = await courseForUser(req.user, req.body.courseId, { needOwner: true });
    const urdd = Number(req.query.id);
    const entry = course.staff.find(s => s.urdd === urdd);
    if (!entry) throw notFound('That appointment is not on this course.');
    if (entry.role === 'Instructor') throw badRequest('An instructor\'s grants cannot be changed here.');
    const permissions = permissionNames(req.body.permissionIds);
    await courses.setStaffPermissions(course._id, urdd, permissions);
    await activity.log(req.user._id, 'staff.regrant', { courseId: course._id, urdd });
    res.json({ urdd, permissions, message: 'Saved.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { outline, staffList, appoint, regrant };

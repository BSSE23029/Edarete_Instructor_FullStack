// Data layer: courses (with their staff and weekly slots), CLOs, PLOs and the class lists.
const { col, nextId } = require('./mongo');

const courses = {
  findById: id => col('courses').findOne({ _id: Number(id) }),

  // the courses this person is staff on (any role), newest code first
  listForStaff: userId =>
    col('courses')
      .find({ 'staff.userId': Number(userId) })
      .sort({ courseCode: 1 })
      .toArray(),

  // add one staff appointment (a new urdd number); returns the new entry
  async addStaff(courseId, { userId, role, permissions }, session) {
    const urdd = await nextId('urdd', session);
    const entry = { urdd, userId: Number(userId), role, permissions: permissions || [] };
    await col('courses').updateOne({ _id: Number(courseId) }, { $push: { staff: entry } }, { session });
    return entry;
  },

  // change one appointment's grants (the positional $ updates the matched array element)
  setStaffPermissions: (courseId, urdd, permissions) =>
    col('courses').updateOne(
      { _id: Number(courseId), 'staff.urdd': Number(urdd) },
      { $set: { 'staff.$.permissions': permissions } },
    ),
};

const outcomes = {
  closOfCourse: courseId => col('clos').find({ courseId: Number(courseId) }).sort({ code: 1 }).toArray(),
  plos: () => col('plos').find({}).sort({ code: 1 }).toArray(),
};

// The class list of a course: enrollments JOINed to students.
// $lookup is MongoDB's join: for each enrollment, fetch the student document it points to.
const roster = {
  ofCourse: courseId =>
    col('enrollments')
      .aggregate([
        { $match: { courseId: Number(courseId) } },
        { $lookup: { from: 'students', localField: 'studentId', foreignField: '_id', as: 'student' } },
        { $unwind: '$student' },
        {
          $project: {
            _id: 0,
            enrollmentId: '$_id',
            studentId: 1,
            name: '$student.name',
            regNum: '$student.regNum',
          },
        },
        { $sort: { regNum: 1 } },
      ])
      .toArray(),

  // how many students each course has: { courseId: count }
  async countsFor(courseIds) {
    const rows = await col('enrollments')
      .aggregate([
        { $match: { courseId: { $in: courseIds.map(Number) } } },
        { $group: { _id: '$courseId', n: { $sum: 1 } } },
      ])
      .toArray();
    return Object.fromEntries(rows.map(r => [r._id, r.n]));
  },
};

module.exports = { courses, outcomes, roster };

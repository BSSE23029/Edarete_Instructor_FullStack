// Data layer: a course's work - components (Assignment, Quiz, ...), their items
// ("subcomponents": Assignment 1, Quiz 2, Lecture 14, ...), the marks, and published grades.
const { col, nextId } = require('./mongo');

const components = {
  ofCourse: courseId => col('components').find({ courseId: Number(courseId) }).sort({ _id: 1 }).toArray(),
  findById: id => col('components').findOne({ _id: Number(id) }),

  async insert(fields) {
    const _id = await nextId('components');
    const doc = { _id, ...fields, createdAt: new Date() };
    await col('components').insertOne(doc); // a name already used in the course -> 11000 -> 409
    return doc;
  },

  update: (id, fields) => col('components').updateOne({ _id: Number(id) }, { $set: { ...fields, updatedAt: new Date() } }),
  remove: id => col('components').deleteOne({ _id: Number(id) }),

  // the course's "Lecture" component, made the first time lectures are added
  async lectureOf(courseId) {
    const found = await col('components').findOne({ courseId: Number(courseId), kind: 'lecture' });
    if (found) return found;
    return components.insert({
      courseId: Number(courseId),
      name: 'Lecture',
      kind: 'lecture',
      graded: false,
      weightage: 0,
      policy: null,
      cloIds: [],
    });
  },
};

const items = {
  findById: id => col('subcomponents').findOne({ _id: Number(id) }),
  ofCourse: courseId => col('subcomponents').find({ courseId: Number(courseId) }).sort({ startTime: 1 }).toArray(),
  ofCourses: courseIds =>
    col('subcomponents')
      .find({ courseId: { $in: courseIds.map(Number) } })
      .sort({ startTime: 1 })
      .toArray(),
  countInComponent: componentId => col('subcomponents').countDocuments({ componentId: Number(componentId) }),

  // the lectures of a course on or after a moment (to skip duplicates)
  lecturesFrom: (courseId, from) =>
    col('subcomponents')
      .find({ courseId: Number(courseId), kind: 'lecture', startTime: { $gte: from } })
      .project({ startTime: 1 })
      .toArray(),
  countLectures: courseId => col('subcomponents').countDocuments({ courseId: Number(courseId), kind: 'lecture' }),

  async insert(fields, session) {
    const _id = await nextId('subcomponents', session);
    const doc = { _id, ...fields, createdAt: new Date() };
    await col('subcomponents').insertOne(doc, { session });
    return doc;
  },
  insertMany: (docs, session) => col('subcomponents').insertMany(docs, { session }),

  update: (id, fields, session) =>
    col('subcomponents').updateOne({ _id: Number(id) }, { $set: { ...fields, updatedAt: new Date() } }, { session }),

  remove: (id, session) => col('subcomponents').deleteOne({ _id: Number(id) }, { session }),

  // question ids are numbers too
  nextQuestionId: session => nextId('questions', session),
};

const marks = {
  ofItem: subComponentId => col('marks').find({ subComponentId: Number(subComponentId) }).toArray(),
  ofItems: ids => col('marks').find({ subComponentId: { $in: ids.map(Number) } }).toArray(),
  find: (subComponentId, enrollmentId) =>
    col('marks').findOne({ subComponentId: Number(subComponentId), enrollmentId: Number(enrollmentId) }),

  // save many students' marks in ONE round trip (bulkWrite), each an upsert:
  // update the row if it exists, insert it if it does not
  saveMany: (subComponentId, rows, session) =>
    col('marks').bulkWrite(
      rows.map(r => ({
        updateOne: {
          filter: { subComponentId: Number(subComponentId), enrollmentId: r.enrollmentId },
          update: {
            $set: { obtained: r.obtained, questionMarks: r.questionMarks, markedAt: new Date() },
            $setOnInsert: { submitted: false },
          },
          upsert: true,
        },
      })),
      { session, ordered: true },
    ),

  // a removed question's marks leave every student's row
  dropQuestions: (subComponentId, questionIds, session) =>
    col('marks').updateMany(
      { subComponentId: Number(subComponentId) },
      { $pull: { questionMarks: { questionId: { $in: questionIds } } } },
      { session },
    ),

  removeOfItem: (subComponentId, session) => col('marks').deleteMany({ subComponentId: Number(subComponentId) }, { session }),

  // the photo / comment on one student's work (kept on their mark row)
  setWork: (subComponentId, enrollmentId, work) =>
    col('marks').updateOne(
      { subComponentId: Number(subComponentId), enrollmentId: Number(enrollmentId) },
      { $set: Object.fromEntries(Object.entries(work).map(([k, v]) => [`work.${k}`, v])), $setOnInsert: { submitted: false, obtained: null, questionMarks: [] } },
      { upsert: true },
    ),
};

const grades = {
  ofCourse: courseId => col('grades').find({ courseId: Number(courseId) }).toArray(),

  // write (or clear, grade null) many students' grades at once
  setMany: (courseId, rows, meta, session) =>
    col('grades').bulkWrite(
      rows.map(r =>
        r.grade === null || r.grade === undefined
          ? { deleteOne: { filter: { courseId: Number(courseId), enrollmentId: Number(r.enrollmentId) } } }
          : {
              updateOne: {
                filter: { courseId: Number(courseId), enrollmentId: Number(r.enrollmentId) },
                update: { $set: { grade: r.grade, ...meta, publishedAt: new Date() } },
                upsert: true,
              },
            },
      ),
      { session },
    ),
};

module.exports = { components, items, marks, grades };

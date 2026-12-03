// The MongoDB connection (Lecture 21: "a document database: MongoDB from Node").
//
//   - ONE MongoClient for the whole server. It keeps a POOL of open connections
//     (maxPoolSize) and lends one to each query, like the pg Pool in the lecture.
//   - Collections hold JSON documents. Each collection gets a $jsonSchema validator, the
//     document-database version of NOT NULL / CHECK, so a bad write is refused by the database.
//   - Unique indexes play the part of UNIQUE constraints (a duplicate -> error 11000 -> 409).
//   - Ids are numbers (the app does Number(courseId)), handed out by a counters collection,
//     like an auto-increment SERIAL column.
//   - withTransaction(): several writes that succeed or fail together (BEGIN / COMMIT /
//     ROLLBACK). MongoDB needs a replica set for this; `npm run db` starts one.
//   - TTL indexes: MongoDB deletes old documents by itself (sign-in codes, old log lines).
const { MongoClient } = require('mongodb');
const config = require('../config');

const client = new MongoClient(config.mongoUrl, {
  maxPoolSize: config.mongoPoolSize, // at most this many connections at once
  serverSelectionTimeoutMS: 5000, // fail fast when mongod is not running
});

let db = null;

async function connect() {
  await client.connect();
  db = client.db(config.mongoDb);
  await ensureSchema();
  return db;
}

async function close() {
  await client.close();
  db = null;
}

// col('courses') -> that collection (only the data layer calls this)
function col(name) {
  if (!db) throw new Error('Database not connected yet');
  return db.collection(name);
}

// nextId('courses') -> 1, 2, 3, ... (atomic: two requests never get the same number)
async function nextId(name, session) {
  const result = await col('counters').findOneAndUpdate(
    { _id: name },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after', session },
  );
  return result.seq;
}

// withTransaction(async session => { ... }): every write given `session` is committed
// together at the end, or none of them is if anything throws.
async function withTransaction(work) {
  const session = client.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
}

// ---------- the schema: validators + indexes ----------

const num = { bsonType: ['int', 'long', 'double', 'decimal'] };
const numOrNull = { bsonType: ['int', 'long', 'double', 'decimal', 'null'] };
const str = { bsonType: 'string' };

const VALIDATORS = {
  users: {
    required: ['_id', 'email', 'first_name', 'last_name', 'roles'],
    properties: {
      _id: num,
      email: { bsonType: 'string', pattern: '^[^@\\s]+@[^@\\s]+$' },
      first_name: str,
      last_name: str,
      roles: { bsonType: 'array' },
    },
  },
  courses: {
    required: ['_id', 'courseCode', 'courseName', 'creditHours', 'staff'],
    properties: {
      _id: num,
      courseCode: str,
      courseName: str,
      creditHours: { ...num, minimum: 0, maximum: 6 },
      staff: { bsonType: 'array' },
    },
  },
  components: {
    required: ['_id', 'courseId', 'name', 'graded', 'weightage'],
    properties: {
      _id: num,
      courseId: num,
      name: { bsonType: 'string', minLength: 1 },
      graded: { bsonType: 'bool' },
      weightage: { ...num, minimum: 0, maximum: 100 },
    },
  },
  subcomponents: {
    required: ['_id', 'courseId', 'componentId', 'name', 'graded', 'totalMarks', 'startTime', 'questions'],
    properties: {
      _id: num,
      courseId: num,
      componentId: num,
      name: { bsonType: 'string', minLength: 1 },
      graded: { bsonType: 'bool' },
      totalMarks: { ...num, minimum: 0 },
      startTime: { bsonType: 'date' },
      endTime: { bsonType: ['date', 'null'] },
      questions: { bsonType: 'array' },
    },
  },
  marks: {
    required: ['subComponentId', 'enrollmentId'],
    properties: {
      subComponentId: num,
      enrollmentId: num,
      obtained: { ...numOrNull, minimum: 0 },
      submitted: { bsonType: 'bool' },
    },
  },
  students: {
    required: ['_id', 'name', 'regNum'],
    properties: { _id: num, name: str, regNum: str },
  },
  enrollments: {
    required: ['_id', 'courseId', 'studentId'],
    properties: { _id: num, courseId: num, studentId: num },
  },
  clos: {
    required: ['_id', 'courseId', 'code', 'description', 'level'],
    properties: { _id: num, courseId: num, code: str, description: str, level: str },
  },
  grades: {
    required: ['courseId', 'enrollmentId', 'grade'],
    properties: { courseId: num, enrollmentId: num, grade: str },
  },
  otps: {
    required: ['email', 'codeHash', 'expiresAt', 'attempts'],
    properties: { email: str, codeHash: str, expiresAt: { bsonType: 'date' }, attempts: num },
  },
};

const INDEXES = {
  users: [[{ email: 1 }, { unique: true }]],
  courses: [[{ courseCode: 1 }, { unique: true }], [{ 'staff.userId': 1 }], [{ 'staff.urdd': 1 }]],
  components: [[{ courseId: 1, name: 1 }, { unique: true }]],
  subcomponents: [[{ courseId: 1, name: 1 }, { unique: true }], [{ componentId: 1 }], [{ courseId: 1, startTime: 1 }]],
  marks: [[{ subComponentId: 1, enrollmentId: 1 }, { unique: true }], [{ enrollmentId: 1 }]],
  students: [[{ regNum: 1 }, { unique: true }]],
  enrollments: [[{ courseId: 1, studentId: 1 }, { unique: true }]],
  clos: [[{ courseId: 1, code: 1 }, { unique: true }]],
  grades: [[{ courseId: 1, enrollmentId: 1 }, { unique: true }]],
  // TTL index: MongoDB deletes a sign-in code by itself once expiresAt has passed
  otps: [[{ email: 1 }, { unique: true }], [{ expiresAt: 1 }, { expireAfterSeconds: 0 }]],
  activity: [[{ at: 1 }, { expireAfterSeconds: 180 * 24 * 60 * 60 }]],
};

// Create each collection with its validator (or update the validator), then its indexes.
// Safe to run on every start.
async function ensureSchema() {
  const existing = new Set((await db.listCollections({}, { nameOnly: true }).toArray()).map(c => c.name));
  for (const [name, schema] of Object.entries(VALIDATORS)) {
    const validator = { $jsonSchema: { bsonType: 'object', ...schema } };
    if (existing.has(name)) await db.command({ collMod: name, validator, validationLevel: 'strict' });
    else await db.createCollection(name, { validator });
  }
  // the activity log. Not a capped collection: MongoDB refuses capped writes inside a
  // transaction, and a log line must commit together with the change it describes. Its TTL
  // index (below) drops lines older than 180 days instead.
  if (existing.has('activity')) {
    const [info] = await db.listCollections({ name: 'activity' }).toArray();
    if (info && info.options && info.options.capped) await db.collection('activity').drop();
  }
  for (const [name, list] of Object.entries(INDEXES)) {
    for (const [keys, options] of list) await db.collection(name).createIndex(keys, options || {});
  }
}

module.exports = { client, connect, close, col, nextId, withTransaction };

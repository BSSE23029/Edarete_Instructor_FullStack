// Data layer: users and sign-in codes. Only files in db/ talk to MongoDB.
const { col, nextId } = require('./mongo');

const users = {
  findById: id => col('users').findOne({ _id: Number(id) }),

  // emails are stored lower-case, so the lookup is exact
  findByEmail: email => col('users').findOne({ email: String(email).trim().toLowerCase() }),

  findManyByIds: ids => col('users').find({ _id: { $in: ids.map(Number) } }).toArray(),

  // everyone, for the "appoint staff" search (a small list in this app)
  listAll: () =>
    col('users')
      .find({}, { projection: { email: 1, first_name: 1, last_name: 1, roles: 1 } })
      .sort({ first_name: 1, last_name: 1 })
      .toArray(),

  // a new person (appointed as staff by email); a taken email throws error 11000 -> 409
  async insert({ email, first_name, last_name }, session) {
    const _id = await nextId('users', session);
    const doc = {
      _id,
      email: String(email).trim().toLowerCase(),
      first_name: String(first_name || '').trim(),
      last_name: String(last_name || '').trim(),
      roles: [],
      createdAt: new Date(),
    };
    await col('users').insertOne(doc, { session });
    return doc;
  },
};

const otps = {
  // one live code per email: a new request replaces the old code
  save: (email, codeHash, expiresAt) =>
    col('otps').updateOne(
      { email },
      { $set: { codeHash, expiresAt, attempts: 0, createdAt: new Date() } },
      { upsert: true },
    ),

  // the code, unless it has expired (the TTL index removes it soon after anyway)
  findLive: email => col('otps').findOne({ email, expiresAt: { $gt: new Date() } }),

  // a wrong guess: count it and return the new count
  async addAttempt(email) {
    const doc = await col('otps').findOneAndUpdate({ email }, { $inc: { attempts: 1 } }, { returnDocument: 'after' });
    return doc ? doc.attempts : 0;
  },

  remove: email => col('otps').deleteOne({ email }),
};

module.exports = { users, otps };

// Data layer: the activity log. Each important write leaves one line here (who, what, when),
// written in the SAME transaction as the change, so a rolled-back change leaves no line.
// A TTL index removes lines after 180 days (db/mongo.js).
const { col } = require('./mongo');

const activity = {
  log: (userId, action, details, session) =>
    col('activity').insertOne({ at: new Date(), userId: Number(userId), action, details }, { session }),
  latest: (limit = 50) => col('activity').find({}).sort({ at: -1 }).limit(limit).toArray(),
};

module.exports = { activity };

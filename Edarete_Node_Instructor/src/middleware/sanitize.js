// sanitize: the MongoDB version of "never build SQL by hand" (Lecture 21).
//
// In SQL the danger is text that becomes code ('1; DROP TABLE books'). In MongoDB the danger
// is an OBJECT where a value was expected: { "email": { "$ne": null } } would match every
// user. So before any controller runs, every key that starts with "$" or contains "." is
// refused in the body and the query string. Values then reach the database only as data.
const { badRequest } = require('../services/errors');

function findBadKey(value, path = '') {
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      const bad = findBadKey(value[i], `${path}[${i}]`);
      if (bad) return bad;
    }
    return null;
  }
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      if (key.startsWith('$') || key.includes('.')) return path ? `${path}.${key}` : key;
      const bad = findBadKey(value[key], path ? `${path}.${key}` : key);
      if (bad) return bad;
    }
  }
  return null;
}

function sanitize(req, res, next) {
  const bad = findBadKey(req.body) || findBadKey(req.query);
  if (bad) return next(badRequest(`"${bad}" is not allowed in a request.`));
  next();
}

module.exports = sanitize;

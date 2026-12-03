// The end of the middleware chain.
//   notFound      no route matched -> 404
//   errorHandler  the ONE place errors become responses (four arguments: (err, req, res, next)).
//                 Every controller does try { ... } catch (err) { next(err) }, so they all
//                 end up here and get a status code that says what happened (Lecture 21,
//                 "When the database says no"):
//     HttpError (ours)                  its own status (400, 401, 403, 404, 409)
//     duplicate key (MongoDB 11000)     409 Conflict
//     validator refused (MongoDB 121)   400 Bad Request
//     body is not valid JSON            400
//     multer: file too large            413 Payload Too Large
//     multer: wrong file type           415 Unsupported Media Type
//     Express's own 4xx (no such file)  that status
//     database not running              503 Service Unavailable
//     anything else                     500, and the details go to the server log only
const { HttpError } = require('../services/errors');

function notFound(req, res) {
  res.status(404).json({ message: `No route for ${req.method} ${req.path}` });
}

// a readable name for the field a duplicate clashed on
function duplicateMessage(err) {
  const keys = Object.keys(err.keyValue || err.keyPattern || {});
  if (keys.includes('email')) return 'Someone already uses that email.';
  if (keys.includes('name')) return 'That name is already used in this course.';
  if (keys.includes('enrollmentId')) return 'That student is already listed.';
  return 'That already exists.';
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let status = 500;
  let message = 'Something went wrong on the server.';

  if (err instanceof HttpError) {
    status = err.status;
    message = err.message;
  } else if (err.code === 11000) {
    status = 409;
    message = duplicateMessage(err);
  } else if (err.code === 121) {
    status = 400;
    message = 'The data did not pass the database checks.';
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'The request body is not valid JSON.';
  } else if (err.code === 'LIMIT_FILE_SIZE') {
    status = 413;
    message = 'That photo is too large.';
  } else if (err.code === 'WRONG_TYPE') {
    status = 415;
    message = err.message;
  } else if (err.name === 'MulterError') {
    status = 400;
    message = err.message;
  } else if (Number.isInteger(err.status) && err.status >= 400 && err.status < 500) {
    // an error Express itself made with a status, e.g. express.static: no such file -> 404
    status = err.status;
    message = status === 404 ? 'Not found.' : err.message;
  } else if (err.name === 'MongoServerSelectionError') {
    status = 503;
    message = 'The database is not running.';
  }

  if (status >= 500) console.error(err); // the details stay in the server log
  res.status(status).json({ message, ...(err.details ? { details: err.details } : {}) });
}

module.exports = { notFound, errorHandler };

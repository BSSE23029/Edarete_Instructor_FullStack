// HttpError: an error that already knows its status code. A controller throws one
// (`throw badRequest('...')`), next(err) carries it to the error handler, and the client
// gets that status with { message }.
class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

module.exports = {
  HttpError,
  badRequest: (msg, details) => new HttpError(400, msg, details), // the input is wrong
  unauthorized: msg => new HttpError(401, msg || 'Please sign in.'), // no valid sign-in
  forbidden: msg => new HttpError(403, msg || 'You may not do that.'), // signed in, not allowed
  notFound: msg => new HttpError(404, msg || 'Not found.'), // no such thing
  conflict: msg => new HttpError(409, msg), // clashes with what is saved
};

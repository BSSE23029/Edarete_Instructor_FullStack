// Middleware (Lecture 19): a function (req, res, next) that runs BEFORE the route's handler.
// This one runs for every request (app.use): it notes the time, lets the request go on with
// next(), and prints one line when the response has been sent:
//   GET /api/teaching/home 200 12ms
function logger(req, res, next) {
  const started = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl.split('?')[0]} ${res.statusCode} ${Date.now() - started}ms`);
  });
  next(); // pass control to the next middleware / handler in the chain
}

module.exports = logger;

// The Express app: the middleware chain, in order (Lecture 19).
//   1. cors            the web app may call the API from its own address
//   2. express.json()  parse JSON request bodies into req.body (built-in middleware)
//   3. logger          one line per request
//   4. sanitize        no MongoDB operators ($...) in the body or query
//   5. /uploads        uploaded photos served as plain URLs (express.static, Lecture 22)
//   6. /api            the routes (most behind requireAuth)
//   7. notFound        no route matched -> 404
//   8. errorHandler    every error -> one JSON reply with the right status code
// app.js only builds the app; server.js connects the database and starts listening, so tests
// can use the app without opening a port.
const express = require('express');
const cors = require('cors');
const config = require('./config');
const logger = require('./middleware/logger');
const sanitize = require('./middleware/sanitize');
const { notFound, errorHandler } = require('./middleware/errors');
const routes = require('./routes');

const app = express();

app.disable('x-powered-by'); // do not advertise the server software
app.use(cors({ origin: config.webOrigin, exposedHeaders: ['x-new-accesstoken'] }));
app.use(express.json({ limit: '1mb' }));
app.use(logger);
app.use(sanitize);

// photos: GET /uploads/<file> reads the file straight from the upload folder
app.use('/uploads', express.static(config.uploadDir, { maxAge: '7d', fallthrough: false }));

// a quick "is it up?" check (no sign-in needed)
app.get('/api/health', (req, res) => res.json({ ok: true, time: new Date().toISOString() }));

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;

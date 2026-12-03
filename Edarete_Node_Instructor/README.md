# Edarete Instructor — Node server

An Express + MongoDB server for the Edarete instructor web app (`../Edarete_Web_Instructor`). It answers
**the same paths the phone app (`../../Edarete_Mobile_Instructor`) calls**, with the same reply shapes, so the
app's screens did not need to change. It covers only what the instructor app does.

```
server.js              connect to MongoDB, then app.listen
src/
  config.js            settings from .env
  app.js               the middleware chain (cors -> json -> logger -> sanitize -> static -> routes -> 404 -> errors)
  routes/index.js      URL + method -> controller (no logic)
  controllers/         one file per area: auth, teaching, reports, marking, components, assessments, obe, course
  middleware/          logger, requireAuth (JWT), sanitize (no $ operators), upload (multer), errors
  services/            pure logic: results.js (results, CLO attainment, grades), time.js, kinds.js, book.js
  db/                  the ONLY files that talk to MongoDB: mongo.js (pool, schema, transactions), users, courses, work, activity
scripts/               startMongo, initReplicaSet, seed
test/                  unit tests for the pure services (node --test)
uploads/               photos saved by multer, served at /uploads/<file>
```

## Run it

You need Node 22.11 or newer, and MongoDB 8 (`mongod`). The portable zip from mongodb.com needs no install;
point `MONGOD_BIN` in `.env` at its `bin/mongod.exe`.

```bash
npm install
cp .env.example .env     # then fill it in (JWT_SECRET, MONGOD_BIN, MONGOD_DBPATH)
npm run db               # terminal 1: starts mongod as replica set "rs0" (transactions need one); leave it running
npm run db:init          # once only: turns that mongod into the replica set
npm run seed             # wipes the database and loads a full semester (dates moved to "now")
npm run dev              # terminal 2: the API on http://localhost:4000/api, restarts when a file changes
npm test                 # unit tests
```

Seeded accounts: `hina.shah@itu.edu.pk` teaches all three courses; `sana.malik@itu.edu.pk` teaches CS301 only.
The sign-in code is printed in this server's console. `DEV_FIXED_OTP=123456` in `.env` pins it while
developing; it is ignored when `NODE_ENV=production`.

## Endpoints (all under `/api`, all JSON)

Everything except `POST /login` needs `Authorization: Bearer <token>` and an instructor of that course.

| Method | Path | What |
|---|---|---|
| POST | `/login?step=1` | email → a 6-digit code (stored hashed, expires by TTL index) |
| POST | `/login?step=2` | email + code → `{ otpVerif: { access_token, user, roles, permissions } }` |
| GET | `/teaching/home` | every course I teach: components, items, counts, class result |
| GET | `/teaching/item?course_id&sub_component_id` | one item, student by student |
| GET | `/teaching/course/clos?course_id` | CLOs with their PLOs |
| GET | `/teaching/timetable?course_id` | weekly slots |
| POST | `/teaching/lectures` | add lectures (duplicates skipped) → 201 |
| GET | `/teaching/suggest?course_id` | Bloom verbs per level |
| GET | `/teaching/report/class?course_id` | ranks, bands, each closed item's spread, CLO summary |
| GET | `/teaching/report/student?course_id&enrollment_id` | one student's result, items, CLOs |
| POST / PUT / DELETE | `/teaching/component`, `/component/update`, `/component/delete` | a component → 201 / 200 / 204 (409 if it still has items) |
| POST | `/AddSubcomponentBundle` | new assessment → 201 (409 if the name is taken) |
| GET / PUT | `/SubcomponentBundleEdit?id` | read / save an assessment (removed questions take their marks, in one transaction) |
| DELETE | `/crud/subcomponents?id` | delete an assessment + its marks (transaction) + its photos (unlink) → 204 |
| POST | `/obe/activity/clos` | re-tag question CLOs (dry run first, `revert` body for Undo) |
| GET | `/marking/subcomponent?subComponentId` | the mark sheet |
| POST | `/marking/savemarks` | save marks: good rows in one transaction, bad rows skipped with a reason |
| POST | `/uploads` | a photo, multipart field `photo` → 201 `{ url }` (413 too large, 415 wrong type) |
| PUT | `/marking/work/:subComponentId/:enrollmentId` | keep the photo's url / a comment on that student's work |
| DELETE | `/marking/work/:subComponentId/:enrollmentId/photo` | remove it → 204 (file unlinked) |
| GET | `/obe/course/clo/attainment?course_id`, `/obe/course/outcomes?course_id` | CLO attainment, CLOs with Bloom levels |
| POST | `/course/grading/preview` | grades under both schemes + checksums (saves nothing) |
| POST | `/obe/course/grading/publish` | dry run, then publish in a transaction (409 if marks changed since the preview) |
| POST | `/obe/course/grading/revert` | undo a publish |
| GET | `/course/outline?course_id` | the course outline |
| GET / POST / PUT | `/course/staff` | staff list / appoint (new person + appointment in one transaction) / change grants |
| GET | `/health` | is it up (no sign-in) |

## Where each lecture concept is used

| Lecture | Concept | In this project |
|---|---|---|
| L4 | The full-stack picture | React app (`Edarete_Web_Instructor`) → Express (`src/app.js`) → MongoDB (`src/db/`) |
| L14 | REST resources over HTTP; GET / POST / PUT / DELETE | `src/routes/index.js`: reads are GET, creates POST, changes PUT, removals DELETE |
| L14 | `express()`, `express.json()`, `app.get/post`, `res.json` | `src/app.js`, every controller |
| L14 | Generators / promises behind `async`/`await` | every controller and data-layer call is `async`/`await` |
| L19 | `app.listen` starts the server loop | `server.js` (after the database connects) |
| L19 | `req` / `res`: exactly one response per request | every handler ends in one `res.json` / `res.status(...).end()` or `next(err)` |
| L19 | Path params, query string, body | `req.params` in `/marking/work/:subComponentId/:enrollmentId`; `req.query` for ids (`?course_id=`); `req.body` for writes |
| L19 | Status codes 200 / 201 / 204 / 400 / 401 / 404 / 500 (+ 403, 409, 413, 415, 503) | `services/errors.js`, `middleware/errors.js`, each controller |
| L19 | Controllers in their own files; routes only map URLs | `src/controllers/*`, `src/routes/index.js` |
| L19 | Middleware `(req, res, next)`: app-wide logger, per-route guard | `middleware/logger.js` (`app.use`), `middleware/requireAuth.js` (`router.use`), multer before `/uploads` |
| L19 | `try/catch` → `next(err)`, one 4-argument error handler | every controller; `middleware/errors.js` |
| L19 | Schema design (class activity) | `db/mongo.js` validators: users, courses (+ staff, slots), components, subcomponents, marks, students, enrollments, clos, grades, otps |
| L20 | Secrets in `.env` | `.env` / `.env.example`, read once in `src/config.js` (JWT secret, Mongo URL, upload limits) |
| L21 | Connecting a driver; a connection **pool** | `db/mongo.js`: one `MongoClient`, `maxPoolSize` |
| L21 | Keys and constraints | numeric `_id`s from a counters collection (like SERIAL), unique indexes (like UNIQUE), `$jsonSchema` (like NOT NULL / CHECK), references by id |
| L21 | CRUD from Node | `insertOne`, `find`, `updateOne` with `$set` / `$push` / `$pull` / `$inc`, `deleteOne` / `deleteMany`, `bulkWrite` |
| L21 | Never build queries from raw input (SQL injection) | `middleware/sanitize.js` refuses `$`-operator keys (NoSQL injection); ids go through `Number()` |
| L21 | Keep the database in one place (routes → controllers → data layer) | only `src/db/*` imports the driver; controllers call `courses.findById`, `marks.saveMany`, ... |
| L21 | Transactions: all or nothing | `withTransaction()` in `db/mongo.js`: save marks, publish / undo grades, edit / delete an assessment, add lectures, appoint new staff |
| L21 | "When the database says no" → status codes | duplicate key 11000 → 409, validation 121 → 400, database down → 503 (`middleware/errors.js`) |
| L21 | Relational vs document | document model: a course embeds its staff and slots; an item embeds its questions; marks are their own collection; `$lookup` joins enrollments to students (`db/courses.js`) |
| L21 | Firebase (BaaS) | not used: this project is the self-hosted Node path from the "build it or buy it" slide |
| L22 | multer: `diskStorage`, server-chosen file name, `fileFilter`, `limits`, `.single('photo')` | `middleware/upload.js` |
| L22 | `req.file` → 201 with the url; 413 / 415 / 400 | `controllers/marking.js` `uploaded`, `middleware/errors.js` |
| L22 | Two requests: the file (multipart), then JSON with only its url | app: `store/index.js` `uploadWorkPhoto`; server: `POST /uploads` then `PUT /marking/work/...` |
| L22 | `express.static` serves the folder | `app.use('/uploads', express.static(...))` in `src/app.js` |
| L22 | `fs.unlink` on delete, no orphans | `removeUpload` in `middleware/upload.js`: on remove, on replace, on deleting an assessment |
| L22 | Promises (pending / fulfilled / rejected), `Promise.all` | `services/book.js` `loadBook` and `controllers/*` run independent reads at once with `Promise.all` |

MongoDB extras used: TTL indexes (sign-in codes expire by themselves; activity log lines after 180 days),
aggregation (`$match`, `$lookup`, `$unwind`, `$group`), the positional `$` update (`staff.$.permissions`),
and a replica set for transactions.

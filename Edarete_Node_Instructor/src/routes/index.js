// The routes: which URL + method runs which controller. No logic lives here.
// Every path is the one the phone app already calls (src/api/client.js PATHS in the app), so
// the app's screens did not need to change. Paths are mounted under /api (app.js).
const express = require('express');
const { requireAuth } = require('../middleware/requireAuth');
const { photo } = require('../middleware/upload');
const auth = require('../controllers/auth');
const teaching = require('../controllers/teaching');
const reports = require('../controllers/reports');
const marking = require('../controllers/marking');
const components = require('../controllers/components');
const assessments = require('../controllers/assessments');
const obe = require('../controllers/obe');
const course = require('../controllers/course');

const router = express.Router();

// ---- open: signing in ----
router.post('/login', auth.login); //                                  ?step=1 | ?step=2

// ---- everything below needs a signed-in instructor ----
router.use(requireAuth);

// teaching
router.get('/teaching/home', teaching.home);
router.get('/teaching/item', teaching.item);
router.get('/teaching/course/clos', teaching.clos);
router.get('/teaching/timetable', teaching.timetable);
router.post('/teaching/lectures', teaching.addLectures);
router.get('/teaching/suggest', teaching.suggest);
router.get('/teaching/report/class', reports.classReport);
router.get('/teaching/report/student', reports.studentReport);

// components (Assignment, Quiz, ...)
router.post('/teaching/component', components.add);
router.put('/teaching/component/update', components.update);
router.delete('/teaching/component/delete', components.remove);

// assessments
router.post('/AddSubcomponentBundle', assessments.create);
router.get('/SubcomponentBundleEdit', assessments.read);
router.put('/SubcomponentBundleEdit', assessments.update);
router.delete('/crud/subcomponents', assessments.remove);
router.post('/obe/activity/clos', assessments.retag);

// marking
router.get('/marking/subcomponent', marking.sheet);
router.post('/marking/savemarks', marking.saveMarks);
// the paper photo + comment on a student's work (new on the web: the phone kept them local)
router.post('/uploads', photo, marking.uploaded); //                    multer runs first
router.put('/marking/work/:subComponentId/:enrollmentId', marking.saveWork);
router.delete('/marking/work/:subComponentId/:enrollmentId/photo', marking.removeWorkPhoto);

// OBE and grades
router.get('/obe/course/clo/attainment', obe.attainment);
router.get('/obe/course/outcomes', obe.courseOutcomes);
router.post('/course/grading/preview', obe.gradingPreview);
router.post('/obe/course/grading/publish', obe.gradingPublish);
router.post('/obe/course/grading/revert', obe.gradingRevert);

// the course: outline and staff
router.get('/course/outline', course.outline);
router.get('/course/staff', course.staffList);
router.post('/course/staff', course.appoint);
router.put('/course/staff', course.regrant);

module.exports = router;

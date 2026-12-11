// Turns the GET /teaching/home payload into courses and home totals.
// Used by: useCourses.
import { staffStatus, bucketOf, byEndTime, numberOrZero, WORK, workOf } from './status';

// ---------- one course, and the whole home page ----------

// one assessment of a course -> a copy with its status, bucket and course details added
function courseItem(a, course, now) {
  // a copy, so the server's object is left untouched
  const item = Object.assign({}, a);
  item.status = staffStatus(a, now);
  item.courseId = course.courseId;
  item.courseCode = course.courseCode;
  item.bucket = bucketOf(item);
  return item;
}

// how many of the items have this status
function countStatus(items, status) {
  return items.filter(a => a.status === status).length;
}

// one component of a course -> a copy with counts of its items
function courseComponent(component, items) {
  const own = items.filter(a => a.componentId === component.componentId);
  // a copy, so the server's object is left untouched
  const result = Object.assign({}, component);
  result.total = own.length;
  result.closed = countStatus(own, 'closed');
  result.running = countStatus(own, 'open') + countStatus(own, 'late_open');
  result.toCome = countStatus(own, 'upcoming');
  result.toGrade = own.filter(a => a.bucket === 'mark').length;
  return result;
}

// One course from GET /teaching/home -> everything its rows, rings and page need.
//   course  { courseId, courseCode, students, assessments, components, classResult }
//   now     the server's clock (from homeModel), else Date.now()
//   -> course + { items, graded, components, closed, toGrade, weightTotal, classAvg }
export function courseModel(course, now) {
  const assessments = course.assessments || [];
  const items = assessments.map(a => courseItem(a, course, now));

  const graded = items.filter(a => a.graded !== false);
  const closed = graded.filter(a => a.status === 'closed').sort(byEndTime);
  const toGrade = closed.filter(a => a.bucket === 'mark');

  const courseComponents = course.components || [];
  const components = courseComponents.map(c => courseComponent(c, items));

  // the weightage of the graded components, added up
  let weightTotal = 0;
  for (const component of components) {
    if (component.graded)
      weightTotal = weightTotal + numberOrZero(component.weightage);
  }

  let classAvg = null;
  const classResult = course.classResult;
  if (classResult !== null && classResult !== undefined) {
    const percent = classResult.percent;
    if (percent !== null && percent !== undefined) classAvg = percent;
  }

  // a copy of the course, with the worked-out fields set on it
  const result = Object.assign({}, course);
  result.students = numberOrZero(course.students);
  result.items = items;
  result.graded = graded;
  result.components = components;
  result.closed = closed;
  result.toGrade = toGrade;
  result.weightTotal = weightTotal;
  result.classAvg = classAvg;
  return result;
}

// does this course have a class result (a percent, and some students behind it)?
function hasClassResult(course) {
  const classResult = course.classResult;
  if (classResult === null || classResult === undefined) return false;
  if (classResult.percent === null || classResult.percent === undefined)
    return false;
  return Boolean(classResult.students);
}

// how many students stand behind the course's class result (0 when it has none)
function studentsWithResult(course) {
  if (hasClassResult(course)) return course.classResult.students;
  return 0;
}

// The whole home payload -> courses, totals and the lists the home shows.
//   payload  the GET /teaching/home reply { now, courses: [course | { courseId, error }] };
//            a course with `error` (refused by the server) is left out
//   -> { now, courses: courseModel[], totals: { students, classAvg, closed, graded, work }, items }
//      classAvg    the class result across courses, each course's mean weighted by how many
//                  students have one (null when none has a result yet)
//      closed / graded  graded assessments closed / all graded assessments
//      work        how many graded items sit in each WORK group; the groups split the graded
//                  items, so they add up to all
// Every overall figure on the staff screens comes from here, computed once.
export function homeModel(payload) {
  let now = Date.now();
  if (payload && payload.now) now = payload.now;

  let rawCourses = [];
  if (payload && payload.courses) rawCourses = payload.courses;
  const courses = rawCourses
    .filter(c => !c.error)
    .map(c => courseModel(c, now));

  // add up the totals, one course at a time
  let students = 0;
  let closed = 0;
  let graded = 0;
  let ratedStudents = 0;
  let weightedPercents = 0;
  const items = [];
  for (const course of courses) {
    students = students + course.students;
    closed = closed + course.closed.length;
    graded = graded + course.graded.length;
    ratedStudents = ratedStudents + studentsWithResult(course);
    if (hasClassResult(course)) {
      weightedPercents =
        weightedPercents +
        course.classResult.percent * course.classResult.students;
    }
    for (const item of course.items) items.push(item);
  }

  let classAvg = null;
  if (ratedStudents) classAvg = weightedPercents / ratedStudents;

  // how many graded items sit in each work group
  const work = {};
  for (const group of WORK) {
    let count = 0;
    for (const item of items) {
      if (item.graded !== false && workOf(item) === group.key) count += 1;
    }
    work[group.key] = count;
  }

  return {
    now: now,
    courses: courses,
    totals: {
      students: students,
      classAvg: classAvg,
      closed: closed,
      graded: graded,
      work: work,
    },
    items: items,
  };
}

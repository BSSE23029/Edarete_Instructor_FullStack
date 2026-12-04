// The guide's sample data: three courses, a full class (the same people across the courses), assessments
// in every work group (to grade, open, upcoming, marked, no hand-ins), lectures on every weekday, CLOs,
// grades, staff and an outline, so no screen opens on an empty state. Same shapes
// the server sends. Names made up; every email is a dev.by.raza+guide alias.
//
// The guide's clock is pinned to NOW (trace.js), so "today", "due this week" and "closes in 2 days"
// line up with these dates. answer({ path, query }) answers per course / item / lecture asked for.
export const NOW = '2026-10-14T10:00:00.000Z'; // Wed 14 Oct 2026, 3 pm in Pakistan
const guideEmail = tag => `dev.by.raza+guide${tag ? `-${tag}` : ''}@gmail.com`;

// the signed-in person: two Instructor roles (two departments), so "Continue as" and "Switch role"
// have something to switch between. The web app serves the Instructor role only (APP_ROLES).
const PERMISSIONS = ['add_subcomponentmarks', 'view_courses', 'add_subcomponents', 'add_classcomponent', 'update_subcomponents', 'publish_obe_grades'];
const USER = { user_id: 9, first_name: 'Sana', last_name: 'Malik', email: guideEmail() };
const ROLES = [['Computer and Software Engineering', 501, 'Assistant Professor'], ['Computer Science', 502, 'Visiting Faculty']]
  .map(([department_name, id, designation_name]) => ({ user_id: 9, email: USER.email, user_role_designation_department_id: id, role_name: 'Instructor', designation_name, department_name }));
const permissionsOf = Object.fromEntries(ROLES.map(r => [r.user_role_designation_department_id, PERMISSIONS]));
// the saved session as store/index.js writes it
export const sampleSession = noRole => ({ token: 'guide', user: USER, roles: ROLES, permissions: permissionsOf, role: noRole ? null : ROLES[0] });
const T = (day, hhmm = '10:00') => { const [h, m] = hhmm.split(':').map(Number); return new Date(Date.UTC(2026, 9, day, h - 5, m)).toISOString(); }; // PKT -> UTC
const TM = (month, day, hhmm = '10:00') => { const [h, m] = hhmm.split(':').map(Number); return new Date(Date.UTC(2026, month - 1, day, h - 5, m)).toISOString(); };

// a seeded random, so the class looks the same on every load
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const between = (lo, hi) => Math.round(lo + rnd() * (hi - lo));

const NAMES = ['Ayesha Siddiqui', 'Bilal Khan', 'Fatima Noor', 'Hamza Ali', 'Maryam Naveed', 'Usman Ali', 'Zainab Tariq', 'Daniyal Zafar',
  'Hira Aslam', 'Abdullah Shah', 'Sara Javed', 'Omar Farooq', 'Mahnoor Iqbal', 'Ahmed Raza', 'Iqra Saleem', 'Talha Mehmood',
  'Areeba Qureshi', 'Saad Hussain', 'Noor Fatima', 'Hassan Butt', 'Laiba Shahid', 'Faizan Akhtar', 'Amna Riaz', 'Rayyan Malik'];

const COURSES = [
  { courseId: 30, courseCode: 'SE411T-B', courseName: 'Mobile Application Development', creditHours: 3, color: '#204585', type: 'Theory', size: 24 },
  { courseId: 31, courseCode: 'SE411L-B', courseName: 'Mobile Application Development Lab', creditHours: 1, color: '#2F8F5B', type: 'Lab', size: 24 },
  { courseId: 32, courseCode: 'CS301-A', courseName: 'Data Structures and Algorithms', creditHours: 3, color: '#8A5CC7', type: 'Theory', size: 20 },
];
// components and assessments per course: closed and marked, closed and waiting, open, upcoming
const PLAN = {
  30: {
    components: [['Assignment', 'assignment', 15], ['Quiz', 'quiz', 15], ['Mid exam', 'exam', 25], ['Final exam', 'exam', 45], ['Lecture', 'lecture', 0]],
    items: [
      ['Assignment 1', 0, T(10 - 30 + 30, '09:00').replace('2026-10-10', '2026-09-10'), TM(9, 16, '23:59'), 10, 'half'], // the guide opens this one: students still to mark
      ['Assignment 2', 0, TM(9, 28), TM(10, 6, '23:59'), 10, 'all'],
      ['Quiz 1', 1, TM(9, 23, '09:00'), TM(9, 23, '10:00'), 10, 'all'],
      ['Quiz 2', 1, TM(10, 7, '09:00'), TM(10, 7, '10:00'), 10, 'paper'],
      ['Quiz 3', 1, T(13, '09:00'), T(16, '23:59'), 10, 'open'],
      ['Mid exam', 2, TM(10, 8, '09:00'), TM(10, 8, '12:00'), 50, 'none-marked'],
      ['Assignment 3', 0, T(20, '09:00'), T(27, '23:59'), 10, 'upcoming'],
      ['Final exam', 3, TM(12, 20, '09:00'), TM(12, 20, '12:00'), 100, 'upcoming'],
    ],
    slots: [['Monday', '09:00', '10:30'], ['Wednesday', '14:00', '15:30'], ['Friday', '11:00', '12:30']],
  },
  31: {
    components: [['Lab', 'lab', 60], ['Project', 'project', 40], ['Lecture', 'lecture', 0]],
    items: [
      ['Lab 1', 0, TM(9, 9, '08:30'), TM(9, 9, '11:30'), 10, 'all'],
      ['Lab 2', 0, TM(9, 16, '08:30'), TM(9, 16, '11:30'), 10, 'all'],
      ['Lab 3', 0, TM(9, 30, '08:30'), TM(10, 2, '23:59'), 10, 'half'],
      ['Lab 4', 0, TM(10, 7, '08:30'), TM(10, 9, '23:59'), 10, 'half'],
      ['Lab 5', 0, T(14, '08:30'), T(15, '23:59'), 10, 'open'],
      ['Project proposal', 1, TM(9, 20), TM(10, 1, '23:59'), 20, 'all'],
      ['Project check-in', 1, TM(10, 5, '10:00'), TM(10, 5, '12:00'), 10, 'nohandin'], // closed, nobody handed in: "Missed"
      ['Project demo', 1, TM(11, 25, '09:00'), TM(11, 28, '17:00'), 80, 'upcoming'],
    ],
    slots: [['Tuesday', '08:30', '11:30'], ['Wednesday', '16:00', '18:00'], ['Thursday', '08:30', '11:30']],
  },
  32: {
    components: [['Assignment', 'assignment', 20], ['Quiz', 'quiz', 10], ['Mid exam', 'exam', 30], ['Final exam', 'exam', 40], ['Lecture', 'lecture', 0]],
    items: [
      ['Assignment 1', 0, TM(9, 12), TM(9, 22, '23:59'), 20, 'all'],
      ['Quiz 1', 1, TM(9, 29, '11:00'), TM(9, 29, '11:30'), 10, 'all'],
      ['Assignment 2', 0, TM(10, 1), TM(10, 11, '23:59'), 20, 'half'],
      ['Mid exam', 2, TM(10, 9, '09:00'), TM(10, 9, '12:00'), 50, 'all'],
      ['Quiz 2', 1, T(15, '11:00'), T(15, '11:30'), 10, 'upcoming'],
      ['Assignment 3', 0, T(14, '09:00'), T(21, '23:59'), 20, 'open'],
    ],
    slots: [['Monday', '11:00', '12:30'], ['Wednesday', '09:00', '10:30'], ['Thursday', '14:00', '15:30']],
  },
};
PLAN[30].items[0][2] = TM(9, 10, '09:00');

const STUDENTS = {};
const ASSESS = {}; // courseId -> assessments of /teaching/home
const MARKS_OF = {}; // subComponentId -> [{ enrollmentId, obtained|null, submitted }]
const COURSE_OF = {}; // subComponentId -> courseId
const HELD = {}; // courseId -> lectures held before this week (numbers this week's on from them)
const ABILITY = {}; // enrollmentId -> 0..1, so a student is consistently strong or weak

for (const c of COURSES) {
  STUDENTS[c.courseId] = NAMES.slice(0, c.size).map((name, i) => {
    const enrollmentId = c.courseId * 100 + i + 1;
    ABILITY[enrollmentId] = 0.35 + rnd() * 0.6;
    const reg = `BSSE23${String(i + 1).padStart(3, '0')}`; // one person, one number, in every course they sit
    return { enrollmentId, regNo: reg, regNum: reg, name };
  });
  const plan = PLAN[c.courseId];
  ASSESS[c.courseId] = plan.items.map(([name, comp, start, end, total, how], j) => {
    const subComponentId = c.courseId * 100 + j + 11;
    COURSE_OF[subComponentId] = c.courseId;
    const kind = plan.components[comp][1];
    const studs = STUDENTS[c.courseId];
    // closed work: everyone handed in (so no student opens on "Nothing handed in"); open work: 40% so far
    const handed = how === 'upcoming' || how === 'paper' || how === 'nohandin' ? 0 : how === 'open' ? Math.round(studs.length * 0.4) : studs.length;
    const marks = studs.map((s, k) => {
      const submitted = how !== 'paper' && k < handed;
      const markedNow = how === 'all' || how === 'paper' || (how === 'half' && k < Math.round(handed * 0.55));
      const obtained = markedNow && (submitted || how === 'paper') ? Math.min(total, Math.max(0, Math.round(total * (ABILITY[s.enrollmentId] + (rnd() - 0.5) * 0.25)))) : null;
      return { enrollmentId: s.enrollmentId, obtained, submitted };
    });
    MARKS_OF[subComponentId] = marks;
    return {
      subComponentId, componentId: c.courseId * 10 + comp + 1, kind, name, graded: true, totalMarks: total,
      weightage: Math.round(plan.components[comp][2] / plan.items.filter(x => x[1] === comp).length),
      startTime: start, endTime: end, submitted: handed, marked: marks.filter(m => m.obtained != null).length,
    };
  });
  // lectures held: one per weekly slot from Mon 7 Sep to Fri 9 Oct
  let held = 0;
  for (let d = new Date(Date.UTC(2026, 8, 7)); d < new Date(Date.UTC(2026, 9, 12)); d = new Date(d.getTime() + 86400000))
    if (plan.slots.some(x => x[0] === d.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }))) held++;
  HELD[c.courseId] = held;
}
// this week's lectures (Mon 12 to Fri 16 Oct, from the weekly slots) as /teaching/home items
// (graded: false), so the Home timetable draws them at their own times; numbered on from the held ones
const WEEK_LECTURES = {}; // courseId -> lecture items of /teaching/home
const WEEKDAY_OF = { Monday: 12, Tuesday: 13, Wednesday: 14, Thursday: 15, Friday: 16 };
for (const c of COURSES) {
  const plan = PLAN[c.courseId];
  const before = HELD[c.courseId];
  WEEK_LECTURES[c.courseId] = plan.slots.map(([day, start, end], i) => ({
    subComponentId: c.courseId * 1000 + before + i + 1, componentId: c.courseId * 10 + plan.components.length, kind: 'lecture',
    name: `Lecture ${before + i + 1}`, graded: false, totalMarks: 0, weightage: 0, startTime: T(WEEKDAY_OF[day], start), endTime: T(WEEKDAY_OF[day], end),
    submitted: 0, marked: 0,
  }));
}

const pct = (o, t) => (t ? Math.round((o / t) * 1000) / 10 : null);
// a student's result so far in a course: marked work, weighted equally
function resultOf(courseId, enrollmentId) {
  const got = ASSESS[courseId].map(a => { const m = MARKS_OF[a.subComponentId].find(x => x.enrollmentId === enrollmentId); return m && m.obtained != null ? m.obtained / a.totalMarks : null; }).filter(v => v != null);
  return got.length ? Math.round((got.reduce((s, v) => s + v, 0) / got.length) * 1000) / 10 : null;
}
const CLOS = {
  30: [['Explain the widget tree and the render cycle', 'C2'], ['Build screens with navigation and state', 'C3'], ['Connect an app to a REST API', 'C3'], ['Evaluate an app against usability rules', 'C5']],
  31: [['Set up and run a React Native project', 'P3'], ['Implement a feature end to end', 'P4'], ['Present and defend a working app', 'A3']],
  32: [['Analyse the complexity of an algorithm', 'C4'], ['Implement linked structures and trees', 'C3'], ['Choose a data structure for a problem', 'C5']],
};
const PLOS = [{ ploId: 24, code: 'PLO1', name: 'Engineering Knowledge' }, { ploId: 25, code: 'PLO2', name: 'Problem Analysis' }, { ploId: 26, code: 'PLO3', name: 'Design and Development' }, { ploId: 29, code: 'PLO6', name: 'Modern Tool Usage' }];
const closOf = id => CLOS[id].map(([description, level], i) => ({ cloId: id * 10 + i + 1, cloid: id * 10 + i + 1, code: `CLO${i + 1}`, label: `CLO${i + 1}`, number: String(i + 1), description, domain: level[0] === 'C' ? 'Cognitive' : level[0] === 'P' ? 'Psychomotor' : 'Affective', level, plos: [PLOS[i % PLOS.length]] }));
const course = id => COURSES.find(c => c.courseId === Number(id)) || COURSES[0];

function home() {
  return {
    now: NOW,
    coursesTaught: COURSES.length,
    courses: COURSES.map(c => {
      const studs = STUDENTS[c.courseId];
      const results = studs.map(s => resultOf(c.courseId, s.enrollmentId)).filter(v => v != null);
      return {
        courseId: c.courseId, courseCode: c.courseCode, courseName: c.courseName, creditHours: c.creditHours, color: c.color, students: studs.length,
        // the lecture component is left out, so no component row reads "Nothing yet"; this week's lectures
        // are still items (WEEK_LECTURES), for the timetable. policy: quizzes count the best N-1
        components: PLAN[c.courseId].components.map(([name, kind, weightage], i) => ({ componentId: c.courseId * 10 + i + 1, name, kind, graded: kind !== 'lecture', weightage,
          policy: kind === 'quiz' ? 'N-1' : 'N', cloIds: [c.courseId * 10 + (i % CLOS[c.courseId].length) + 1] })).filter(x => x.kind !== 'lecture'),
        assessments: [...ASSESS[c.courseId], ...WEEK_LECTURES[c.courseId]],
        classResult: { percent: Math.round((results.reduce((s, v) => s + v, 0) / results.length) * 10) / 10, students: results.length, values: results },
      };
    }),
  };
}
function item(courseId, subId) {
  const lecture = WEEK_LECTURES[courseId].find(x => x.subComponentId === Number(subId));
  if (lecture) { // a lecture of the timetable: no marks
    const status = new Date(lecture.endTime) < new Date(NOW) ? 'closed' : new Date(lecture.startTime) > new Date(NOW) ? 'upcoming' : 'open';
    return {
      courseId: Number(courseId), now: NOW, item: { ...lecture, status },
      summary: { students: STUDENTS[courseId].length, submitted: 0, graded: 0, notGraded: 0 },
      students: STUDENTS[courseId].map(s => ({ ...s, mark: null, clos: [], submission: { state: 'missing' } })),
    };
  }
  const a = ASSESS[courseId].find(x => x.subComponentId === Number(subId)) || ASSESS[courseId][0];
  const marks = MARKS_OF[a.subComponentId];
  const clos = closOf(courseId);
  const status = new Date(a.endTime) < new Date(NOW) ? 'closed' : new Date(a.startTime) > new Date(NOW) ? 'upcoming' : 'open';
  return {
    courseId: Number(courseId), now: NOW,
    item: { subComponentId: a.subComponentId, componentId: a.componentId, name: a.name, kind: a.kind, graded: true, totalMarks: a.totalMarks, startTime: a.startTime, endTime: a.endTime, status },
    summary: { students: marks.length, submitted: marks.filter(m => m.submitted).length, graded: marks.filter(m => m.obtained != null).length, notGraded: marks.filter(m => m.submitted && m.obtained == null).length },
    students: STUDENTS[courseId].map(s => {
      const m = marks.find(x => x.enrollmentId === s.enrollmentId);
      return { ...s, mark: m.obtained != null ? { obtained: m.obtained } : null, clos: [{ label: clos[0].label }], submission: { state: m.submitted ? 'submitted' : 'missing' } };
    }),
  };
}
function marksSheet(subId) {
  const courseId = COURSE_OF[subId] || 30;
  const a = ASSESS[courseId].find(x => x.subComponentId === Number(subId)) || ASSESS[courseId][0];
  const qs = [Math.round(a.totalMarks * 0.4), Math.round(a.totalMarks * 0.3)];
  qs.push(a.totalMarks - qs[0] - qs[1]);
  const questions = qs.map((maxMarks, i) => ({ questionId: a.subComponentId * 10 + i + 1, questionNum: String(i + 1), maxMarks }));
  return {
    subcomponent: { name: a.name, courseCode: course(courseId).courseCode, totalMarks: a.totalMarks, questions },
    students: STUDENTS[courseId].map(s => {
      const m = MARKS_OF[a.subComponentId].find(x => x.enrollmentId === s.enrollmentId);
      let left = m.obtained;
      const questionMarks = m.obtained == null ? [] : questions.map((q, i) => { const v = i === questions.length - 1 ? left : Math.min(q.maxMarks, Math.round(m.obtained * (q.maxMarks / a.totalMarks))); left -= v; return { questionId: q.questionId, marks: Math.max(0, Math.min(q.maxMarks, v)) }; });
      return { ...(s.enrollmentId % 100 === 14 ? { work: { comment: 'Good structure. Show the working for Q2.', photoUrl: null } } : {}), enrollmentId: s.enrollmentId, studentName: s.name, regNum: s.regNum, gradebook: { obtained: m.obtained }, questionMarks, ...(m.submitted ? { submission: { submittedAt: a.endTime.slice(0, 10) + ' 21:40:00' } } : {}) };
    }),
  };
}
function bundle(subId) {
  const courseId = COURSE_OF[subId] || 30;
  const clos = closOf(courseId);
  const sheet = marksSheet(subId);
  const a = ASSESS[courseId].find(x => x.subComponentId === Number(subId)) || ASSESS[courseId][0];
  // the saved fields the wizard fills itself from when editing (draftFromBundle, logic/assessment.js)
  const saved = { subcomponent_subComponentNum: a.name, subcomponent_startTime: a.startTime, subcomponent_endTime: a.endTime, subcomponent_totalMarks: a.totalMarks, subcomponent_weightage: a.weightage, subcomponent_isPublic: 1, componentId: a.componentId };
  return [{ ...saved, questions: JSON.stringify(sheet.subcomponent.questions.map((q, i) => ({ id: q.questionId, questionMarks: q.maxMarks, duration: 300, qType: 'textfield', codeContent: JSON.stringify({ pre: { style: `<p>Question ${i + 1}: ${['Explain the widget tree', 'Write the reducer', 'Draw the navigation stack'][i] || 'Answer'}</p>` } }), cloid: [String(clos[i % clos.length].cloId)] }))) }];
}
function classReport(courseId) {
  const studs = STUDENTS[courseId];
  const rows = studs.map(s => ({ s, p: resultOf(courseId, s.enrollmentId) })).sort((x, y) => (y.p ?? -1) - (x.p ?? -1));
  const closed = ASSESS[courseId].filter(a => new Date(a.endTime) < new Date(NOW));
  const bands = Array.from({ length: 10 }, (_, i) => ({ band: `${i * 10}–${i * 10 + 9}`, from: i * 10, to: i * 10 + 9, count: rows.filter(r => r.p != null && Math.min(9, Math.floor(r.p / 10)) === i).length }));
  const stat = vals => { const v = [...vals].sort((a, b) => a - b); const q = f => v[Math.min(v.length - 1, Math.floor(f * (v.length - 1)))]; return { avg: Math.round((v.reduce((s, x) => s + x, 0) / v.length) * 10) / 10, median: q(0.5), q1: q(0.25), q3: q(0.75), min: v[0], max: v[v.length - 1] }; };
  const clos = closOf(courseId);
  return {
    courseId: Number(courseId), now: NOW, students: studs.length,
    overall: rows.map((r, i) => ({ ...r.s, percent: r.p, rank: i + 1, submitted: closed.length - between(0, 1), missed: between(0, 1), notGraded: between(0, 1) })),
    distribution: bands.filter(b => b.count),
    assessments: closed.map(a => {
      const got = MARKS_OF[a.subComponentId].filter(m => m.obtained != null).map(m => m.obtained);
      // the box-plot figures in percent of the item's total, as CourseResults draws them against the 50% pass line
      const s = got.length ? stat(got.map(g => Math.round((g / a.totalMarks) * 1000) / 10)) : { avg: null, median: null, q1: null, q3: null, min: null, max: null };
      const comp = PLAN[courseId].components[a.componentId - courseId * 10 - 1];
      return { subComponentId: a.subComponentId, componentId: a.componentId, componentName: comp ? comp[0] : 'Assessment', kind: a.kind, name: a.name, endTime: a.endTime, totalMarks: a.totalMarks, marked: a.marked, submitted: a.submitted, ...s, buckets: Array.from({ length: 5 }, (_, i) => got.filter(g => Math.min(4, Math.floor((g / a.totalMarks) * 5)) === i).length) };
    }),
    clo: { clos: clos.map((c, i) => ({ ...c, questions: 4 + i, notCounted: 0, students: studs.length, avgPercent: 48 + i * 9 + (courseId % 3) * 4, attained: Math.round(studs.length * (0.45 + i * 0.12)), attainedPercent: Math.round((0.45 + i * 0.12) * 100) })), scored: clos.length, met: clos.length - 1 },
  };
}
function timetable(courseId) {
  return { courseId: Number(courseId), enabled: true, slots: PLAN[course(courseId).courseId].slots.map(([day, start, end], i) => ({ scheduleId: Number(courseId) * 10 + i + 1, day, start, end, lectures: 1 })) };
}
function attainment(courseId) {
  const c = course(courseId), clos = closOf(c.courseId), studs = STUDENTS[c.courseId];
  return {
    course: { courseId: c.courseId, courseCode: c.courseCode },
    definition: { marksKpi: 50, studentKpi: 50, marksKpiDisplay: '50%', studentKpiDisplay: '50%' },
    clos: clos.map((cl, i) => {
      const avg = 44 + i * 11 + (c.courseId % 3) * 3, met = Math.round(studs.length * (0.4 + i * 0.15));
      return { cloId: cl.cloId, code: cl.code, assessments: 3 + i, classAverage: { value: avg, display: `${avg}%` }, studentsAssessed: studs.length, studentsMet: met, metShare: { value: Math.round((met / studs.length) * 100), display: `${Math.round((met / studs.length) * 100)}%` }, attained: met / studs.length >= 0.5, studentsMetDisplay: `${met} / ${studs.length}`, attainedDisplay: met / studs.length >= 0.5 ? 'Attained' : 'Not attained' };
    }),
    students: studs.map(s => ({ ...s, inObe: true, clos: clos.map(cl => { const v = Math.round(ABILITY[s.enrollmentId] * 100); return { cloId: cl.cloId, percent: { value: v, display: `${v}%` }, met: v >= 50 }; }) })),
    viewer: { isStaff: true },
  };
}
function outcomes(courseId) {
  const c = course(courseId);
  return { course: { courseId: c.courseId, courseCode: c.courseCode }, clos: closOf(c.courseId).map((cl, i) => ({ cloId: cl.cloId, code: cl.code, name: `CLO-${i + 1}`, description: cl.description, bloom: { domain: cl.domain, level: cl.level }, plos: cl.plos, evidence: { questions: 4 + i, activities: 2, notCounted: 0 } })) };
}
const STAFF_OF = { 30: [['Hina Shah', 'Instructor'], ['Omar Farooq', 'TA']], 31: [['Hina Shah', 'Instructor'], ['Zara Khan', 'Lab Engineer'], ['Omar Farooq', 'TA']], 32: [['Sana Malik', 'Instructor'], ['Hamza Ali', 'TA']] };
function outline(courseId) {
  const c = course(courseId), plan = PLAN[c.courseId], clos = closOf(c.courseId);
  return {
    courseId: c.courseId, enabled: { outline: true }, revision: 3,
    header: { code: c.courseCode, title: c.courseName, creditHours: String(c.creditHours), type: c.type, semester: { semesterId: 6, name: '2026Fall' } },
    staff: STAFF_OF[c.courseId].map(([name, role]) => ({ role, name, email: guideEmail(name.split(' ')[0].toLowerCase()) })),
    clos: clos.map(cl => ({ cloId: cl.cloId, code: cl.code, description: cl.description, bloomLevel: cl.level, plos: cl.plos.map(p => p.code) })),
    components: plan.components.filter(x => x[1] !== 'lecture').map(([name, , weightage], i) => ({ componentId: c.courseId * 10 + i + 1, name, graded: true, weightage, cloIds: [clos[i % clos.length].cloId] })),
    weightTotal: plan.components.reduce((s, x) => s + x[2], 0),
    schedule: Array.from({ length: 6 }, (_, i) => ({ week: i + 1, topic: ['Introduction and setup', 'Components and props', 'State and hooks', 'Lists and navigation', 'Networking', 'Redux Toolkit'][i] })),
    sections: [{ title: 'Grading', body: 'Assignments, quizzes, a mid and a final exam.' }],
    materials: [{ title: 'Lecture slides', url: 'https://example.com/slides' }],
    readings: [{ title: 'React Native docs', url: 'https://reactnative.dev' }],
    prerequisites: [{ code: 'CS200', title: 'Object Oriented Programming' }],
  };
}
function staff(courseId) {
  const c = course(courseId);
  const perms = ['add_subcomponentmarks', 'update_subcomponentmarks', 'add_subcomponents', 'update_subcomponents', 'add_classcomponent', 'publish_obe_grades'];
  return {
    courseId: c.courseId, mayDelegate: true, appointableRoles: ['TA', 'Lab Engineer'],
    grantablePermissions: perms.map((permissionName, i) => ({ permissionName, permissionId: i + 1 })),
    staff: STAFF_OF[c.courseId].map(([name, role], i) => ({ urdd: c.courseId * 10 + i + 1, name, role, ...(role === 'Instructor' ? {} : { permissions: perms.slice(0, 2 * i) }) })),
    candidates: [['Ali Hassan', 'ali.hassan'], ['Mehwish Arif', 'mehwish.arif'], ['Kamran Siddiq', 'kamran.siddiq']].map(([name, e], i) => ({ userId: 800 + i, name, email: guideEmail(e), roles: [] })),
  };
}
function closReply(courseId) {
  return { courseId: Number(courseId), plos: PLOS, clos: closOf(course(courseId).courseId), may: { add: true, edit: true, remove: true, map: true } };
}

// ---- grades (Results > Grades): the server's two schemes, a preview and a publish ----
const SCHEMES = {
  absolute: [['F', 0], ['D', 50], ['D+', 53], ['C-', 57], ['C', 60], ['C+', 65], ['B-', 70], ['B', 73], ['B+', 77], ['A-', 80], ['A', 85], ['A+', 95]],
  relative_sigma: [['D', -8 / 3], ['D+', -7 / 3], ['C-', -2], ['C', -5 / 3], ['C+', -4 / 3], ['B-', -1], ['B', -1 / 2], ['B+', 1 / 2], ['A-', 1], ['A', 3 / 2], ['A+', 2]],
};
function gradingSchemes() {
  return { schemes: [{ key: 'absolute', label: 'Absolute' }, { key: 'relative_sigma', label: 'Relative (σ ladder)' }], gradeOrder: ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'F'], passFloor: 50 };
}
function gradingPreview(courseId) {
  const studs = STUDENTS[courseId].map(s => ({ s, p: resultOf(courseId, s.enrollmentId) })).filter(r => r.p != null).sort((a, b) => b.p - a.p);
  const n = studs.length, mean = studs.reduce((t, r) => t + r.p, 0) / n;
  const sigma = Math.sqrt(studs.reduce((t, r) => t + (r.p - mean) ** 2, 0) / n);
  const cutoffs = {
    absolute: Object.fromEntries(SCHEMES.absolute),
    relative_sigma: { F: 0, ...Object.fromEntries(SCHEMES.relative_sigma.map(([g, k]) => [g, Math.round((mean + k * sigma * 0.7) * 100) / 100])) },
  };
  const gradeOf = (scheme, p) => Object.entries(cutoffs[scheme]).filter(([, min]) => p >= min).sort((a, b) => b[1] - a[1])[0][0];
  const students = studs.map((r, i) => ({ enrollmentId: r.s.enrollmentId, regNum: r.s.regNum, name: r.s.name, percent: r.p, percentDisplay: `${r.p.toFixed(1)}%`, rank: i + 1, grades: { absolute: gradeOf('absolute', r.p), relative_sigma: gradeOf('relative_sigma', r.p) } }));
  const distribution = Object.fromEntries(Object.keys(cutoffs).map(k => [k, Object.fromEntries(gradingSchemes().gradeOrder.map(g => { const c = students.filter(x => x.grades[k] === g).length; return [g, { count: c, percent: Math.round((c / n) * 10000) / 100 }]; }))]));
  return { course: { courseId, courseCode: course(courseId).courseCode }, cohort: { n, mean, sigma, meanDisplay: `${mean.toFixed(2)}%`, sigmaDisplay: sigma.toFixed(2) }, cutoffs, distribution, students, checksums: { absolute: `sample-${courseId}-abs`, relative_sigma: `sample-${courseId}-rel` }, publishBlockers: [] };
}
function gradingPublish(b) {
  const prev = gradingPreview(course(b.course_id).courseId);
  const diff = prev.students.map(x => ({ enrollmentId: x.enrollmentId, regNum: x.regNum, name: x.name, percentDisplay: x.percentDisplay, before: null, after: x.grades[b.scheme] || x.grades.absolute, action: 'set' }));
  const dry = b.dryRun !== false;
  return { dryRun: dry, published: !dry, written: dry ? 0 : diff.length, wouldWrite: diff.length, unchanged: 0, diff, revert: { course_id: Number(b.course_id), rows: diff.map(d => ({ enrollmentId: d.enrollmentId, grade: null })) } };
}

// ---- OBE: question CLO tags ----
function activityClos(b) {
  const subId = Number(b.sub_component_id), courseId = COURSE_OF[subId] || 30, clos = closOf(courseId);
  const saved = JSON.parse(bundle(subId)[0].questions);
  const want = new Map((b.questions || []).map(q => [Number(q.question_id), (q.cloIds || []).map(Number)]));
  const tag = ids => ({ cloIds: ids, clos: ids.map(id => ({ cloId: id, cloCode: (clos.find(c => c.cloId === id) || {}).code })) });
  const questions = saved.map((q, i) => {
    const before = q.cloid.map(Number), after = want.has(q.id) ? want.get(q.id) : before;
    return { questionId: q.id, label: `Q${i + 1}`, before: tag(before), after: tag(after), changed: String(before) !== String(after) };
  });
  return { dryRun: b.dryRun !== false, changed: questions.some(q => q.changed), written: b.dryRun === false, questions, revert: { sub_component_id: subId, questions: questions.map(q => ({ question_id: q.questionId, cloIds: q.before.cloIds })) }, warnings: [] };
}

// ---- one student's report (Results > By student) ----
function studentReport(courseId, enrollmentId) {
  const c = course(courseId), s = STUDENTS[c.courseId].find(x => x.enrollmentId === Number(enrollmentId)) || STUDENTS[c.courseId][0];
  const rows = classReport(c.courseId).overall, me = rows.find(r => r.enrollmentId === s.enrollmentId);
  const assessments = ASSESS[c.courseId].filter(a => new Date(a.endTime) < new Date(NOW)).map(a => {
    const m = MARKS_OF[a.subComponentId].find(x => x.enrollmentId === s.enrollmentId);
    const comp = PLAN[c.courseId].components[a.componentId - c.courseId * 10 - 1];
    return { subComponentId: a.subComponentId, componentName: comp ? comp[0] : 'Assessment', kind: a.kind, name: a.name, obtained: m.obtained, totalMarks: a.totalMarks, percent: m.obtained == null ? null : pct(m.obtained, a.totalMarks), status: m.obtained != null ? 'marked' : m.submitted ? 'submitted' : 'missing' };
  });
  const v = Math.round(ABILITY[s.enrollmentId] * 100);
  return { courseId: c.courseId, now: NOW, student: { enrollmentId: s.enrollmentId, name: s.name, regNum: s.regNum }, overall: { percent: me.percent, rank: me.rank, of: rows.length }, assessments, clos: closOf(c.courseId).map((cl, i) => ({ cloId: cl.cloId, code: cl.code, percent: Math.max(0, Math.min(100, v - 8 + i * 6)), met: v - 8 + i * 6 >= 50 })) };
}

// ---- question suggestions: the Bloom dictionary (verbs per level) ----
function suggest(courseId) {
  return { courseId: Number(courseId), threshold: 50, clos: closOf(course(courseId).courseId).map(c => ({ cloid: c.cloId, level: c.level })), dictionaryVersion: 'sample-1', dictionary: { levels: {
    C1: ['define', 'list', 'name', 'state', 'recall', 'identify'], C2: ['explain', 'describe', 'summarise', 'compare', 'classify'],
    C3: ['apply', 'use', 'implement', 'write', 'solve', 'build', 'compute'], C4: ['analyse', 'debug', 'differentiate', 'examine', 'trace'],
    C5: ['evaluate', 'justify', 'critique', 'assess', 'argue'], C6: ['design', 'create', 'develop', 'propose', 'plan'],
  } } };
}

const ROUTES = {
  '/teaching/home': q => { const h = home(); if (q.course_ids != null) { const ids = String(q.course_ids).split(',').map(Number); h.courses = h.courses.filter(c => ids.includes(c.courseId)); h.coursesTaught = h.courses.length; } return h; },
  '/teaching/item': q => item(course(q.course_id).courseId, q.sub_component_id),
  '/marking/subcomponent': q => marksSheet(Number(q.subComponentId)),
  '/teaching/course/clos': q => closReply(q.course_id),
  '/obe/course/clo/attainment': q => attainment(q.course_id),
  '/teaching/report/class': q => classReport(course(q.course_id).courseId),
  '/teaching/timetable': q => timetable(q.course_id),
  '/obe/course/outcomes': q => outcomes(q.course_id),
  '/course/outline': q => outline(q.course_id),
  '/course/staff': q => staff(q.courseId ?? q.course_id),
  '/SubcomponentBundleEdit': q => bundle(Number(q.id)),
  '/teaching/report/student': q => studentReport(q.course_id, q.enrollment_id),
  '/teaching/suggest': q => suggest(q.course_id),
};
// writes that answer with data (a preview, a dry run); every other write answers "saved"
const WRITES = {
  '/course/grading/preview': b => gradingPreview(course(b.course_id).courseId),
  '/obe/course/grading/publish': b => gradingPublish(b),
  '/obe/course/grading/revert': b => ({ reverted: (b.rows || []).length }),
  '/obe/activity/clos': b => activityClos(b),
  '/teaching/lectures': b => ({
    courseId: Number(b.course_id),
    created: (b.sessions || []).map((x, i) => ({ subComponentId: Number(b.course_id) * 1000 + 500 + i, name: `Lecture ${i + 1}`, start: x.start, end: x.end, attendanceRows: 0 })),
    skipped: [],
  }),
};
// writes (save marks, a new component ...) answer "saved" unless WRITES has them
export const answer = async ({ path, method = 'GET', query = {}, body = {} } = {}) => {
  const route = ROUTES[path];
  // sign-in: step 1 "emails" a code (nothing is sent), step 2 accepts any 6 characters
  if (path === '/login') {
    return { data: Number(query.step) === 2
      ? { access_token: 'guide', user: USER, user_roles_designations_departments: ROLES, user_permissions: permissionsOf }
      : { message: 'Code sent (sample data: no email is sent)' } };
  }
  if (method !== 'GET') return { data: WRITES[path] ? WRITES[path](body || {}) : { message: 'Saved (sample data: nothing is sent anywhere)', skipped: [] } };
  return { data: route ? JSON.parse(JSON.stringify(route(query || {}))) : {} };
};

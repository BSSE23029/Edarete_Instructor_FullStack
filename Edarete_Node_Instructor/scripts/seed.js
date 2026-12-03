// `npm run seed`: wipe this project's database and fill it with a working semester.
//
// The plan is the phone app's own sample data (docs/screen-guide/web/sample-data.js in
// Edarete_Mobile_Instructor): three courses, one class of 24, assessments in every state
// (marked, half marked, open, upcoming, nothing handed in), CLOs, PLOs, staff and an outline.
// The dates are moved so the semester is "now": whatever day you seed, there is work to mark,
// work still open and lectures this week. A seeded random keeps every run the same.
//
// Sign in as   hina.shah@itu.edu.pk   (teaches all three courses)
//         or   sana.malik@itu.edu.pk  (teaches CS301 only)
// The code is printed in the server console (or is DEV_FIXED_OTP from .env).
const mongo = require('../src/db/mongo');
const config = require('../src/config');
const { kindOfName } = require('../src/services/kinds');

const DAY = 24 * 60 * 60 * 1000;
// the sample's "now" was Wed 14 Oct 2026, 15:00 in Pakistan; move everything by whole days
const SAMPLE_NOW = Date.UTC(2026, 9, 14, 10, 0);
const SHIFT = Math.round((Date.now() - SAMPLE_NOW) / DAY) * DAY;
// a Pakistan wall-clock time in 2026 (month 1-12) -> Date, moved into the present
const at = (month, day, hhmm = '10:00') => {
  const [h, m] = hhmm.split(':').map(Number);
  return new Date(Date.UTC(2026, month - 1, day, h - 5, m) + SHIFT);
};

let seed = 7;
const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const NAMES = ['Ayesha Siddiqui', 'Bilal Khan', 'Fatima Noor', 'Hamza Ali', 'Maryam Naveed', 'Usman Ali', 'Zainab Tariq', 'Daniyal Zafar',
  'Hira Aslam', 'Abdullah Shah', 'Sara Javed', 'Omar Farooq', 'Mahnoor Iqbal', 'Ahmed Raza', 'Iqra Saleem', 'Talha Mehmood',
  'Areeba Qureshi', 'Saad Hussain', 'Noor Fatima', 'Hassan Butt', 'Laiba Shahid', 'Faizan Akhtar', 'Amna Riaz', 'Rayyan Malik'];

const PLOS = [
  ['PLO1', 'Engineering Knowledge'],
  ['PLO2', 'Problem Analysis'],
  ['PLO3', 'Design and Development'],
  ['PLO6', 'Modern Tool Usage'],
];

// [code, name, credit hours, colour, type, class size, CLOs, components, items, weekly slots, staff]
const COURSES = [
  {
    code: 'SE411T-B', name: 'Mobile Application Development', ch: 3, color: '#204585', type: 'Theory', size: 24,
    clos: [['Explain the widget tree and the render cycle', 'C2'], ['Build screens with navigation and state', 'C3'], ['Connect an app to a REST API', 'C3'], ['Evaluate an app against usability rules', 'C5']],
    components: [['Assignment', 15, 'N'], ['Quiz', 15, 'N-1'], ['Mid exam', 25, 'N'], ['Final exam', 45, 'N']],
    items: [
      ['Assignment 1', 0, at(9, 10, '09:00'), at(9, 16, '23:59'), 10, 'half'],
      ['Assignment 2', 0, at(9, 28), at(10, 6, '23:59'), 10, 'all'],
      ['Quiz 1', 1, at(9, 23, '09:00'), at(9, 23, '10:00'), 10, 'all'],
      ['Quiz 2', 1, at(10, 7, '09:00'), at(10, 7, '10:00'), 10, 'paper'],
      ['Quiz 3', 1, at(10, 13, '09:00'), at(10, 16, '23:59'), 10, 'open'],
      ['Mid exam', 2, at(10, 8, '09:00'), at(10, 8, '12:00'), 50, 'none-marked'],
      ['Assignment 3', 0, at(10, 20, '09:00'), at(10, 27, '23:59'), 10, 'upcoming'],
      ['Final exam', 3, at(12, 20, '09:00'), at(12, 20, '12:00'), 100, 'upcoming'],
    ],
    slots: [['Monday', '09:00', '10:30'], ['Wednesday', '14:00', '15:30'], ['Friday', '11:00', '12:30']],
    staff: [['hina.shah', 'Instructor'], ['omar.farooq', 'TA']],
  },
  {
    code: 'SE411L-B', name: 'Mobile Application Development Lab', ch: 1, color: '#2F8F5B', type: 'Lab', size: 24,
    clos: [['Set up and run a React Native project', 'P3'], ['Implement a feature end to end', 'P4'], ['Present and defend a working app', 'A3']],
    components: [['Lab', 60, 'N'], ['Project', 40, 'N']],
    items: [
      ['Lab 1', 0, at(9, 9, '08:30'), at(9, 9, '11:30'), 10, 'all'],
      ['Lab 2', 0, at(9, 16, '08:30'), at(9, 16, '11:30'), 10, 'all'],
      ['Lab 3', 0, at(9, 30, '08:30'), at(10, 2, '23:59'), 10, 'half'],
      ['Lab 4', 0, at(10, 7, '08:30'), at(10, 9, '23:59'), 10, 'half'],
      ['Lab 5', 0, at(10, 14, '08:30'), at(10, 15, '23:59'), 10, 'open'],
      ['Project proposal', 1, at(9, 20), at(10, 1, '23:59'), 20, 'all'],
      ['Project check-in', 1, at(10, 5, '10:00'), at(10, 5, '12:00'), 10, 'nohandin'],
      ['Project demo', 1, at(11, 25, '09:00'), at(11, 28, '17:00'), 80, 'upcoming'],
    ],
    slots: [['Tuesday', '08:30', '11:30'], ['Wednesday', '16:00', '18:00'], ['Thursday', '08:30', '11:30']],
    staff: [['hina.shah', 'Instructor'], ['zara.khan', 'Lab Engineer'], ['omar.farooq', 'TA']],
  },
  {
    code: 'CS301-A', name: 'Data Structures and Algorithms', ch: 3, color: '#8A5CC7', type: 'Theory', size: 20,
    clos: [['Analyse the complexity of an algorithm', 'C4'], ['Implement linked structures and trees', 'C3'], ['Choose a data structure for a problem', 'C5']],
    components: [['Assignment', 20, 'N'], ['Quiz', 10, 'N-1'], ['Mid exam', 30, 'N'], ['Final exam', 40, 'N']],
    items: [
      ['Assignment 1', 0, at(9, 12), at(9, 22, '23:59'), 20, 'all'],
      ['Quiz 1', 1, at(9, 29, '11:00'), at(9, 29, '11:30'), 10, 'all'],
      ['Assignment 2', 0, at(10, 1), at(10, 11, '23:59'), 20, 'half'],
      ['Mid exam', 2, at(10, 9, '09:00'), at(10, 9, '12:00'), 50, 'all'],
      ['Quiz 2', 1, at(10, 15, '11:00'), at(10, 15, '11:30'), 10, 'upcoming'],
      ['Assignment 3', 0, at(10, 14, '09:00'), at(10, 21, '23:59'), 20, 'open'],
    ],
    slots: [['Monday', '11:00', '12:30'], ['Wednesday', '09:00', '10:30'], ['Thursday', '14:00', '15:30']],
    staff: [['hina.shah', 'Instructor'], ['sana.malik', 'Instructor'], ['hamza.ali', 'TA']],
  },
];

const PEOPLE = [
  ['hina.shah', 'Hina', 'Shah', 'Instructor', 'Assistant Professor'],
  ['sana.malik', 'Sana', 'Malik', 'Instructor', 'Lecturer'],
  ['omar.farooq', 'Omar', 'Farooq', null],
  ['zara.khan', 'Zara', 'Khan', null],
  ['hamza.ali', 'Hamza', 'Ali', null],
  ['ali.hassan', 'Ali', 'Hassan', null],
  ['mehwish.arif', 'Mehwish', 'Arif', null],
  ['kamran.siddiq', 'Kamran', 'Siddiq', null],
];
const ASSISTANT_GRANTS = ['add_subcomponentmarks', 'update_subcomponentmarks'];
const QUESTION_TEXT = ['Explain the idea in your own words', 'Write the code for it', 'Trace it on the given input', 'Compare the two approaches'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

async function main() {
  await mongo.client.connect();
  await mongo.client.db(config.mongoDb).dropDatabase();
  await mongo.connect(); // collections, validators and indexes again
  const col = mongo.col;
  const id = name => mongo.nextId(name);

  // PLOs
  const ploIds = [];
  for (const [code, name] of PLOS) {
    const _id = await id('plos');
    await col('plos').insertOne({ _id, code, name });
    ploIds.push(_id);
  }

  // people (the instructors have a sign-in role)
  const userIdOf = {};
  for (const [handle, first, last, role, designation] of PEOPLE) {
    const _id = await id('users');
    const roles = role ? [{ urdd: await id('urdd'), role_name: role, designation_name: designation, department_name: 'Computer and Software Engineering' }] : [];
    await col('users').insertOne({ _id, email: `${handle}@itu.edu.pk`, first_name: first, last_name: last, roles, createdAt: new Date() });
    userIdOf[handle] = _id;
  }

  // students: one person, one registration number, in every course they sit
  const studentIds = [];
  for (let i = 0; i < NAMES.length; i++) {
    const _id = await id('students');
    await col('students').insertOne({ _id, name: NAMES[i], regNum: `BSSE23${String(i + 1).padStart(3, '0')}` });
    studentIds.push(_id);
  }

  // the semester's weeks: lectures from 6 weeks back to 10 weeks ahead
  const today = new Date();
  const monday = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - ((today.getUTCDay() + 6) % 7)));
  const semesterStart = new Date(monday.getTime() - 6 * 7 * DAY);
  const semesterEnd = new Date(monday.getTime() + 10 * 7 * DAY);

  let totalItems = 0;
  let totalMarks = 0;
  for (const c of COURSES) {
    const courseId = await id('courses');
    const staff = [];
    for (const [handle, role] of c.staff)
      staff.push({ urdd: await id('urdd'), userId: userIdOf[handle], role, permissions: role === 'Instructor' ? [] : ASSISTANT_GRANTS });
    const slots = [];
    for (const [day, start, end] of c.slots) slots.push({ scheduleId: await id('slots'), day, start, end });
    await col('courses').insertOne({
      _id: courseId,
      courseCode: c.code,
      courseName: c.name,
      creditHours: c.ch,
      color: c.color,
      type: c.type,
      semester: { semesterId: 6, name: `${today.getUTCFullYear()}${today.getUTCMonth() < 6 ? 'Spring' : 'Fall'}` },
      staff,
      slots,
      outline: {
        revision: 3,
        schedule: ['Introduction and setup', 'Components and props', 'State and hooks', 'Lists and navigation', 'Networking', 'Redux and sagas'].map((topic, i) => ({ week: i + 1, topic })),
        sections: [{ title: 'Grading', body: c.components.map(([n, w]) => `${n} ${w}%`).join(', ') + '.' }],
        materials: [{ title: 'Lecture slides', url: 'https://example.com/slides' }],
        readings: [{ title: 'React Native docs', url: 'https://reactnative.dev' }],
        prerequisites: [{ code: 'CS200', title: 'Object Oriented Programming' }],
      },
    });

    // CLOs
    const cloIds = [];
    for (let i = 0; i < c.clos.length; i++) {
      const [description, level] = c.clos[i];
      const _id = await id('clos');
      await col('clos').insertOne({ _id, courseId, code: `CLO${i + 1}`, description, level, ploIds: [ploIds[i % ploIds.length]] });
      cloIds.push(_id);
    }

    // components
    const compIds = [];
    for (let i = 0; i < c.components.length; i++) {
      const [name, weightage, policy] = c.components[i];
      const _id = await id('components');
      await col('components').insertOne({ _id, courseId, name, kind: kindOfName(name), graded: true, weightage, policy, color: null, cloIds: [cloIds[i % cloIds.length]] });
      compIds.push(_id);
    }
    const lectureComp = await id('components');
    await col('components').insertOne({ _id: lectureComp, courseId, name: 'Lecture', kind: 'lecture', graded: false, weightage: 0, policy: null, color: null, cloIds: [] });

    // the class
    const enrollments = [];
    for (let i = 0; i < c.size; i++) {
      const _id = await id('enrollments');
      await col('enrollments').insertOne({ _id, courseId, studentId: studentIds[i] });
      enrollments.push({ _id, ability: 0.35 + rnd() * 0.6 });
    }

    // assessments, each with 2-3 questions tagged with CLOs, and their marks
    for (const [name, compIndex, startTime, endTime, total, how] of c.items) {
      const qs = total >= 20 ? [0.4, 0.3, 0.3] : [0.6, 0.4];
      const maxes = qs.map(f => Math.round(total * f));
      maxes[maxes.length - 1] = total - maxes.slice(0, -1).reduce((s, v) => s + v, 0);
      const questions = [];
      for (let i = 0; i < maxes.length; i++) {
        questions.push({
          questionId: await id('questions'),
          questionNum: String(i + 1),
          maxMarks: maxes[i],
          cloIds: [cloIds[(compIndex + i) % cloIds.length]],
          qType: 'textfield',
          codeContent: JSON.stringify({ pre: { style: `<p>Question ${i + 1}: ${QUESTION_TEXT[i % QUESTION_TEXT.length]}</p>` }, code: {}, post: { style: '' } }),
          duration: '600',
          inObe: true,
          answerLines: '',
          modelAnswer: '',
        });
      }
      const itemId = await id('subcomponents');
      await col('subcomponents').insertOne({
        _id: itemId,
        courseId,
        componentId: compIds[compIndex],
        kind: kindOfName(c.components[compIndex][0]),
        name,
        graded: true,
        totalMarks: total,
        weightage: null,
        startTime,
        endTime,
        lateUntil: null,
        isPublic: true,
        questions,
        bundle: { subcomponent_isPublic: true, advanced_allowLateSubmission: false, advanced_sendNotifications: true, advanced_quizSkipMode: 'off', advanced_quizSkipLimit: 3, advanced_quizCumulativeTime: false },
        createdAt: new Date(),
      });
      totalItems++;

      // who handed in, and who is marked
      const n = enrollments.length;
      const handed = ['upcoming', 'paper', 'nohandin'].includes(how) ? 0 : how === 'open' ? Math.round(n * 0.4) : n;
      const rows = [];
      enrollments.forEach((e, k) => {
        const submitted = how !== 'paper' && k < handed;
        const markedNow = how === 'all' || how === 'paper' || (how === 'half' && k < Math.round(handed * 0.55));
        let obtained = null;
        let questionMarks = [];
        if (markedNow && (submitted || how === 'paper')) {
          questionMarks = questions.map(q => ({
            questionId: q.questionId,
            marks: Math.min(q.maxMarks, Math.max(0, Math.round(q.maxMarks * (e.ability + (rnd() - 0.5) * 0.3)))),
          }));
          obtained = questionMarks.reduce((s, q) => s + q.marks, 0);
        }
        if (!submitted && obtained === null) return; // no row: not handed in, not marked
        rows.push({
          subComponentId: itemId,
          enrollmentId: e._id,
          obtained,
          questionMarks,
          submitted,
          submittedAt: submitted ? new Date(Math.min(endTime.getTime(), startTime.getTime() + (0.3 + rnd() * 0.6) * (endTime - startTime))) : null,
        });
      });
      if (rows.length) await col('marks').insertMany(rows);
      totalMarks += rows.length;
    }

    // lectures: one per weekly slot across the semester, numbered in order
    const lectures = [];
    for (let d = semesterStart; d < semesterEnd; d = new Date(d.getTime() + DAY)) {
      for (const [day, start, end] of c.slots) {
        if (WEEKDAYS[d.getUTCDay()] !== day) continue;
        const date = d.toISOString().slice(0, 10);
        lectures.push({ startTime: new Date(`${date}T${start}:00+05:00`), endTime: new Date(`${date}T${end}:00+05:00`) });
      }
    }
    lectures.sort((a, b) => a.startTime - b.startTime);
    for (let i = 0; i < lectures.length; i++) {
      await col('subcomponents').insertOne({
        _id: await id('subcomponents'),
        courseId,
        componentId: lectureComp,
        kind: 'lecture',
        name: `Lecture ${i + 1}`,
        graded: false,
        totalMarks: 0,
        weightage: null,
        ...lectures[i],
        isPublic: true,
        questions: [],
        createdAt: new Date(),
      });
    }
    console.log(`${c.code}: ${c.size} students, ${c.items.length} assessments, ${lectures.length} lectures`);
  }

  await col('activity').insertOne({ at: new Date(), userId: 0, action: 'seed', details: { items: totalItems, marks: totalMarks } });
  console.log(`\nSeeded "${config.mongoDb}". Sign in as hina.shah@itu.edu.pk (all courses) or sana.malik@itu.edu.pk (CS301).`);
  console.log(config.devFixedOtp ? `The sign-in code is ${config.devFixedOtp} (DEV_FIXED_OTP in .env).` : 'The sign-in code is printed in the server console.');
  await mongo.close();
}

main().catch(async err => {
  console.error(err);
  await mongo.close();
  process.exit(1);
});

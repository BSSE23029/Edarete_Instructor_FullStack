// Fills the LOCAL edarete_staging database with a believable "Fall 2026" for the instructor web app:
// 4 courses, 64 students, a TA, CLOs mapped to PLOs, assessments with questions, marks, submissions
// still waiting to be marked, open and upcoming work, attendance, a weekly timetable and outlines.
//
//   node scripts/seedLocalDemo.js                      anchored on today
//   node scripts/seedLocalDemo.js --today 2026-12-08   anchored on another day
//
// Re-runnable: every row is looked up by what identifies it before it is added. A second run on the
// same day adds nothing; a run on a later day moves the dates of the rows THIS script owns so there is
// still open and upcoming work. Marks, attendance and submissions already there are never overwritten.
//
// The only older rows it changes are the course-scope lists (user_role_designation_permissions
// .included_id) of the two instructors below, which gain course ids, as the backend's own grant does.
// It deletes nothing, and refuses to run against anything but the MySQL server of this machine.
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const nodeRepo = process.env.EDARETE_NODE_DIR || path.resolve(here, '../../../../Edarete_Node');
const mysql = createRequire(import.meta.url)(path.join(nodeRepo, 'node_modules/mysql2/promise'));

const INSTRUCTORS = ['ubs@granjur.com', 'dev.by.raza+03@gmail.com'];
const PROGRAM_ID = 1; // BS Software Engineering
const SEMESTER_NAME = 'Fall 2026';
const STUDENT_RDD = 7; // Student, department 4
const TA_RDD = 10; // TA, department 4
const INSTRUCTOR_RDD = 20; // Instructor, department 4
const mail = n => `dev.by.raza+seed-${n}@gmail.com`;

// ---------- dates (wall clock, as the app stores them) ----------
const argAt = process.argv.indexOf('--today');
const local = new Date();
const TODAY = argAt > 0 ? process.argv[argAt + 1]
  : `${local.getFullYear()}-${String(local.getMonth() + 1).padStart(2, '0')}-${String(local.getDate()).padStart(2, '0')}`;
if (!/^\d{4}-\d\d-\d\d$/.test(TODAY)) throw new Error('--today needs YYYY-MM-DD');
const day = n => new Date(Date.parse(`${TODAY}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const at = (n, time) => `${day(n)} ${time}:00`;
const weekday = n => new Date(`${day(n)}T00:00:00Z`).getUTCDay(); // 0 = Sunday
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONDAY = -((weekday(0) + 6) % 7); // offset of this week's Monday
const SEM_START = MONDAY - 70;
const SEM_END = MONDAY + 55;

// ---------- a repeatable random number for any key ----------
function rand(key) {
  let h = 2166136261;
  for (const ch of String(key)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  h ^= h >>> 13; h = Math.imul(h, 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const half = x => Math.round(x * 2) / 2;

// ---------- people ----------
const NAMES = `Ahmed Raza:m|Ayesha Siddiqui:f|Bilal Hussain:m|Fatima Noor:f|Hamza Tariq:m|Hira Shahid:f|Usman Ghani:m|Zainab Abbas:f|Ali Haider:m|Maryam Javed:f|Danish Iqbal:m|Sana Mirza:f|Saad Qureshi:m|Iqra Aslam:f|Talha Mehmood:m|Mahnoor Khalid:f|Arslan Butt:m|Rabia Anwar:f|Hassan Sheikh:m|Amna Farooq:f|Faizan Ahmed:m|Noor ul Ain:f|Shahzaib Khan:m|Laiba Imran:f|Waleed Akhtar:m|Eman Rashid:f|Junaid Afridi:m|Kinza Waheed:f|Mubashir Ali:m|Aleena Zafar:f|Umer Farooq:m|Khadija Bashir:f|Zohaib Nawaz:m|Mehwish Akram:f|Asad Chaudhry:m|Anum Fatima:f|Haris Mahmood:m|Bisma Tahir:f|Rayyan Siddiq:m|Areeba Saleem:f|Salman Yousaf:m|Sidra Batool:f|Moiz Hashmi:m|Nimra Latif:f|Adeel Baig:m|Hania Amir:f|Shayan Gillani:m|Mariam Durrani:f|Farhan Lodhi:m|Tooba Kamran:f|Ibrahim Khattak:m|Wajiha Naseem:f|Abdullah Memon:m|Momina Sultan:f|Taimoor Bangash:m|Aiman Shakeel:f|Owais Rajput:m|Dua Zehra:f|Sameer Soomro:m|Alishba Munir:f|Huzaifa Ansari:m|Rimsha Younas:f|Muneeb Warraich:m|Yusra Jamil:f`.split('|');

// ---------- courses ----------
// slots: weekday (1 = Monday), start, end, room. students: [from, to) of the 64.
const COURSES = [
  {
    code: 'SE301T', name: 'Software Design & Architecture', type: 'Theory', credits: 3, color: '#4F46E5', students: [0, 32], room: 'CS-101',
    slots: [[2, '09:00', '10:30'], [4, '09:00', '10:30']],
    about: 'Design principles, patterns and architectural styles for building software that stays easy to change.',
    book: ['Software Architecture in Practice', 'Bass, Clements, Kazman', '4th', 'Addison-Wesley'],
    clos: [
      ['Explain core design principles such as cohesion, coupling and SOLID.', 'C2', [1, 2]],
      ['Apply design patterns to recurring object-oriented design problems.', 'C3', [3, 5]],
      ['Analyse architectural styles against quality attribute requirements.', 'C4', [2, 4]],
      ['Design and document the architecture of a medium-sized system as a team.', 'C6', [3, 10]],
    ],
    topics: ['Design principles', 'Cohesion and coupling', 'SOLID in practice', 'Creational patterns', 'Structural patterns', 'Behavioural patterns', 'UML and C4 diagrams', 'Layered architecture', 'Event-driven architecture', 'Microservices', 'Quality attributes', 'Architecture decision records', 'API design', 'Testing seams', 'Refactoring', 'Review and revision'],
    quizzes: ['SOLID principles', 'Creational patterns', 'Behavioural patterns', 'Architectural styles', 'Quality attributes'],
    works: ['Refactoring a god class', 'Applying Strategy and Observer', 'C4 model of a ride-hailing app', 'Architecture decision records', 'Performance tactics report'],
    project: 'Architecture of a campus services platform',
  },
  {
    code: 'SE322T', name: 'Database Systems', type: 'Theory', credits: 3, color: '#0D9488', students: [10, 44], room: 'CS-203',
    slots: [[2, '11:00', '12:30'], [4, '11:00', '12:30']],
    about: 'Relational modelling, SQL, normalisation, indexing and transactions, with a database-backed term project.',
    book: ['Database System Concepts', 'Silberschatz, Korth, Sudarshan', '7th', 'McGraw-Hill'],
    clos: [
      ['Describe the relational model, keys and integrity constraints.', 'C2', [1]],
      ['Write SQL queries involving joins, grouping and subqueries.', 'C3', [3, 5]],
      ['Normalise a schema to third normal form and justify the design.', 'C4', [2, 3]],
      ['Evaluate indexing and transaction choices for a workload.', 'C5', [4]],
    ],
    topics: ['Data models', 'Relational algebra', 'Keys and constraints', 'Basic SQL', 'Joins', 'Aggregation', 'Subqueries and views', 'ER modelling', 'Functional dependencies', 'Normalisation', 'Indexing and B+ trees', 'Query plans', 'Transactions', 'Concurrency control', 'Recovery', 'Review and revision'],
    quizzes: ['Relational algebra', 'Joins and grouping', 'ER to relational mapping', 'Normalisation', 'Indexing'],
    works: ['Library schema and constraints', 'SQL query workbook', 'Normalising a hospital database', 'Index tuning exercise', 'Transaction isolation study'],
    project: 'Online bookstore database',
  },
  {
    code: 'CS340T', name: 'Operating Systems', type: 'Theory', credits: 3, color: '#D97706', students: [26, 56], room: 'CS-105',
    slots: [[1, '14:00', '15:30'], [3, '14:00', '15:30']],
    about: 'Processes, scheduling, synchronisation, memory management and file systems.',
    book: ['Operating System Concepts', 'Silberschatz, Galvin, Gagne', '10th', 'Wiley'],
    clos: [
      ['Explain the role of the kernel, processes and threads.', 'C2', [1]],
      ['Solve CPU scheduling and memory allocation problems.', 'C3', [2]],
      ['Analyse synchronisation problems and prevent deadlock.', 'C4', [2, 4]],
      ['Implement concurrent programs using POSIX primitives.', 'C3', [3, 5]],
    ],
    topics: ['Kernel and system calls', 'Processes', 'Threads', 'CPU scheduling', 'Multiprocessor scheduling', 'Race conditions', 'Locks and semaphores', 'Classic problems', 'Deadlock', 'Main memory', 'Paging', 'Virtual memory', 'File systems', 'Disk scheduling', 'Protection', 'Review and revision'],
    quizzes: ['Processes and threads', 'Scheduling', 'Semaphores', 'Deadlock', 'Paging'],
    works: ['Writing a tiny shell', 'Scheduler simulator', 'Producer-consumer with semaphores', 'Page replacement study', 'Mini file system'],
    project: 'User-level thread library',
  },
  {
    code: 'SE411L', name: 'Mobile Application Development Lab', type: 'Lab', credits: 1, color: '#DB2777', students: [36, 64], room: 'Software Lab 2',
    slots: [[2, '14:00', '17:00'], [5, '09:00', '12:00']],
    about: 'Hands-on React Native: layouts, navigation, state, networking and publishing.',
    book: ['Learning React Native', 'Bonnie Eisenman', '2nd', "O'Reilly"],
    clos: [
      ['Build mobile screens with reusable components and flexbox layouts.', 'C3', [3, 5]],
      ['Manage navigation and application state across screens.', 'C3', [3]],
      ['Integrate REST APIs and persist data on the device.', 'C4', [4, 5]],
      ['Deliver a working app in a team and present it.', 'C6', [9, 10]],
    ],
    topics: ['Environment setup', 'Core components', 'Flexbox layouts', 'Lists', 'Forms', 'Stack navigation', 'Tabs and drawers', 'State with hooks', 'Redux Toolkit', 'Networking', 'Local storage', 'Authentication', 'Device features', 'Animations', 'Publishing', 'Project demos'],
    quizzes: ['Core components', 'Navigation', 'Hooks and state', 'Networking', 'Storage and auth'],
    works: ['Profile screen', 'Expense tracker lists', 'Navigation flow', 'Weather app with an API', 'Offline notes'],
    project: 'Campus companion app',
  },
];

const QUESTION_BANK = [
  'Define the key idea behind %s and give one real example.',
  'Compare two approaches to %s and state when each is the better choice.',
  'Work through the given scenario on %s and show every step.',
  'Identify the problem in the sample solution for %s and correct it.',
  'Propose a design for %s and justify your decisions.',
];

async function main() {
  const db = await mysql.createConnection({ host: '127.0.0.1', port: Number(process.env.SEED_DB_PORT || 3306), user: 'root', password: '', database: 'edarete_staging', dateStrings: true });
  const q = async (sql, params = []) => (await db.query(sql, params))[0];
  const [{ host }] = await q('SELECT @@hostname AS host');
  if (host.toLowerCase() !== os.hostname().toLowerCase()) throw new Error(`Refusing: MySQL on 127.0.0.1 is "${host}", not this machine (a tunnel?).`);

  const added = {};
  const insert = async (table, row) => {
    const result = await q(`INSERT INTO \`${table}\` SET ?`, [row]);
    added[table] = (added[table] || 0) + 1;
    return result.insertId;
  };
  // The id of the row matching `where`, added with `where` + `rest` if missing; `own` columns are refreshed.
  const ensure = async (table, pk, where, rest = {}, own = null) => {
    const keys = Object.keys(where);
    const found = await q(`SELECT \`${pk}\` AS id FROM \`${table}\` WHERE ${keys.map(k => `\`${k}\` <=> ?`).join(' AND ')} ORDER BY \`${pk}\` LIMIT 1`, keys.map(k => where[k]));
    if (found.length) {
      if (own) await q(`UPDATE \`${table}\` SET ? WHERE \`${pk}\` = ?`, [own, found[0].id]);
      return found[0].id;
    }
    return insert(table, { ...where, ...rest, ...(own || {}) });
  };
  const bulk = async (table, columns, rows) => {
    for (let i = 0; i < rows.length; i += 500) {
      await q(`INSERT INTO \`${table}\` (${columns.join(',')}) VALUES ?`, [rows.slice(i, i + 500)]);
    }
    if (rows.length) added[table] = (added[table] || 0) + rows.length;
  };

  await db.beginTransaction();

  // ---------- the two instructors ----------
  // The test account has no Instructor role of its own (the app offers no other): give it one.
  const [tester] = await q('SELECT user_id FROM users WHERE email = ?', [INSTRUCTORS[1]]);
  if (!tester) throw new Error(`No user ${INSTRUCTORS[1]}`);
  const testerUrdd = await ensure('user_roles_designations_department', 'user_role_designation_department_id', { user_id: tester.user_id, role_designation_department_id: INSTRUCTOR_RDD });
  await ensure('employees', 'employee_id', { urdd_id: testerUrdd }, { department_id: 4 });

  const staff = [];
  for (const email of INSTRUCTORS) {
    const rows = await q(`SELECT u.user_role_designation_department_id AS urdd, e.employee_id AS employee
        FROM users us JOIN user_roles_designations_department u ON u.user_id = us.user_id AND u.status = 'active'
        JOIN roles_designations_department d ON d.role_designation_department_id = u.role_designation_department_id
        JOIN roles r ON r.role_id = d.role_id AND r.role_name = 'Instructor'
        JOIN employees e ON e.urdd_id = u.user_role_designation_department_id AND e.status = 'active'
       WHERE us.email = ? ORDER BY urdd LIMIT 1`, [email]);
    if (!rows.length) throw new Error(`No active instructor role for ${email}`);
    staff.push(rows[0]);
  }
  const actor = staff[0].urdd;
  const by = { created_by: actor, updated_by: actor };

  // ---------- semester, rooms, PLOs ----------
  const used = (await q(`SELECT semester_num FROM semesters WHERE program_id = ? AND status = 'active' AND semester_name <> ?`, [PROGRAM_ID, SEMESTER_NAME])).map(r => String(r.semester_num));
  const semesterNum = ['5', '6', '7', '8', '1'].find(n => !used.includes(n));
  const semester = await ensure('semesters', 'semester_id', { program_id: PROGRAM_ID, semester_name: SEMESTER_NAME }, { semester_num: semesterNum, ...by }, { start_date: at(SEM_START, '00:00'), end_date: at(SEM_END, '00:00') });
  const plos = new Map((await q(`SELECT plonum, ploid FROM plo WHERE program_id = ? AND status = 'active'`, [PROGRAM_ID])).map(r => [Number(r.plonum), r.ploid]));

  // ---------- students ----------
  const people = [];
  for (let i = 0; i < NAMES.length; i += 1) {
    const [full, g] = NAMES[i].split(':');
    const cut = full.indexOf(' ');
    const userId = await ensure('users', 'user_id', { email: mail(i + 1) }, { username: `seed_student_${i + 1}`, first_name: full.slice(0, cut), last_name: full.slice(cut + 1), gender: g === 'm' ? 'male' : 'female', ...by });
    const urdd = await ensure('user_roles_designations_department', 'user_role_designation_department_id', { user_id: userId, role_designation_department_id: STUDENT_RDD }, by);
    await ensure('students', 'student_user_id', { student_user_id: userId }, { urdd_id: urdd, program_id: PROGRAM_ID, batch: '2023', reg_num: `BSSE23${String(301 + i)}`, ...by });
    const cgpa = (2.2 + rand(`cgpa${i}`) * 1.7).toFixed(2);
    const studentSemester = await ensure('studentsemesters', 'student_semester_id', { student_user_id: userId, semester_id: semester }, { CGPA: cgpa, SGPA: cgpa, credits_acquired: 72, attendance_delta: 0, ...by });
    // ability drives every mark; every ninth student struggles.
    const weak = i % 9 === 4;
    const ability = weak ? 0.38 + rand(`a${i}`) * 0.14 : clamp(0.58 + rand(`a${i}`) * 0.36, 0, 0.95);
    people.push({ studentSemester, ability, weak, key: i });
  }

  // ---------- the TA ----------
  const taUser = await ensure('users', 'user_id', { email: mail(100) }, { username: 'seed_ta_1', first_name: 'Maheen', last_name: 'Qazi', gender: 'female', ...by });
  const taUrdd = await ensure('user_roles_designations_department', 'user_role_designation_department_id', { user_id: taUser, role_designation_department_id: TA_RDD }, by);
  await ensure('employees', 'employee_id', { urdd_id: taUrdd }, { department_id: 4, ...by });

  // ---------- course permissions (the backend's grantCourseToEmployee, in SQL) ----------
  const permissionsOf = async prefix => (await q(`SELECT DISTINCT gp.permission_id AS id FROM permission_groups g
      JOIN permission_groups_permissions gp ON gp.group_id = g.permission_group_id AND gp.status <> 'inactive'
     WHERE g.status <> 'inactive' AND g.group_name LIKE ?`, [`${prefix} - %`])).map(r => r.id);
  const grant = async (urdd, role, permissionIds, courseIds) => {
    for (const courseId of courseIds) {
      const has = await q(`SELECT role_assignment_id FROM role_assignments WHERE urdd_id = ? AND scope_type = 'course' AND scope_id = ? AND status = 'active'`, [urdd, courseId]);
      if (!has.length) await insert('role_assignments', { urdd_id: urdd, scope_type: 'course', scope_id: courseId, assignment_role: role, ...by });
    }
    const held = await q(`SELECT user_role_designation_permission_id AS id, permission_id, included_id, status FROM user_role_designation_permissions WHERE user_role_designation_department_id = ?`, [urdd]);
    for (const permissionId of permissionIds) {
      const rows = held.filter(r => r.permission_id === permissionId);
      if (rows.some(r => r.status === 'active' && !r.included_id)) continue; // already held for every course
      const row = rows.find(r => r.status === 'active') || rows[0];
      if (!row) {
        await insert('user_role_designation_permissions', { user_role_designation_department_id: urdd, permission_id: permissionId, included_id: JSON.stringify({ course_id: courseIds }), ...by });
        continue;
      }
      const scope = row.status === 'active' && row.included_id ? JSON.parse(row.included_id) : { course_id: [] };
      const merged = [...new Set([...(scope.course_id || []).map(Number), ...courseIds])];
      if (row.status === 'active' && merged.length === scope.course_id.length) continue;
      await q(`UPDATE user_role_designation_permissions SET included_id = ?, status = 'active', updated_by = ? WHERE user_role_designation_permission_id = ?`, [JSON.stringify({ ...scope, course_id: merged }), actor, row.id]);
      added['permission scopes widened'] = (added['permission scopes widened'] || 0) + 1;
    }
  };

  // ---------- timetable helpers ----------
  const slotId = (dayName, start, end) => ensure('timeslots', 'time_slot_id', { day: dayName, start_time: `${start}:00`, end_time: `${end}:00`, status: 'active' }, by);

  const courseIds = [];
  for (const spec of COURSES) {
    const planned = await ensure('plannedcourses', 'planned_course_id', { semester_id: semester, course_name: spec.name }, { domain_id: 1, credit_hours: spec.credits, type: spec.type, required_lectures: 32, course_description: spec.about, course_objective: spec.about, ...by });
    const courseId = await ensure('courses', 'course_id', { planned_course_id: planned, course_code: spec.code }, { teacher_employee_id: staff[0].employee, color: spec.color, ...by });
    courseIds.push(courseId);
    const room = await ensure('rooms', 'room_id', { room_name: spec.room, status: 'active' }, { room_capacity: 45, room_location: 'Academic Block 1', ...by });

    // CLOs, mapped to the course and to PLOs
    const cloIds = [];
    for (let n = 0; n < spec.clos.length; n += 1) {
      const [description, level, ploNums] = spec.clos[n];
      const cloid = await ensure('clo', 'cloid', { clonum: String(n + 1), description }, { clodomain_name: 'Cognitive', ...by });
      cloIds.push(cloid);
      await ensure('course_clos', 'course_clo_id', { course_id: courseId, cloid }, by);
      await ensure('plannedcourse_clos', 'plannedcourse_clo_id', { planned_course_id: planned, cloid }, by);
      for (const ploNum of ploNums) {
        if (plos.has(ploNum)) await ensure('clomappingplo', 'clomapping_ploid', { cloid, ploid: plos.get(ploNum) }, { clointensity_name: level, ...by });
      }
    }

    // enrolments
    const roster = [];
    for (const person of people.slice(...spec.students)) {
      const enrolment = await ensure('enrollements', 'enrollement_id', { student_semester_id: person.studentSemester, course_id: courseId }, { group_name: 'A', enrolled_date: at(SEM_START, '00:00'), use_in_obe: 1, ...by });
      roster.push({ ...person, enrolment });
    }

    const componentId = (name, type, weightage) => ensure('classcomponent', 'component_id', { course_id: courseId, component_name: name }, { component_type: type, weightage, ...by });
    const lab = spec.type === 'Lab';
    // Not "Assignment" / "Lab": /teaching/home never counts a mark of those two kinds as marked
    // (Edarete_Node TeachingHome/teachingHome.js classBySubcomponent), so they would sit in "To grade".
    const workWord = lab ? 'Practical' : 'Homework';
    const comps = {
      quiz: await componentId('Quiz', 'Graded', lab ? 10 : 15),
      work: await componentId(workWord, 'Graded', lab ? 35 : 10),
      project: await componentId('Project', 'Graded', lab ? 20 : 10),
      mid: await componentId('Mid', 'Graded', lab ? 15 : 25),
      final: await componentId('Final', 'Graded', lab ? 20 : 40),
      lecture: await componentId('Lecture', 'Not Graded', 0),
    };

    // ---------- timetable and lectures ----------
    const meetings = [];
    for (const [dow, start, end] of spec.slots) {
      const timeSlot = await slotId(DAY_NAMES[dow], start, end);
      const schedule = await ensure('coursetimetablesschedule', 'course_lschedule_id', { course_id: courseId, time_slot_id: timeSlot, status: 'active' }, { room_id: room, ...by });
      for (let week = 0; week < 15; week += 1) meetings.push({ offset: SEM_START + week * 7 + dow - 1, start, end, schedule });
    }
    meetings.sort((a, b) => a.offset - b.offset);
    for (let n = 0; n < meetings.length; n += 1) {
      const m = meetings[n];
      const topic = spec.topics[Math.min(Math.floor(n / 2), spec.topics.length - 1)];
      const title = `Lecture ${n + 1}: ${topic}${n % 2 ? ' (practice)' : ''}`;
      const lecture = await ensure('subcomponents', 'sub_component_id', { component_id: comps.lecture, sub_component_num: title }, { total_marks: 0, is_public: 1, text: `${topic}, ${spec.room}.`, ...by },
        { date: at(m.offset, m.start), start_time: at(m.offset, m.start), end_time: at(m.offset, m.end), course_lschedule_id: m.schedule });
      if (m.offset >= 0) continue; // attendance is taken only for lectures already held
      const have = new Set((await q(`SELECT enrollement_id AS e FROM lecturesattendance WHERE sub_component_id = ?`, [lecture])).map(r => r.e));
      await bulk('lecturesattendance', ['enrollement_id', 'sub_component_id', 'date', 'is_present', 'created_by', 'updated_by'],
        roster.filter(s => !have.has(s.enrolment)).map(s => [s.enrolment, lecture, at(m.offset, m.start), rand(`att${courseId}/${n}/${s.key}`) < (s.weak ? 0.62 : 0.9 + s.ability * 0.06) ? 1 : 0, actor, actor]));
    }

    // ---------- assessments ----------
    // plan: share of the class that handed in / that has a mark. Offsets are days from today.
    const item = (kind, title, from, to, startTime, endTime, total, parts, handed, marked) => ({ kind, title, from, to, startTime, endTime, total, parts, handed, marked });
    const shift = COURSES.indexOf(spec); // so courses are not all due on the same day
    const items = [
      item('quiz', `Quiz 1: ${spec.quizzes[0]}`, -56, -56, '09:00', '09:30', 10, 3, 0.97, 1),
      item('quiz', `Quiz 2: ${spec.quizzes[1]}`, -42, -42, '09:00', '09:30', 10, 3, 0.95, 1),
      item('quiz', `Quiz 3: ${spec.quizzes[2]}`, -23 - shift, -23 - shift, '09:00', '09:30', 10, 3, 0.96, 1),
      item('quiz', `Quiz 4: ${spec.quizzes[3]}`, -1 - shift, -1 - shift, '09:00', '09:30', 10, 3, 0.93, shift % 2 ? 0.45 : 0),
      item('quiz', `Quiz 5: ${spec.quizzes[4]}`, 2 + shift, 2 + shift, '09:00', '09:30', 10, 3, 0, 0),
      item('work', `${workWord} 1: ${spec.works[0]}`, -55, -48, '09:00', '23:59', 20, 3, 0.95, 1),
      item('work', `${workWord} 2: ${spec.works[1]}`, -38, -31, '09:00', '23:59', 20, 3, 0.92, 1),
      item('work', `${workWord} 3: ${spec.works[2]}`, -12, -3 - (shift % 3), '09:00', '23:59', 20, 3, 0.9, 0.35),
      item('work', `${workWord} 4: ${spec.works[3]}`, -3, 4 + shift, '09:00', '23:59', 20, 3, 0.35, 0),
      item('work', `${workWord} 5: ${spec.works[4]}`, 9 + shift, 16 + shift, '09:00', '23:59', 20, 3, 0, 0),
      item('mid', 'Midterm Examination', -17 - shift, -17 - shift, '10:00', '12:00', 50, 5, 0.98, 1),
      item('project', 'Project proposal', -35, -28, '09:00', '23:59', 20, 3, 0.97, 1),
      item('project', `Final project: ${spec.project}`, -14, 24 + shift, '09:00', '23:59', 50, 4, 0.2, 0),
      item('final', 'Final Examination', 40 + shift, 40 + shift, '10:00', '13:00', 80, 5, 0, 0),
    ];

    for (let n = 0; n < items.length; n += 1) {
      const a = items[n];
      const rubric = a.kind === 'work' || a.kind === 'project'; // these count as marked only with a rubric result
      const subject = a.title.includes(': ') ? a.title.split(': ')[1] : spec.name;
      const sub = await ensure('subcomponents', 'sub_component_id', { component_id: comps[a.kind], sub_component_num: a.title },
        { total_marks: a.total, is_public: 1, text: `${subject}. Answer every question; marks are shown beside each one.`, config: JSON.stringify({ allowLateSubmission: false }), ...by },
        { date: at(a.from, a.startTime), start_time: at(a.from, a.startTime), end_time: at(a.to, a.endTime) });

      const perQuestion = a.total === 50 && a.parts === 4 ? [10, 15, 15, 10] : Array(a.parts).fill(0).map((_, i) => {
        const base = Math.floor(a.total / a.parts);
        return i === a.parts - 1 ? a.total - base * (a.parts - 1) : base;
      });
      const questions = [];
      for (let i = 0; i < a.parts; i += 1) {
        // quizzes lean on one or two outcomes, exams cover all of them
        const cloid = cloIds[(n + i) % cloIds.length];
        const text = QUESTION_BANK[(n + i) % QUESTION_BANK.length].replace('%s', (a.kind === 'mid' || a.kind === 'final' ? spec.topics[(i * 3 + (a.kind === 'final' ? 8 : 0)) % 16] : subject).toLowerCase());
        const questionId = await ensure('questions', 'question_id', { sub_component_id: sub, question_num: String(i + 1) },
          { cloid, question_marks: perQuestion[i], question_type: 'textfield', description: JSON.stringify({ pre: { style: text }, code: {}, post: { style: '' } }), config: JSON.stringify([{ type: { value: 'textfield', label: 'Text field' }, duration: '' }]), ...by });
        await ensure('question_clos', 'question_clo_id', { question_id: questionId, cloid }, by);
        await ensure('classcomponent_clos', 'classcomponent_clo_id', { component_id: comps[a.kind], cloid }, by);
        questions.push({ id: questionId, max: perQuestion[i], cloid, index: cloIds.indexOf(cloid) });
      }
      if (!a.handed) continue;

      const state = async (table, column) => new Set((await q(`SELECT ${column} AS e FROM ${table} WHERE sub_component_id = ?`, [sub])).map(r => r.e));
      const hadSubmission = await state('studentsubmissions', 'enrollment_id');
      const hadMark = await state('subcomponentmarks', 'enrollment_id');
      const hadAnswer = new Set((await q(`SELECT enrollement_id AS e, question_id AS q FROM questionevaluations WHERE question_id IN (?)`, [questions.map(x => x.id)])).map(r => `${r.e}/${r.q}`));
      const submissions = [];
      const marks = [];
      const answers = [];
      for (const s of roster) {
        const key = `${courseId}/${n}/${s.key}`;
        if (rand(`hand${key}`) > a.handed * (s.weak ? 0.85 : 1)) continue;
        const handedAt = at(Math.min(a.to, -1), a.kind === 'quiz' || a.kind === 'mid' ? a.endTime : `${14 + Math.floor(rand(`h${key}`) * 8)}:${10 + Math.floor(rand(`m${key}`) * 49)}`);
        if (!hadSubmission.has(s.enrolment)) submissions.push([sub, s.enrolment, 'submitted', handedAt, handedAt, actor, actor]);
        const isMarked = a.marked === 1 || rand(`mark${key}`) < a.marked;
        const scores = questions.map(x => {
          const share = clamp(s.ability + [0.07, 0, -0.08, 0.02, -0.03][x.index % 5] + (rand(`s${key}/${x.id - questions[0].id}`) - 0.5) * 0.28, 0.1, 1);
          return half(share * x.max);
        });
        questions.forEach((x, i) => {
          if (!hadAnswer.has(`${s.enrolment}/${x.id}`)) {
            answers.push([s.enrolment, x.id, `My answer works through ${subject.toLowerCase()} step by step, states the assumptions made and ends with a short example.`, isMarked ? scores[i] : null, actor, actor]);
          }
        });
        if (isMarked && !hadMark.has(s.enrolment)) {
          const obtained = scores.reduce((sum, x) => sum + x, 0);
          const result = rubric ? JSON.stringify({ status: 'graded', criteria: questions.map((x, i) => ({ key: `q${i + 1}`, label: `Part ${i + 1}`, awarded: scores[i], outOf: x.max })) }) : null;
          marks.push([sub, s.enrolment, obtained, a.total, result, handedAt, actor, actor]);
        }
      }
      await bulk('studentsubmissions', ['sub_component_id', 'enrollment_id', 'submission_state', 'github_submitted_at', 'last_submission_attempt', 'created_by', 'updated_by'], submissions);
      await bulk('questionevaluations', ['enrollement_id', 'question_id', 'student_answer', 'obtained_marks', 'created_by', 'updated_by'], answers);
      await bulk('subcomponentmarks', ['sub_component_id', 'enrollment_id', 'obtained_marks', 'out_of_marks', 'rubric_result', 'updated_at', 'created_by', 'updated_by'], marks);
    }

    // ---------- course outline (written once, so edits made in the app stay) ----------
    const outline = {
      schemaVersion: 1, revision: 1, term: SEMESTER_NAME, batch: 'BSSE 2023', description: spec.about,
      prerequisiteNote: 'Object Oriented Programming and Data Structures.',
      materials: [{ kind: 'textbook', title: spec.book[0], authors: spec.book[1], edition: spec.book[2], publisher: spec.book[3] }],
      schedule: spec.topics.map((topic, i) => ({ week: i + 1, topic })),
      sections: [
        { title: 'Grading policy', body: 'Absolute grading. Late work loses 10% per day for up to three days.' },
        { title: 'Attendance', body: 'At least 75% attendance is required to sit the final examination.' },
        { title: 'Academic integrity', body: 'Discuss ideas freely, but write your own solutions. Copied work receives zero.' },
      ],
    };
    await q(`UPDATE courses SET outline = ? WHERE course_id = ? AND outline IS NULL`, [JSON.stringify(outline), courseId]);
  }

  // ---------- who teaches what ----------
  const instructorPermissions = await permissionsOf('Instructor');
  await grant(staff[0].urdd, 'Instructor', instructorPermissions, courseIds);
  // the second instructor mirrors everything the first one teaches, older courses included
  const all = (await q(`SELECT scope_id AS id FROM role_assignments r JOIN courses c ON c.course_id = r.scope_id AND c.status = 'active'
      WHERE r.urdd_id = ? AND r.scope_type = 'course' AND r.status = 'active'`, [staff[0].urdd])).map(r => r.id);
  await grant(staff[1].urdd, 'Instructor', instructorPermissions, all);
  await grant(taUrdd, 'TA', await permissionsOf('TA'), courseIds);

  await db.commit();
  await db.end();
  console.log(`Seeded around ${TODAY}. Courses ${courseIds.join(', ')}.`);
  console.log(Object.keys(added).length ? added : 'Nothing new to add.');
}

main().catch(error => {
  console.error(error.sqlMessage || error.message, error.sql ? error.sql.slice(0, 300) : '');
  process.exit(1); // the open transaction is rolled back with the connection
});

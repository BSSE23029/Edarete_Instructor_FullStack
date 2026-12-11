// The Students tab: one row per person across courses.
// Used by: StudentsScreen.

// ---------- people (the Students tab) ----------

// the key one person is merged by: registration number, else name, else enrolment
function personKey(row) {
  return String(row.regNo || row.regNum || row.name || row.enrollmentId);
}

// Every person I teach once: the class reports' rows merged by registration number (else the
// name), each with their enrolments, A to Z.
//   reports  [[course, overall rows], ...]: one class report's overall rows per course
//   -> [{ key, name, regNo, enrolments: [{ courseId, courseCode, enrollmentId }] }]
export function peopleOf(reports) {
  const peopleByKey = new Map();
  for (const report of reports) {
    const course = report[0];
    const rows = report[1];
    for (const row of rows) {
      const key = personKey(row);
      let person = peopleByKey.get(key);
      if (!person) {
        // the first row seen for a person sets their name and number
        person = {
          key: key,
          name: row.name || 'Unnamed student',
          regNo: row.regNo || row.regNum || '',
          enrolments: [],
        };
        peopleByKey.set(key, person);
      }
      person.enrolments.push({
        courseId: course.courseId,
        courseCode: course.courseCode,
        enrollmentId: row.enrollmentId,
      });
    }
  }
  const people = [];
  for (const person of peopleByKey.values()) people.push(person);
  people.sort((a, b) => a.name.localeCompare(b.name));
  return people;
}

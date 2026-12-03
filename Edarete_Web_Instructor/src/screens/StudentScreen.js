import React, { useState } from 'react';
import Screen, { Band, StateView } from '../components/Screen';
import { Card, Item, List } from '../components/List';
import { SelectField } from '../components/Controls';
import { Glance, GlanceRing } from '../components/Stats';
import { Chip } from '../components/Tags';
import { useApi } from '../hooks';
import { useCourses } from '../hooks/courses';
import { PATHS } from '../api/client';
import { formatPercent, ofTotal, percentOrNone, plural } from '../logic/format';
import { share } from '../logic/stats';
import { courseColors, useTheme } from '../theme';

// One student (route 'Student', opened from a Students tab row). When the person is in
// more than one of my courses, a Course select at the top picks the course; under it are
// that course's result, rank, assessments and CLOs.
//   GET /teaching/report/student?course_id&enrollment_id -> { student, overall: { percent,
//   rank, of }, assessments: [{ subComponentId, name, componentName, obtained, totalMarks,
//   status }], clos: [{ cloId, code, percent, met }] }
// route.params
//   enrolments   [{ courseId, enrollmentId }]: the person's enrolments in my courses
//   title        the person's name, shown until the report arrives

// Finds one of my courses by id (ids may be numbers or text, so compare as text).
function findCourse(courses, courseId) {
  return courses.find(c => String(c.courseId) === String(courseId));
}

// The right-hand side of an assessment row: the text "7 / 10", or a chip when there is
// no mark. (A plain function, not a component: Item puts a text value inside its own <Text>.)
function assessmentEnd(assessment) {
  if (assessment.obtained !== null && assessment.obtained !== undefined) {
    return ofTotal(assessment.obtained, assessment.totalMarks);
  }
  if (assessment.status === 'missing') {
    return <Chip tone="bad" label="Missed" />;
  }
  return <Chip tone="warn" label="Not marked" />;
}

export default function StudentScreen({ route, navigation }) {
  const params = route.params || {};
  const enrolments = params.enrolments || [];
  const title = params.title;
  const { dark } = useTheme();
  const { courses } = useCourses();

  // The picked course id, as text (the select's keys are text). Starts on the first one.
  let firstCourseId;
  if (enrolments.length > 0) {
    firstCourseId = enrolments[0].courseId;
  }
  const [picked, setPicked] = useState(String(firstCourseId));

  // The picked enrolment (falls back to the first, or an empty object with none at all).
  let enrolment = enrolments.find(e => String(e.courseId) === picked);
  if (!enrolment) {
    enrolment = enrolments.length > 0 ? enrolments[0] : {};
  }
  const courseId = enrolment.courseId;
  const course = findCourse(courses, courseId);
  const accent = courseColors(
    courseId,
    dark,
    course ? course.color : undefined,
  ).accent;

  const report = useApi(PATHS.studentReport, {
    course_id: courseId,
    enrollment_id: enrolment.enrollmentId,
  });
  const r = report.data; // the report, or null until it arrives

  // The header shows the name from the report, or the name we were sent until then.
  let name = title || ' ';
  let regNum;
  if (r && r.student) {
    regNum = r.student.regNum;
    if (r.student.name) {
      name = r.student.name;
    }
  }
  const header = (
    <Band title={name} subtitle={regNum} onBack={navigation.goBack} />
  );

  // openAssessment(a): the assessment's own screen
  function openAssessment(a) {
    navigation.navigate('Item', {
      courseId: courseId,
      subComponentId: a.subComponentId,
      title: a.name,
    });
  }

  // The Course select's choices: "CS101, Programming" in the course's colour.
  const courseOptions = enrolments.map(e => {
    const c = findCourse(courses, e.courseId);
    let label = String(e.courseId);
    let color;
    if (c) {
      label = `${c.courseCode}, ${c.courseName}`;
      color = c.color;
    }
    return {
      key: String(e.courseId),
      label: label,
      color: courseColors(e.courseId, dark, color).accent,
    };
  });

  // Everything under the select. Nothing until the report arrives (the Screen shows the
  // loading skeleton or the error itself).
  let content = null;
  if (r) {
    const overall = r.overall || {};
    const clos = r.clos || [];

    // Rank: "3 / 40". The ring is fuller for a better rank (1st = full).
    let rankText = '–';
    let rankPercent = 0;
    if (overall.rank) {
      rankText = ofTotal(overall.rank, overall.of);
      rankPercent = share(overall.of - overall.rank + 1, overall.of);
    }

    let closMet = 0;
    for (const clo of clos) {
      if (clo.met) {
        closMet = closMet + 1;
      }
    }

    let assessmentList;
    if (r.assessments.length > 0) {
      assessmentList = (
        <List>
          {r.assessments.map(a => (
            <Item
              key={a.subComponentId}
              testID={`student-item-${a.subComponentId}`}
              inset
              title={a.name}
              subtitle={a.componentName}
              end={assessmentEnd(a)}
              chevron
              onPress={() => openAssessment(a)}
            />
          ))}
        </List>
      );
    } else {
      assessmentList = (
        <StateView empty emptyText="No assessment has closed yet." />
      );
    }

    let cloList;
    if (clos.length > 0) {
      cloList = (
        <List>
          {clos.map(c => (
            <Item
              key={c.cloId}
              testID={`student-clo-${c.cloId}`}
              inset
              title={c.code}
              end={
                <Chip
                  tone={c.met ? 'good' : 'warn'}
                  label={formatPercent(c.percent, { decimals: 0 })}
                />
              }
            />
          ))}
        </List>
      );
    } else {
      cloList = <StateView empty emptyText="No CLO has marks yet." />;
    }

    content = (
      <>
        <Glance testID="student-glance">
          <GlanceRing
            label="Result"
            value={percentOrNone(overall.percent)}
            percent={overall.percent}
            color={accent}
          />
          <GlanceRing label="Rank" value={rankText} percent={rankPercent} />
          <GlanceRing
            label="CLOs met"
            value={ofTotal(closMet, clos.length)}
            percent={share(closMet, clos.length)}
          />
        </Glance>
        <Card title="Assessments" sub={plural(r.assessments.length, 'item')}>
          {assessmentList}
        </Card>
        <Card title="CLOs" note="met at 50%">
          {cloList}
        </Card>
      </>
    );
  }

  return (
    <Screen header={header} load={report} refresh testID="student-screen">
      {enrolments.length > 1 ? (
        <SelectField
          title="Course"
          value={picked}
          onChange={setPicked}
          testID="student-course"
          options={courseOptions}
        />
      ) : null}
      {content}
    </Screen>
  );
}

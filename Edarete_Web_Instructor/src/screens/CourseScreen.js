import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import Screen, { Band, BandIcon } from '../components/Screen';
import { Fab, Segmented } from '../components/Controls';
import { Glance, GlanceRing } from '../components/Stats';
import { useApi, useReloadOnFocus } from '../hooks';
import { useCourse } from '../hooks/data/useCourses';
import { PATHS, openWeb } from '../api/client';
import { isAssistant, selectCan } from '../store';
import { includesIgnoringCase } from '../logic/shared/text';
import { ofTotal, percentOrNone, plural } from '../logic/shared/numbers';
import { share } from '../logic/stats/summary';
import { useTheme } from '../theme';
import { ComponentsTab } from './CourseTabs';
import { ResultsTab, shareResults } from './CourseResults';
import { ObeTab } from './CourseObe';
import CourseActions from './CourseActions';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useGoBack, useOpenForm } from '../hooks/ui/navigation';
import { paths, tabOf } from '../routes';

// One course (route 'Course'): its rings at the top, then three segments -
// A2 Assessments (the components), F3 Results (every result and the grades) and E1 OBE
// (the outcomes). The "more" button on Assessments opens the course actions sheet.
//
// route.params
//   courseId   the course to show
//   refresh    a time sent back by a form after a save or delete; it reloads the course

// TABS: the segments, in this order
const TABS = [
  { key: 'assessments', label: 'Assessments' },
  { key: 'results', label: 'Results' },
  { key: 'obe', label: 'OBE' },
];

// What Screen needs while the course is missing: { data, loading, error, refreshing, reload }.
// The error explains why: the server's error, the course was refused, or it is not in my list.
//   look      useCourse(courseId)'s result
//   blocked   the server's reason for refusing the course, or null
function buildLoad(look, blocked) {
  let error = look.error;
  if (!error) {
    if (blocked) {
      error = `You cannot open this course (${blocked}).`;
    } else if (look.loading) {
      error = null;
    } else {
      error = 'This course is not in your list.';
    }
  }
  return {
    data: look.course,
    loading: look.loading,
    error: error,
    refreshing: look.refreshing,
    reload: look.reload,
  };
}

// The staff list from GET /course/outline (empty while loading).
function staffOf(outline) {
  if (outline && outline.staff) {
    return outline.staff;
  }
  return [];
}

// The course instructor's name: the first staff member whose role says instructor
// (any case: 'Course Instructor', 'INSTRUCTOR').
function instructorOf(staff) {
  for (const person of staff) {
    const role = person.role || '';
    if (includesIgnoringCase(role, 'instructor')) {
      return person.name;
    }
  }
  return undefined;
}

// How many TAs and lab engineers the course has: roles holding 'TA' or 'Lab Engineer' (this case).
function countTas(staff) {
  let count = 0;
  for (const person of staff) {
    const role = String(person.role || '');
    if (role.includes('TA') || role.includes('Lab Engineer')) {
      count = count + 1;
    }
  }
  return count;
}

export default function CourseScreen() {
  const courseId = Number(useParams().courseId);
  const navigate = useNavigate();
  const location = useLocation();
  const goBack = useGoBack();
  const openForm = useOpenForm();
  const inTab = tabOf(location.pathname);

  const look = useCourse(courseId);
  const course = look.course; // null while loading
  const accent = look.accent;
  const reload = look.reload;
  const { colors } = useTheme();
  const role = useSelector(s => s.auth.role);
  const canAdd = useSelector(s => selectCan(s, 'add_subcomponents'));
  const canComponent = useSelector(s => selectCan(s, 'add_classcomponent'));
  // the outline gives the staff names for the band
  const outline = useApi(PATHS.outline, { course_id: courseId });
  // the segment is in the URL (?tab=), so Back returns to it
  const [search, setSearch] = useSearchParams();
  const tab = search.get('tab') || 'assessments';
  const setTab = next =>
    setSearch(next === 'assessments' ? {} : { tab: next }, { replace: true, state: location.state });
  const [sheetOpen, setSheetOpen] = useState(false);
  const ta = isAssistant(role);
  // the class report, asked for only while the Results segment is shown
  let reportPath = null;
  if (tab === 'results') {
    reportPath = PATHS.classReport;
  }
  const report = useApi(reportPath, { course_id: courseId });

  // back from a form: load the course again
  useReloadOnFocus(reload);

  let courseCode;
  let courseName = ' ';
  if (course) {
    courseCode = course.courseCode;
    courseName = course.courseName || ' ';
  }

  // The band's line: "Dr Ali and 2 TAs, 40 students, you are a TA" (parts left out when unknown)
  const staff = staffOf(outline.data);
  const instructor = instructorOf(staff);
  const tas = countTas(staff);
  const lineParts = [];
  if (instructor) {
    let who = instructor;
    if (tas) {
      who = `${instructor} and ${plural(tas, 'TA')}`;
    }
    lineParts.push(who);
  }
  if (course) {
    // no "0 students" while it loads
    lineParts.push(plural(course.students || 0, 'student'));
  }
  if (ta) {
    lineParts.push('you are a TA');
  }
  const line = lineParts.join(', ');

  // The band's one icon belongs to the segment shown: Results shares the class list, OBE opens
  // the web's OBE pages, Assessments opens the course actions sheet.
  let bandIcon = null;
  if (tab === 'results') {
    if (report.data) {
      bandIcon = (
        <BandIcon
          name="share-outline"
          onPress={() => shareResults(courseCode, report.data.overall || [])}
          testID="results-export"
        />
      );
    }
  } else if (tab === 'obe') {
    bandIcon = (
      <BandIcon
        name="share-outline"
        onPress={() => openWeb()}
        testID="course-export"
      />
    );
  } else {
    bandIcon = (
      <BandIcon
        name="ellipsis-vertical"
        onPress={() => setSheetOpen(true)}
        testID="course-more"
      />
    );
  }

  // Opens one item (assessment) of this course.
  function openItem(item) {
    navigate(paths.item(inTab, courseId, item.subComponentId), { state: { title: item.name } });
  }

  // Opens the form to edit one component of this course.
  function openComponentForm(component) {
    openForm(paths.componentForm(courseId, component.componentId));
  }

  // The content below the band, only once the course has loaded.
  let content = null;
  if (course) {
    let tabContent;
    if (tab === 'results') {
      tabContent = (
        <ResultsTab
          courseId={courseId}
          report={report}
          accent={accent}
          shades={look.shades}
          onOpenItem={openItem}
        />
      );
    } else if (tab === 'obe') {
      tabContent = <ObeTab courseId={courseId} accent={accent} />;
    } else {
      tabContent = (
        <ComponentsTab
          c={course}
          shades={look.shades}
          now={look.now}
          canEdit={canComponent}
          onOpenItem={openItem}
          onEditComponent={openComponentForm}
        />
      );
    }

    content = ( 
      <>
        <CourseGlance
          course={course}
          accent={accent}
          toGradeColor={colors.dawn}
          onResults={() => setTab('results')}
          onToGrade={() =>
            navigate(paths.mark({ courseId: courseId, status: 'to_grade' }))
          }
          onClosed={() => setTab('assessments')}
        />
        <Segmented
          value={tab}
          onChange={setTab}
          options={TABS}
          testID="course-tab"
        />
        {tabContent}
      </>
    );
  }

  // the New assessment button, on the Assessments segment for whoever may add one
  let fab = null;
  if (course && tab === 'assessments' && canAdd) {
    fab = (
      <Fab
        label="New assessment"
        onPress={() => openForm(paths.newAssessment(courseId))}
        testID="new-assessment"
      />
    );
  }

  return (
    <Screen
      header={
        <Band
          courseId={courseId}
          code={courseCode}
          title={courseName}
          onBack={goBack}
          right={bandIcon}
          subtitle={line}
        />
      }
      load={buildLoad(look, look.blocked)}
      refresh
      testID="course-screen"
      fab={fab}
    >
      {content}
      <CourseActions
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        instructor={instructor}
        ta={ta}
        courseId={courseId}
        courseCode={courseCode}
      />
    </Screen>
  );
}

// The course at a glance: three rings, the same on every segment. Each ring opens the place
// its figure comes from.
//   course        the loaded course
//   accent        the course colour (the class result ring)
//   toGradeColor  the colour of the "To grade" ring
//   onResults     class result ring -> the Results segment
//   onToGrade     to grade ring -> the Mark tab
//   onClosed      closed ring -> the Assessments segment
function CourseGlance({
  course,
  accent,
  toGradeColor,
  onResults,
  onToGrade,
  onClosed,
}) {
  return (
    <Glance testID="course-glance">
      <GlanceRing
        label="Class result"
        value={percentOrNone(course.classAvg)}
        percent={course.classAvg}
        color={accent}
        onPress={onResults}
        testID="ring-result"
      />
      <GlanceRing
        label="To grade"
        value={String(course.toGrade.length)}
        percent={share(course.toGrade.length, course.closed.length)}
        color={toGradeColor}
        onPress={onToGrade}
        testID="ring-mark"
      />
      <GlanceRing
        label="Closed"
        value={ofTotal(course.closed.length, course.graded.length)}
        percent={share(course.closed.length, course.graded.length)}
        onPress={onClosed}
        testID="ring-closed"
      />
    </Glance>
  );
}

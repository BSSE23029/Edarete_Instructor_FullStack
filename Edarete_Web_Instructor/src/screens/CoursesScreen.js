import React from 'react';
import Screen, { PageTitle, StateView } from '../components/Screen';
import { Glance, GlanceRing } from '../components/Stats';
import { CourseList } from '../components/CourseCard';
import { useCourses } from '../hooks/data/useCourses';
import { ofTotal, percentOrNone, plural } from '../logic/shared/numbers';
import { share } from '../logic/stats/summary';
import { useLocation, useNavigate } from 'react-router-dom';
import { paths, tabOf } from '../routes';

// The Courses tab (route 'CoursesMain' in App.js).
// How the classes are doing, in one place: two rings across all courses (class result, and
// closed of graded, from homeModel's totals), then one row per course. Tapping a row opens
// that course (the Course screen) in the same tab.
export default function CoursesScreen() {
  const navigate = useNavigate();
  const inTab = tabOf(useLocation().pathname);
  const load = useCourses();
  const courses = load.courses;

  // the totals across every course (null while loading)
  let totals = null;
  if (load.home) {
    totals = load.home.totals;
  }

  let content;
  if (courses.length > 0 && totals) {
    content = (
      <>
        <Glance>
          <GlanceRing
            label="Class result"
            value={percentOrNone(totals.classAvg)}
            percent={totals.classAvg}
            testID="tile-result"
          />
          <GlanceRing
            label="Closed"
            value={ofTotal(totals.closed, totals.graded)}
            percent={share(totals.closed, totals.graded)}
            testID="tile-closed"
          />
        </Glance>
        <CourseList
          courses={courses}
          onOpen={course => navigate(paths.course(inTab, course.courseId))}
        />
      </>
    );
  } else {
    content = (
      <StateView
        empty
        emptyTitle="No courses"
        emptyText="You are not teaching any active course this semester."
      />
    );
  }

  return (
    <Screen load={load} refresh testID="courses-screen">
      <PageTitle
        title="Courses"
        note={`${plural(courses.length, 'course')} this semester`}
      />
      {content}
    </Screen>
  );
}

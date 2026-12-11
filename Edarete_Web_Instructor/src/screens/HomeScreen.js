import React from 'react';
import { useSelector } from 'react-redux';
import Screen, { Band, StateView } from '../components/Screen';
import { Glance, GlanceRing } from '../components/Stats';
import { useHome } from '../hooks/data/useCourses';
import { courseColors, useTheme } from '../theme';
import { dateKey } from '../logic/shared/portalTime';
import { dayLabel, greeting } from '../logic/shared/dates';
import { fullName, roleLabel } from '../logic/shared/labels';
import { share } from '../logic/stats/summary';
import Timetable from './Timetable';
import { useNavigate } from 'react-router-dom';
import { paths } from '../routes';

// Home (route 'HomeMain', the "Home" tab): what needs you, and when.
// Three rings show the Mark tab's "To grade", "Open" and "Upcoming" counts; each ring
// opens that list in the Mark tab, so the work itself is listed in one place only.
// Under them is this week's timetable. ONE request answers it all: GET /teaching/home.

// Adds up every count in an object, e.g. { to_grade: 2, open: 3, upcoming: 1 } -> 6.
function sumOfCounts(counts) {
  let total = 0;
  for (const key in counts) {
    total = total + counts[key];
  }
  return total;
}

// "Monday 20 Oct, Lecturer": today and my role, skipping an empty part.
function headerSubtitle(now, role) {
  const parts = [];
  const day = dayLabel(dateKey(now));
  if (day) {
    parts.push(day);
  }
  let roleName;
  if (role) {
    roleName = role.role_name;
  }
  const roleText = roleLabel(roleName);
  if (roleText) {
    parts.push(roleText);
  }
  return parts.join(', ');
}

export default function HomeScreen() {
  const navigate = useNavigate();
  const user = useSelector(state => state.auth.user);
  const role = useSelector(state => state.auth.role);
  const { colors, dark } = useTheme();
  const staff = useHome(); // { home, loading, error, reload, ... }
  const home = staff.home;

  let now = Date.now();
  if (home && home.now) {
    now = home.now;
  }
  let firstName = 'there';
  let email;
  if (user) {
    email = user.email;
    if (user.first_name) {
      firstName = user.first_name;
    }
  }

  const header = (
    <Band
      title={`${greeting()}, ${firstName}`}
      subtitle={headerSubtitle(now, role)}
      avatar={fullName(user, email)}
      avatarTestID="home-avatar"
      onAvatar={() => navigate(paths.tab('me'))}
    />
  );

  // openMark(status): open the Mark tab on that list ('to_grade', 'open' or 'upcoming')
  function openMark(status) {
    navigate(paths.mark({ status: status }));
  }

  // What goes under the header. Nothing until the data has arrived
  // (the Screen shows the loading skeleton or the error itself).
  let content = null;
  if (home && home.courses.length === 0) {
    content = (
      <StateView
        empty
        card
        emptyTitle="No courses"
        emptyText="You are not teaching any active course this semester."
      />
    );
  } else if (home) {
    const work = home.totals.work; // { to_grade, open, upcoming }
    const allWork = sumOfCounts(work);

    // The "To grade" ring has one slice per course, in that course's colour.
    // With nothing to grade, it shows one grey slice instead.
    const toGradeParts = [];
    for (const course of home.courses) {
      if (course.toGrade.length > 0) {
        toGradeParts.push({
          value: course.toGrade.length,
          color: courseColors(course.courseId, dark, course.color).accent,
        });
      }
    }
    if (toGradeParts.length === 0) {
      toGradeParts.push({ value: 1, color: colors.track });
    }

    content = (
      <>
        <Glance testID="glance">
          <GlanceRing
            label="To grade"
            value={String(work.to_grade)}
            parts={toGradeParts}
            onPress={() => openMark('to_grade')}
            testID="tile-to_grade"
          />
          <GlanceRing
            label="Open"
            value={String(work.open)}
            percent={share(work.open, allWork)}
            onPress={() => openMark('open')}
            testID="tile-open"
          />
          <GlanceRing
            label="Upcoming"
            value={String(work.upcoming)}
            percent={share(work.upcoming, allWork)}
            color={colors.dawn}
            onPress={() => openMark('upcoming')}
            testID="tile-upcoming"
          />
        </Glance>
        <Timetable home={home} onAdded={staff.reload} />
      </>
    );
  }

  return (
    <Screen header={header} load={staff} refresh testID="home-screen">
      {content}
    </Screen>
  );
}

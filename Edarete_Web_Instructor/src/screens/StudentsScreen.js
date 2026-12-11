import React, { useEffect, useRef, useState } from 'react';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import { DataGrid } from '@mui/x-data-grid';
import Screen, { PageTitle, StateView } from '../components/Screen';
import { Item, Section } from '../components/List';
import { TextField } from '../components/Controls';
import { Avatar } from '../components/Tags';
import { useCourses } from '../hooks/data/useCourses';
import { PATHS } from '../api/client';
import { callApi } from '../store';
import { plural } from '../logic/shared/numbers';
import { peopleOf } from '../logic/course/people';
import { useTheme } from '../theme';
import { usePullToRefresh } from '../ui/usePullToRefresh';
import { useLocation, useNavigate } from 'react-router-dom';
import { paths, tabOf } from '../routes';

// The Students tab (route 'StudentsMain'): every person I teach, ONCE (one row even when
// they sit in two of my courses), A to Z under letter headings, with a search.
// A row opens the person's own page (StudentScreen).
//   GET /teaching/report/class?course_id (one request per course) -> overall: [{ enrollmentId,
//   name, regNo }]; peopleOf (logic/course/people) merges the enrolments by registration number.

// The class report of every course, as [[course, overall[]], ...].
// A course whose request fails simply adds nobody.
function loadClassReports(courses) {
  const requests = courses.map(course =>
    callApi({
      path: PATHS.classReport,
      query: { course_id: course.courseId },
    }).then(
      result => {
        let overall = [];
        if (result.data && result.data.overall) {
          overall = result.data.overall;
        }
        return [course, overall];
      },
      () => [course, []],
    ),
  );
  return Promise.all(requests);
}

// The people whose name or registration number contains the search words.
function matchingPeople(people, search) {
  const words = search.trim().toLowerCase();
  if (!words) {
    return people;
  }
  return people.filter(person => {
    const text = `${person.name} ${person.regNo}`.toLowerCase();
    return text.includes(words);
  });
}

// Groups the people under the first letter of their name, in the order the letters
// first appear: [{ key: 'A', title: 'A', data: [people...] }, ...].
function sectionsByLetter(people) {
  const sections = [];
  for (const person of people) {
    const letter = person.name.charAt(0).toUpperCase();
    let section = sections.find(s => s.key === letter);
    if (!section) {
      section = { key: letter, title: letter, data: [] };
      sections.push(section);
    }
    section.data.push(person);
  }
  return sections;
}

// "21-CS-001 · CS101, CS202": the registration number and course codes, skipping empty parts.
function personSubtitle(person) {
  const parts = [];
  if (person.regNo) {
    parts.push(person.regNo);
  }
  const codes = person.enrolments.map(e => e.courseCode).join(', ');
  if (codes) {
    parts.push(codes);
  }
  return parts.join(' · ');
}

// The grid's rows: a letter heading ("A") before each section's people. `first` and `last`
// mark the ends of a section, so each letter looks like its own rounded card.
function gridRows(sections) {
  const rows = [];
  for (const section of sections) {
    rows.push({ id: `h-${section.key}`, header: section.title });
    section.data.forEach((person, index) => {
      rows.push({
        id: person.key,
        person: person,
        first: index === 0,
        last: index === section.data.length - 1,
      });
    });
  }
  return rows;
}

function rowClassName({ row }) {
  if (row.header) return 'head';
  return ['person', row.first && 'first', row.last && 'last'].filter(Boolean).join(' ');
}

export default function StudentsScreen() {
  const navigate = useNavigate();
  const inTab = tabOf(useLocation().pathname);
  const { colors } = useTheme();
  const load = useCourses();
  const courses = load.courses;
  const [reports, setReports] = useState(null); // [[course, overall[]], ...] or null while loading
  const [search, setSearch] = useState('');

  // The course list is a new array after every load, even when the courses are the same.
  // So we watch the course ids (as text, e.g. "12,15") to know when to fetch again, and
  // keep the newest list in a ref so the fetch can read it without re-running.
  const courseIds = courses.map(c => c.courseId).join(',');
  const latestCourses = useRef(courses);
  latestCourses.current = courses;

  // Load every course's class report when the screen opens and whenever the course ids
  // change. courseIds is not used inside: it is listed only to say WHEN to run again.
  useEffect(() => {
    let isCancelled = false;
    loadClassReports(latestCourses.current).then(rows => {
      if (!isCancelled) {
        setReports(rows);
      }
    });
    // cleanup: a screen closed (or a newer fetch started) mid-request must not set state
    return () => {
      isCancelled = true;
    };
  }, [courseIds]);

  let people = [];
  if (reports) {
    people = peopleOf(reports);
  }
  const sections = sectionsByLetter(matchingPeople(people, search));

  function openStudent(person) {
    // only the ids are sent; StudentScreen looks up the rest
    const enrolments = person.enrolments.map(e => ({
      courseId: e.courseId,
      enrollmentId: e.enrollmentId,
    }));
    navigate(paths.student(inTab, person.key), {
      state: { title: person.name, enrolments: enrolments },
    });
  }

  // One person's row, or a letter heading.
  function renderCell({ row }) {
    if (row.header) {
      return (
        <Stack style={styles.head}>
          <Section title={row.header} />
        </Stack>
      );
    }
    const person = row.person;
    return (
      <Item
        testID={`student-${person.key}`}
        left={<Avatar name={person.name} />}
        title={person.name}
        subtitle={personSubtitle(person)}
        chevron
      />
    );
  }

  // Pull to refresh: reload the courses and the reports at the same time.
  function onRefresh() {
    load.reload();
    loadClassReports(courses).then(setReports);
  }
  const refreshing = Boolean(load.refreshing);
  const pullHandlers = usePullToRefresh(onRefresh, refreshing);

  const rows = gridRows(sections);

  // Until both the courses and the reports have arrived, show the loading skeleton.
  // If the courses failed to load, show the error and its Retry button instead.
  if (!load.home || !reports) {
    const stillLoading = {
      data: null,
      loading: !load.error,
      error: load.error,
      refreshing: load.refreshing,
      reload: load.reload,
    };
    return <Screen load={stillLoading} testID="students-tab" />;
  }

  return (
    <Screen scroll={false} testID="students-tab">
      <Stack {...pullHandlers} style={styles.scroll}>
        {refreshing ? <LinearProgress sx={{ height: '3px', flexShrink: 0 }} /> : null}
        <Stack style={styles.content} data-testid="students-list">
          <Stack style={styles.top}>
            <PageTitle
              title="Students"
              note={plural(people.length, 'student')}
            />
            <TextField
              search
              placeholder="Search by name or registration number"
              value={search}
              onChangeText={setSearch}
              autoCorrect={false}
              testID="students-search"
            />
          </Stack>
          {rows.length ? (
            <DataGrid
              aria-label="Students"
              autoHeight
              rows={rows}
              columns={[
                { field: 'person', flex: 1, renderCell: renderCell },
              ]}
              getRowHeight={() => 'auto'}
              getRowClassName={rowClassName}
              columnHeaderHeight={0}
              disableColumnMenu
              disableRowSelectionOnClick
              initialState={{ pagination: { paginationModel: { pageSize: 100 } } }}
              pageSizeOptions={[100]}
              hideFooter={rows.length <= 100}
              onRowClick={({ row }) => {
                if (row.person) openStudent(row.person);
              }}
              onCellKeyDown={({ row }, event) => {
                if (row.person && event.key === 'Enter') openStudent(row.person);
              }}
              sx={gridSx(colors)}
            />
          ) : (
            <StateView
              empty
              card
              emptyTitle="No students match"
              emptyText="Try another name."
            />
          )}
        </Stack>
      </Stack>
    </Screen>
  );
}

const styles = {
  scroll: { flex: '1 1 0%', minHeight: 0, overflowY: 'auto', scrollbarWidth: 'none' },
  content: { paddingInline: 16, paddingBottom: 20 },
  top: { gap: 12, paddingTop: 4, paddingBottom: 4 },
  head: { width: '100%', paddingTop: 14, paddingBottom: 8 },
};

// No grid frame or headers: letter headings on the page, one rounded card per letter.
function gridSx(colors) {
  const line = `1px solid ${colors.line}`;
  return {
    border: 'none',
    '--DataGrid-containerBackground': 'transparent',
    backgroundColor: 'transparent',
    '& .MuiDataGrid-main, & .MuiDataGrid-virtualScroller': { backgroundColor: 'transparent' },
    '& .MuiDataGrid-columnHeaders': { display: 'none' },
    '& .MuiDataGrid-filler, & .MuiDataGrid-scrollbarFiller': { display: 'none' },
    '& .MuiDataGrid-row': { overflow: 'hidden', '--rowBorderColor': 'transparent' },
    '& .MuiDataGrid-cell': { border: 'none', padding: 0, alignItems: 'stretch' },
    '& .person': { backgroundColor: colors.card, cursor: 'pointer', borderTop: line },
    '& .person:active': { backgroundColor: colors.fill },
    '& .first': { borderTop: 'none', borderTopLeftRadius: '14px', borderTopRightRadius: '14px' },
    '& .last': { borderBottomLeftRadius: '14px', borderBottomRightRadius: '14px' },
    '& .head:hover': { backgroundColor: 'transparent' },
  };
}

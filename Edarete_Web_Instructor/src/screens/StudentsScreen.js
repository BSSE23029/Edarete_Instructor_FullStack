import React, { useEffect, useRef, useState } from 'react';
import { RefreshControl, SectionList, StyleSheet, View } from '../native';
import Screen, { PageTitle, StateView } from '../components/Screen';
import { Item, ListRow, Section } from '../components/List';
import { TextField } from '../components/Controls';
import { Avatar } from '../components/Tags';
import { useCourses } from '../hooks/courses';
import { PATHS } from '../api/client';
import { callApi } from '../store';
import { plural } from '../logic/format';
import { peopleOf } from '../logic/teaching';
import { useTheme } from '../theme';

// The Students tab (route 'StudentsMain'): every person I teach, ONCE (one row even when
// they sit in two of my courses), A to Z under letter headings, with a search.
// A row opens the person's own page (StudentScreen).
//   GET /teaching/report/class?course_id (one request per course) -> overall: [{ enrollmentId,
//   name, regNo }]; peopleOf (logic/teaching) merges the enrolments by registration number.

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
// first appear: [{ key: 'A', title: 'A', data: [people...] }, ...] (SectionList's format).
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

export default function StudentsScreen({ navigation }) {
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
    navigation.navigate('Student', {
      title: person.name,
      enrolments: enrolments,
    });
  }

  // One person's row. ListRow draws the rounded card corners from index and count.
  function renderItem({ item, index, section }) {
    return (
      <ListRow index={index} count={section.data.length}>
        <Item
          testID={`student-${item.key}`}
          left={<Avatar name={item.name} />}
          title={item.name}
          subtitle={personSubtitle(item)}
          chevron
          onPress={() => openStudent(item)}
        />
      </ListRow>
    );
  }

  // A letter heading ("A"). The page colour behind it hides rows scrolling under it.
  function renderSectionHeader({ section }) {
    return (
      <View style={[styles.head, { backgroundColor: colors.page }]}>
        <Section title={section.title} />
      </View>
    );
  }

  // Pull to refresh: reload the courses and the reports at the same time.
  function onRefresh() {
    load.reload();
    loadClassReports(courses).then(setReports);
  }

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
      <SectionList
        testID="students-list"
        sections={sections}
        keyExtractor={person => person.key}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        stickySectionHeadersEnabled
        ListHeaderComponent={
          <View style={styles.top}>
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
          </View>
        }
        ListEmptyComponent={
          <StateView
            empty
            card
            emptyTitle="No students match"
            emptyText="Try another name."
          />
        }
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        // render a screenful first, then the rest in small batches (long lists stay fast)
        initialNumToRender={14}
        maxToRenderPerBatch={10}
        windowSize={7}
        refreshControl={
          <RefreshControl
            refreshing={Boolean(load.refreshing)}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingBottom: 20 },
  top: { gap: 12, paddingTop: 4, paddingBottom: 4 },
  head: { paddingTop: 14, paddingBottom: 8 },
});

import React from 'react';
import { StyleSheet } from '../native';
import { Item, List } from './List';
import { IconTile } from './Tags';
import Text from './Text';
import { courseColors, useTheme } from '../theme';
import { ofTotal, percentOrNone } from '../logic/format';

// CourseList: the Courses tab's list - one row per course showing its code, name,
// how many assessments are closed, and the class result. Tapping a row calls onOpen.
//   courses  the courses to show; each has courseId, courseCode, courseName, color,
//            classAvg, closed and graded
//   onOpen   called with the tapped course
export function CourseList({ courses, onOpen }) {
  const { colors, dark } = useTheme();
  return (
    <List testID="course-list">
      {courses.map(course => (
        <CourseRow
          key={course.courseId}
          course={course}
          onOpen={onOpen}
          colors={colors}
          dark={dark}
        />
      ))}
    </List>
  );
}

// CourseRow: one course in the list.
//   course  the course to show
//   onOpen  called with the course when the row is tapped
//   colors  the theme's colours
//   dark    true when the dark theme is on
function CourseRow({ course, onOpen, colors, dark }) {
  const accent = courseColors(course.courseId, dark, course.color).accent;
  const closedText = ofTotal(course.closed.length, course.graded.length);

  // No class result yet = grey text.
  const resultColor = course.classAvg == null ? colors.inkMute : colors.ink;

  return (
    <Item
      testID={'course-' + course.courseId}
      left={<IconTile name="book" color={accent} course />}
      title={course.courseName}
      subtitle={course.courseCode + ', ' + closedText + ' closed'}
      end={
        <Text style={[styles.value, { color: resultColor }]}>
          {percentOrNone(course.classAvg)}
        </Text>
      }
      chevron
      onPress={() => onOpen(course)}
    />
  );
}

const styles = StyleSheet.create({
  value: { fontSize: 17, fontWeight: '700', fontVariant: ['tabular-nums'] },
});

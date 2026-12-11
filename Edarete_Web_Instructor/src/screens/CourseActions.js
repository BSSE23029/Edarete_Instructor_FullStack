import React from 'react';
import { useSelector } from 'react-redux';
import { Item, List } from '../components/List';
import { BottomSheet } from '../components/Controls';
import { Chip, IconTile } from '../components/Tags';
import { selectCan } from '../store';
import { useNavigate } from 'react-router-dom';
import { useOpenForm } from '../hooks/ui/navigation';
import { paths } from '../routes';

// G1 / H1: the course actions sheet, opened from the "more" button on the Course screen.
// An instructor sees three actions. A TA (or lab engineer) sees what the instructor may
// grant: granted rows open as usual, the rest stay visible but locked, saying who to ask.
// The server checks the same permissions again when anything is saved.
//
// Props (CourseScreen is the only caller):
//   visible      true while the sheet is open
//   onClose      closes the sheet; also called before every row opens its screen
//   courseId     this course
//   courseCode   this course's code, e.g. 'SE411T-B' (undefined while loading)
//   instructor   the instructor's name, or undefined ("Ask the instructor")
//   ta           true for a TA or lab engineer: shows the locked TA rows
export default function CourseActions({
  visible,
  onClose,
  courseId,
  courseCode,
  instructor,
  ta,
}) {
  const navigate = useNavigate();
  const openForm = useOpenForm();
  // what this user may do (each is true or false)
  const canMark = useSelector(s => selectCan(s, 'add_subcomponentmarks'));
  const canAddAssessment = useSelector(s => selectCan(s, 'add_subcomponents'));
  const canAddComponent = useSelector(s => selectCan(s, 'add_classcomponent'));

  // the line under a locked TA row
  let ask = 'Not granted. Ask the instructor';
  if (instructor) {
    ask = `Not granted. Ask ${instructor}`;
  }

  // Each action closes the sheet first, then opens its screen.
  function openMarkTab() {
    onClose();
    navigate(paths.mark({ courseId: courseId, status: 'to_grade' }));
  }
  function openNewAssessment() {
    onClose();
    openForm(paths.newAssessment(courseId));
  }
  function openNewComponent() {
    onClose();
    openForm(paths.componentForm(courseId));
  }
  function openCourseStaff() {
    onClose();
    openForm(paths.courseStaff(courseId));
  }

  let title;
  let rows;
  if (ta) {
    // A TA: every row is shown; a row the instructor has not granted is locked.
    title = courseCode;
    rows = (
      <List>
        <ActionRow
          name="mark"
          icon="checkbox-outline"
          title="Mark work"
          subtitle={canMark ? 'Granted' : ask}
          onPress={openMarkTab}
          locked={!canMark}
        />
        <ActionRow
          name="assessment"
          icon="document-outline"
          title="New assessment"
          subtitle={canAddAssessment ? 'Granted' : ask}
          onPress={openNewAssessment}
          locked={!canAddAssessment}
        />
        <ActionRow
          name="component"
          icon="grid-outline"
          title="New component"
          subtitle={canAddComponent ? 'Granted' : 'Instructor only'}
          onPress={openNewComponent}
          locked={!canAddComponent}
        />
        {/* Placeholder: releasing marks is not built yet, so this row is always locked and
            opens nothing. */}
        <ActionRow
          name="release"
          icon="eye-outline"
          title="Release marks"
          subtitle="Not granted"
          onPress={null}
          locked
        />
      </List>
    );
  } else {
    // The instructor: three actions, none locked.
    title = `Add to ${courseCode || 'course'}`;
    rows = (
      <List>
        <ActionRow
          name="assessment"
          icon="document-outline"
          title="New assessment"
          subtitle="Quiz, assignment, lab, exam"
          onPress={openNewAssessment}
        />
        <ActionRow
          name="component"
          icon="grid-outline"
          title="New component"
          subtitle="A graded part and its weightage"
          onPress={openNewComponent}
        />
        <ActionRow
          name="staff"
          icon="people-outline"
          title="Course staff"
          subtitle="Appoint a TA, set what they can do"
          onPress={openCourseStaff}
        />
      </List>
    );
  }

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      testID="course-actions"
      title={title}
      right={
        <Chip
          tone={ta ? 'warn' : 'acc'}
          label={ta ? 'Teaching assistant' : 'Instructor'}
        />
      }
    >
      {rows}
    </BottomSheet>
  );
}

// One action row.
//   name      the row's name; tests find it as `action-<name>`
//   icon      the icon name shown on the left
//   title     the row's text; subtitle  the line under it
//   onPress   what a tap does (null = nothing)
//   locked    true dims the row, shows a lock and ignores taps
function ActionRow({ name, icon, title, subtitle, onPress, locked }) {
  return (
    <Item
      testID={`action-${name}`}
      left={<IconTile name={icon} />}
      title={title}
      subtitle={subtitle}
      onPress={onPress}
      locked={locked}
      chevron={!locked}
    />
  );
}

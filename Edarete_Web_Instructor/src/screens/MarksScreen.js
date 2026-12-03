import React, { useCallback, useRef, useState } from 'react';
import { Alert, FlatList, StyleSheet, View } from '../native';
import Icon from '../components/Icon';
import Screen, { Band, StateView } from '../components/Screen';
import { Card, Item, ListRow } from '../components/List';
import { Button, MarkInput, Segmented } from '../components/Controls';
import { Avatar, Txt } from '../components/Tags';
import { Meter } from '../components/Stats';
import { useConfirmLeave, useReloadOnFocus } from '../hooks';
import { useMarkSheet } from '../hooks/useMarkSheet';
import { ofTotal, plural, portalMs, shortDate, trim2 } from '../logic/format';
import { checkEntry, totalOf } from '../logic/teaching';
import { useTheme } from '../theme';

// A3 Quick marking: one number per student. An item WITH questions is marked per
// question (they carry the CLOs OBE is computed from), so its row shows the total
// and tapping the student opens B2 (StudentWorkScreen).
// route.params
//   courseId         the course: band colour, and passed on to StudentWork
//   subComponentId   the assessment to mark (useMarkSheet)
//   title            the band title until the sheet loads (the item's name)
export default function MarksScreen({ route, navigation }) {
  const { courseId, subComponentId, title } = route.params;
  const { colors } = useTheme();
  const sheet = useMarkSheet(subComponentId);
  const sub = sheet.sub;
  const questions = sheet.questions;
  const students = sheet.students;
  const outOf = sheet.outOf;
  const entries = sheet.entries;
  const dirty = sheet.dirty;
  const reload = sheet.reload;
  // the list shown: 'todo' (To grade) | 'done' (Marked)
  const [view, setView] = useState('todo');

  useConfirmLeave(
    dirty.length > 0,
    `${plural(
      dirty.length,
      'student',
    )} changed and not saved. Discard unsaved marks?`,
  );

  // Back from B2 (which may have saved): load again, unless we hold unsaved edits.
  // useReloadOnFocus needs a function that stays the same between renders. If `dirty`
  // were a useCallback dependency, the function would change on every edit (and on every
  // load), and the focus effect would run again while the screen is open. So `dirty` is
  // read through a ref: the ref always holds the newest value without changing the function.
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;
  // useCallback kept: useReloadOnFocus needs a stable function
  const reloadIfClean = useCallback(() => {
    if (dirtyRef.current.length === 0) {
      reload();
    }
  }, [reload]);
  useReloadOnFocus(reloadIfClean);

  // Split by what the SERVER has, so a row doesn't jump lists while being typed in.
  // isMarked: true once the gradebook has a mark for this student
  function isMarked(student) {
    return Boolean(student.gradebook) && student.gradebook.obtained != null;
  }
  const marked = students.filter(isMarked);
  const todo = students.filter(student => !isMarked(student));
  let shown = marked;
  if (view === 'todo') {
    shown = todo;
  }
  const count = shown.length;

  // save: save every changed row, then show what the server said
  async function save() {
    const res = await sheet.save();
    if (!res) {
      return;
    }
    let message = res.message || 'Marks saved.';
    // the rows the server skipped, one bullet line each
    if (res.skipped && res.skipped.length) {
      const lines = [];
      for (const skipped of res.skipped) {
        lines.push(`• ${skipped.reason}`);
      }
      message = `${message}\n\n${lines.join('\n')}`;
    }
    Alert.alert('Saved', message);
    reload();
  }

  // openStudent: B2 for one student
  function openStudent(student) {
    navigation.navigate('StudentWork', {
      courseId: courseId,
      subComponentId: subComponentId,
      enrollmentId: student.enrollmentId,
    });
  }

  // renderStudent: FlatList calls it with { item: one student, index } for each row
  function renderStudent({ item, index }) {
    const student = item;
    const entry = entries[student.enrollmentId];
    if (!entry) {
      return null;
    }

    let handed = 'Not submitted';
    if (student.submission) {
      handed = 'Submitted';
      if (student.submission.late) {
        handed = 'Submitted, late';
      }
    }

    // With questions: the total and a chevron (marking happens in B2).
    // Without: one mark box right in the row.
    let end;
    if (questions.length) {
      end = (
        <View style={styles.end}>
          <Txt variant="small" color={colors.ink} style={styles.total}>
            {trim2(totalOf(entry, questions))} / {trim2(outOf)}
          </Txt>
          <Icon name="chevron-forward" size={14} color={colors.inkMute} />
        </View>
      );
    } else {
      end = (
        <MarkInput
          value={entry.total}
          onChangeText={text => sheet.edit(student.enrollmentId, null, text)}
          bad={Boolean(checkEntry(entry, questions, outOf))}
          testID={`mark-${student.enrollmentId}`}
        />
      );
    }

    return (
      <ListRow index={index} count={count}>
        <Item
          left={<Avatar name={student.studentName} />}
          title={student.studentName || student.regNum}
          subtitle={handed}
          testID={`student-${student.enrollmentId}`}
          onPress={() => openStudent(student)}
          end={end}
        />
      </ListRow>
    );
  }

  // The band: its title, and a subtitle such as "CS-101, closes 12 Oct, out of 10".
  let bandTitle = 'Marks';
  if (sub && sub.name) {
    bandTitle = sub.name;
  } else if (title) {
    bandTitle = title;
  }
  let bandCourseId = courseId;
  let subtitle = null;
  if (sub) {
    if (bandCourseId == null) {
      bandCourseId = sub.courseId;
    }
    const parts = [];
    if (sub.courseCode) {
      parts.push(sub.courseCode);
    }
    let deadline = null;
    if (sub.lateSubmission) {
      deadline = sub.lateSubmission.endTime;
    }
    if (deadline) {
      const closed = (portalMs(deadline) || 0) < Date.now();
      if (closed) {
        parts.push(`closed ${shortDate(deadline)}`);
      } else {
        parts.push(`closes ${shortDate(deadline)}`);
      }
    }
    parts.push(`out of ${trim2(outOf)}`);
    subtitle = parts.join(', ');
  }
  const header = (
    <Band
      courseId={bandCourseId}
      title={bandTitle}
      onBack={navigation.goBack}
      subtitle={subtitle}
    />
  );

  let markedPercent = 0;
  if (students.length) {
    markedPercent = (100 * marked.length) / students.length;
  }
  let emptyText = 'No one is marked yet.';
  if (view === 'todo') {
    emptyText = 'Everyone is marked.';
  }

  return (
    <Screen header={header} scroll={false} load={sheet} testID="marks-screen">
      {/* L5: virtualised list of the class, one row per enrollment (a unique string key, never the
         index)
      */}
      <FlatList
        testID="marks-list"
        data={shown}
        keyExtractor={student => String(student.enrollmentId)}
        initialNumToRender={12}
        maxToRenderPerBatch={10}
        windowSize={7}
        renderItem={renderStudent}
        extraData={entries}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.head}>
            <Card>
              <Meter
                label="Marked"
                value={ofTotal(marked.length, students.length)}
                percent={markedPercent}
              />
            </Card>
            <Segmented
              value={view}
              onChange={setView}
              testID="marks-view"
              options={[
                { key: 'todo', label: 'To grade', count: todo.length },
                { key: 'done', label: 'Marked', count: marked.length },
              ]}
            />
            {questions.length ? (
              <Txt variant="label">
                {`${plural(
                  questions.length,
                  'question',
                )}: tap a student to mark each question (question marks count towards their CLOs).`}
              </Txt>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <StateView
            empty
            card
            emptyIcon="checkmark-done-outline"
            emptyText={emptyText}
          />
        }
        ListFooterComponent={
          !questions.length && students.length ? (
            <Button
              wide
              title="Save marks"
              onPress={save}
              loading={sheet.saving}
              disabled={!dirty.length}
              style={styles.save}
              testID="save-marks"
            />
          ) : null
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 20 },
  head: { gap: 14, marginBottom: 14 },
  end: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  total: { fontWeight: '600', fontVariant: ['tabular-nums'] },
  save: { marginTop: 14 },
});

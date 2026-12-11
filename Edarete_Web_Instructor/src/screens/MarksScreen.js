import React, { useCallback, useRef, useState } from 'react';
import Stack from '@mui/material/Stack';
import { DataGrid } from '@mui/x-data-grid';
import { showAlert } from '../ui/alert';
import Screen, { Band, StateView } from '../components/Screen';
import { Card, Item } from '../components/List';
import { Button, MarkInput, Segmented } from '../components/Controls';
import { Avatar, Txt } from '../components/Tags';
import Icon from '../components/Icon';
import { Meter } from '../components/Stats';
import { useConfirmLeave, useReloadOnFocus } from '../hooks';
import { useMarkSheet } from '../hooks/forms/useMarkSheet';
import { ofTotal, plural, trim2 } from '../logic/shared/numbers';
import { portalMs } from '../logic/shared/portalTime';
import { shortDate } from '../logic/shared/dates';
import { checkEntry, totalOf } from '../logic/marking/entry';
import { useTheme } from '../theme';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useGoBack } from '../hooks/ui/navigation';
import { paths, tabOf } from '../routes';

// A3 Quick marking: one number per student. An item WITH questions is marked per
// question (they carry the CLOs OBE is computed from), so its row shows the total
// and tapping the student opens B2 (StudentWorkScreen).
// route.params
//   courseId         the course: band colour, and passed on to StudentWork
//   subComponentId   the assessment to mark (useMarkSheet)
//   title            the band title until the sheet loads (the item's name)
export default function MarksScreen() {
  const params = useParams();
  const courseId = Number(params.courseId);
  const subComponentId = Number(params.subComponentId);
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const title = state?.title;
  const goBack = useGoBack();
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
    showAlert('Saved', message);
    reload();
  }

  // openStudent: B2 for one student
  function openStudent(student) {
    navigate(paths.studentWork(tabOf(pathname), courseId, subComponentId, student.enrollmentId));
  }

  // renderStudent: the first cell of a student's row (a tap opens B2: onRowClick)
  function renderStudent({ row }) {
    const student = row.student;

    let handed = 'Not submitted';
    if (student.submission) {
      handed = 'Submitted';
      if (student.submission.late) {
        handed = 'Submitted, late';
      }
    }

    return (
      <Item
        left={<Avatar name={student.studentName} />}
        title={student.studentName || student.regNum}
        subtitle={handed}
        testID={`student-${student.enrollmentId}`}
      />
    );
  }

  // The second cell. With questions: the total (marking happens in B2). Without: the mark box.
  function renderMark({ row }) {
    const { student, entry } = row;
    let value;
    if (questions.length) {
      value = (
        <Txt variant="small" color={colors.ink} style={styles.total}>
          {trim2(totalOf(entry, questions))} / {trim2(outOf)}
        </Txt>
      );
    } else {
      value = (
        <MarkInput
          value={entry.total}
          onChangeText={text => sheet.edit(student.enrollmentId, null, text)}
          bad={Boolean(checkEntry(entry, questions, outOf))}
          testID={`mark-${student.enrollmentId}`}
        />
      );
    }
    return (
      <>
        {value}
        <Icon name="chevron-forward" size={16} color={colors.chevron} />
      </>
    );
  }

  // one row per enrollment (a unique id, never the index)
  const rows = shown
    .filter(student => entries[student.enrollmentId])
    .map(student => ({
      id: student.enrollmentId,
      student: student,
      entry: entries[student.enrollmentId],
    }));
  const columns = [
    { field: 'student', flex: 1, renderCell: renderStudent },
    {
      field: 'mark',
      width: questions.length ? 124 : 110,
      cellClassName: 'mark',
      renderCell: renderMark,
    },
  ];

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
      onBack={goBack}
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
      <Stack style={styles.scroll}>
        <Stack style={styles.list} data-testid="marks-list">
          <Stack style={styles.head}>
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
          </Stack>
          {rows.length ? (
            <DataGrid
              // a new grid per list, so it opens on its first page
              key={view}
              aria-label="Marks"
              autoHeight
              rows={rows}
              columns={columns}
              getRowHeight={() => 'auto'}
              columnHeaderHeight={0}
              disableColumnMenu
              disableRowSelectionOnClick
              initialState={{ pagination: { paginationModel: { pageSize: 100 } } }}
              pageSizeOptions={[100]}
              hideFooter={rows.length <= 100}
              onRowClick={({ row }) => openStudent(row.student)}
              onCellKeyDown={({ field, row }, event) => {
                // Enter typed in the mark box stays there
                if (field === 'student' && event.key === 'Enter') openStudent(row.student);
              }}
              sx={gridSx(colors)}
            />
          ) : (
            <StateView
              empty
              card
              emptyIcon="checkmark-done-outline"
              emptyText={emptyText}
            />
          )}
          {!questions.length && students.length ? (
            <Button
              wide
              title="Save marks"
              onPress={save}
              loading={sheet.saving}
              disabled={!dirty.length}
              style={styles.save}
              testID="save-marks"
            />
          ) : null}
        </Stack>
      </Stack>
    </Screen>
  );
}

const styles = {
  scroll: { flex: '1 1 0%', minHeight: 0, overflowY: 'auto', scrollbarWidth: 'none' },
  list: { paddingInline: 16, paddingTop: 14, paddingBottom: 20 },
  head: { gap: 14, marginBottom: 14 },
  total: { fontWeight: 600, fontVariantNumeric: 'tabular-nums' },
  save: { marginTop: 14 },
};

// One card of rows, no grid frame or headers.
function gridSx(colors) {
  return {
    border: 'none',
    borderRadius: '14px',
    overflow: 'hidden',
    backgroundColor: colors.card,
    '& .MuiDataGrid-columnHeaders': { display: 'none' },
    '& .MuiDataGrid-filler, & .MuiDataGrid-scrollbarFiller': { display: 'none' },
    '& .MuiDataGrid-row': { cursor: 'pointer', '--rowBorderColor': 'transparent' },
    '& .MuiDataGrid-row + .MuiDataGrid-row': { borderTop: `1px solid ${colors.line}` },
    '& .MuiDataGrid-row:active': { backgroundColor: colors.fill },
    '& .MuiDataGrid-cell': { border: 'none', padding: 0, alignItems: 'center' },
    // the box inside shows its own focus
    '& .MuiDataGrid-cell.mark:focus, & .MuiDataGrid-cell.mark:focus-within': { outline: 'none' },
    '& .MuiDataGrid-cell.mark': {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '12px',
      paddingRight: '16px',
    },
  };
}

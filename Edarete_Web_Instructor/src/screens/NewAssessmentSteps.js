import React, { useState } from 'react';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Text from '../components/Text';
import Icon from '../components/Icon';
import { Card, List, Item, Section } from '../components/List';
import {
  BottomSheet,
  Button,
  Field,
  Segmented,
  SelectField,
  TextField,
} from '../components/Controls';
import { Chip, ChoiceChips, Dot, Txt } from '../components/Tags';
import { DURATIONS, closesAt, minutesOf } from '../logic/assessment/defaults';
import { lateUntil } from '../logic/assessment/body';
import { questionMarksTotal } from '../logic/assessment/questions';
import { TIME_OPTIONS, dayDate, dayLabel, dayOptions, timeLabel } from '../logic/shared/dates';
import { ofTotal, plural, trim2 } from '../logic/shared/numbers';
import { chipColours, courseColors, useTheme } from '../theme';
import { showAlert } from '../ui/alert';
import Tappable from './Tappable';

// WEIGHT_NOTE: the Weightage info alert. Edit the text to change what the alert says.
const WEIGHT_NOTE =
  "Leave it blank to share what is left of the component's weightage equally with the other " +
  'blank items, or fix a % of the course.';
// SKIP_MODES: a quiz's "Skipping questions" choices (keys are advanced_quizSkipMode's values)
const SKIP_MODES = [
  { key: 'off', label: 'Off' },
  { key: 'unlimited', label: 'Unlimited' },
  { key: 'limited', label: 'Limited' },
];
// LATE_DAYS: the "Late for" choices, in days; add a number to offer it. The value picked at
// the start is emptySettings().lateDays in logic/assessment/defaults.js ('2'); keep that value listed.
const LATE_DAYS = [1, 2, 3, 5, 7, 14].map(d => ({
  key: String(d),
  label: plural(d, 'day'),
}));
// LATE_PCT: the "Penalty" choices, % off per late day (0 = No penalty); the start value is
// emptySettings().latePercent ('10').
const LATE_PCT = [0, 5, 10, 15, 20, 25, 50].map(p => ({
  key: String(p),
  label: p ? `${p}% off per day` : 'No penalty',
}));

// durationOptions(duration): the "Stays open for" choices. A saved length that is not one of
// DURATIONS (e.g. 90 minutes) is offered first, as "1.5 h", so the picker can show it.
function durationOptions(duration) {
  let listed = false;
  for (const d of DURATIONS) {
    if (d.key === duration) listed = true;
  }
  const minutes = minutesOf(duration);
  if (!minutes || listed) return DURATIONS;
  const saved = { key: duration, label: `${trim2(minutes / 60)} h` };
  return [saved].concat(DURATIONS);
}

// dateOptions(days, date): the Day choices. A day that is not in the list (e.g. an edited
// item that opened last month) is offered first.
function dateOptions(days, date) {
  if (!date) return days;
  for (const d of days) {
    if (d.key === date) return days;
  }
  return [{ key: date, label: dayLabel(date) }].concat(days);
}

// ---------- BasicsStep ----------
// G2 Step 1: Basics - course, component (tiles in their shades with item counts),
// name, marks, weightage (with the live share line), when it opens and for how
// long, and Blank or Copy an earlier one. No CLOs here: the questions carry them.
// Props (all from NewAssessmentScreen)
//   v               state.basics: { courseId, componentId, name, totalMarks, weightage, date,
//                   time, duration, startFrom }; ids are strings
//   patch           changes => dispatch({ type: 'changeBasics', changes })
//   errors          validateBasics(...) once Next was tried, else {}; keys courseId,
//                   componentId, name, totalMarks, weightage, start, duration
//   courses         head.courses: the Course picker's options
//   course          head.course: the picked course (its components and assessments), or null
//   shades          head.shades: Map componentId -> that component's colour
//   weight          weightageInfo(...): { share, left, error, text } for the live share line
//   onCopy          "Copy an earlier one": () => setCopying(true) opens the CopySheet; null
//                   (an edit) hides "Start from"
//   onNext          "Next: Questions": goQuestions
export function BasicsStep({
  v,
  patch,
  errors,
  courses,
  course,
  shades,
  weight,
  onCopy,
  onNext,
}) {
  const { colors, dark } = useTheme();
  const [when, setWhen] = useState(false); // the "Opens on" sheet is open
  const days = dayOptions();

  // setBasic('name', 'Quiz 4'): change one Basics field
  function setBasic(key, value) {
    const changes = {};
    changes[key] = value;
    patch(changes);
  }

  // the line under "Opens on": an error, else when it closes
  const end = closesAt(v);
  let closeLine = '';
  if (errors.start) {
    closeLine = errors.start;
  } else if (errors.duration) {
    closeLine = errors.duration;
  } else if (end) {
    closeLine = `Closes ${dayLabel(end.date)}, ${timeLabel(end.time)}`;
  }

  let components = [];
  let items = [];
  if (course) {
    components = course.components || [];
    items = course.assessments || [];
  }

  // "Start from": Copy opens the copy sheet, Blank stays blank
  const pickStart = key => {
    if (key === 'copy') {
      onCopy();
    } else {
      setBasic('startFrom', 'blank');
    }
  };

  return (
    <>
      <Field label="Course" required error={errors.courseId}>
        <SelectField
          title="Course"
          value={v.courseId}
          onChange={id => patch({ courseId: id, componentId: '' })}
          testID="na-course"
          options={courses.map(c => ({
            key: String(c.courseId),
            label: `${c.courseCode}, ${c.courseName}`,
            color: courseColors(c.courseId, dark, c.color).accent,
          }))}
        />
      </Field>

      <Field label="Which component?" required error={errors.componentId}>
        <Stack direction="row" style={styles.picks}>
          {components.map(c => {
            const on = String(c.componentId) === v.componentId;
            const shade = shades.get(c.componentId) || colors.primary;
            // the picked tile gets a thicker border in its shade and a tinted background
            let pickStyle = {
              borderColor: colors.line,
              backgroundColor: colors.card,
            };
            if (on) {
              pickStyle = {
                ...styles.picked,
                borderColor: shade,
                backgroundColor: chipColours(shade, dark).tint,
              };
            }
            return (
              <Tappable
                key={c.componentId}
                testID={`na-comp-${c.componentId}`}
                onPress={() => setBasic('componentId', String(c.componentId))}
                style={{ ...styles.pick, ...pickStyle }}
              >
                <Dot color={shade} />
                <Txt
                  variant="label"
                  color={colors.ink}
                  style={styles.flex}
                  numberOfLines={1}
                >
                  {c.name}
                </Txt>
                <Text style={[styles.count, { color: colors.inkMute }]}>
                  {items.filter(a => a.componentId === c.componentId).length}
                </Text>
              </Tappable>
            );
          })}
        </Stack>
      </Field>

      <Field
        label="Name"
        required
        live="What students will see"
        error={errors.name}
      >
        <TextField
          value={v.name}
          onChangeText={value => setBasic('name', value)}
          returnKeyType="done"
          placeholder="e.g. Quiz 4"
          invalid={Boolean(errors.name)}
          testID="na-name"
        />
      </Field>

      <Stack direction="row" style={styles.row2}>
        <Stack style={styles.flex}>
          <Field label="Total marks" required error={errors.totalMarks}>
            <TextField
              value={v.totalMarks}
              onChangeText={value => setBasic('totalMarks', value)}
              keyboardType="decimal-pad"
              returnKeyType="done"
              invalid={Boolean(errors.totalMarks)}
              testID="na-total"
            />
          </Field>
        </Stack>
        <Stack style={styles.flex}>
          <Field
            label="Weightage"
            info
            onInfo={() => showAlert('Weightage', WEIGHT_NOTE)}
          >
            <TextField
              value={v.weightage}
              onChangeText={value => setBasic('weightage', value)}
              keyboardType="decimal-pad"
              returnKeyType="done"
              placeholder="Share the rest"
              invalid={Boolean(weight.error)}
              testID="na-weightage"
            />
          </Field>
        </Stack>
      </Stack>
      {weight.error || weight.text ? (
        <Txt
          variant="live"
          color={weight.error ? colors.error : undefined}
          style={styles.under}
          testID="na-weight-line"
        >
          {weight.error || weight.text}
        </Txt>
      ) : null}

      <Stack direction="row" style={styles.row2}>
        <Stack style={styles.flex}>
          <Field label="Opens on" required>
            <SelectField
              onPress={() => setWhen(true)}
              display={
                v.date ? `${dayLabel(v.date)}, ${timeLabel(v.time)}` : null
              }
              invalid={Boolean(errors.start)}
              testID="na-opens"
            />
          </Field>
        </Stack>
        <Stack style={styles.flex}>
          <Field label="Stays open for" required>
            <SelectField
              title="Stays open for"
              value={v.duration}
              onChange={value => setBasic('duration', value)}
              options={durationOptions(v.duration)}
              invalid={Boolean(errors.duration)}
              testID="na-duration"
            />
          </Field>
        </Stack>
      </Stack>
      {closeLine ? (
        <Txt
          variant="live"
          color={errors.start || errors.duration ? colors.error : undefined}
          style={styles.under}
        >
          {closeLine}
        </Txt>
      ) : null}

      {onCopy ? (
        <Field label="Start from">
          <Segmented
            value={v.startFrom}
            testID="na-start"
            options={[
              { key: 'blank', label: 'Blank' },
              { key: 'copy', label: 'Copy an earlier one' },
            ]}
            onChange={pickStart}
          />
        </Field>
      ) : null}

      <Button
        wide
        title="Next: Questions"
        iconRight="chevron-forward"
        onPress={onNext}
        testID="na-next-1"
      />

      <BottomSheet
        visible={when}
        onClose={() => setWhen(false)}
        title="Opens on"
        testID="na-when-sheet"
      >
        <Field label="Day">
          <SelectField
            title="Day"
            value={v.date}
            onChange={value => setBasic('date', value)}
            testID="na-day"
            options={dateOptions(days, v.date)}
          />
        </Field>
        <Field label="Time">
          <SelectField
            title="Time"
            value={v.time}
            onChange={value => setBasic('time', value)}
            options={TIME_OPTIONS}
            testID="na-time"
          />
        </Field>
        <Button
          wide
          title="Done"
          onPress={() => setWhen(false)}
          testID="na-when-done"
        />
      </BottomSheet>
    </>
  );
}

// ---------- ReviewRow ----------
// One line of the review card: a label on the left, its value on the right.
//   label  e.g. 'Marks'
//   value  the text on the right
//   bad    true draws the value red with an alert icon
// The rows sit in a borderless MUI Table; every row but the first is 8px under the one above.
function ReviewRow({ label, value, bad }) {
  const { colors } = useTheme();
  return (
    <TableRow>
      <TableCell sx={{ ...CELL, width: '1%' }}>
        <Txt variant="small" style={{ whiteSpace: 'nowrap' }}>{label}</Txt>
      </TableCell>
      <TableCell sx={{ ...CELL, pl: '12px' }}>
        <Stack direction="row" style={styles.value}>
          {bad ? (
            <Icon name="alert-circle-outline" size={14} color={colors.error} />
          ) : null}
          <Txt
            variant="small"
            color={bad ? colors.error : colors.ink}
            style={styles.right}
          >
            {value}
          </Txt>
        </Stack>
      </TableCell>
    </TableRow>
  );
}

// a review cell: no border or padding, 8px between rows
const CELL = { border: 0, p: 0, 'tr + tr > &': { pt: '8px' } };

// ---------- SettingsStep ----------
// G4 Step 5: Settings and review. Only the settings the server has (checking, GitHub and
// rubrics are web-only steps); a quiz also gets its skipping and shared-clock choices.
// Then "What will be created" (A4: marks, CLOs assessed, untagged questions), with a button
// straight back to the first problem.
// Props (all from NewAssessmentScreen)
//   s               state.settings: { allowLate, lateDays, latePercent, visible, notify,
//                   skipMode, skipLimit, sharedTime, extra }
//   patch           changes => dispatch({ type: 'changeSettings', changes })
//   basics          state.basics (name, marks, dates and weightage for the review card)
//   questions       state.questions (their count, marks total and CLOs)
//   component       the picked component object, or null ("No component")
//   componentColor  the component's shade, for its chip
//   weight          weightageInfo(...): { share, left, error, text }
//   cloOptions      [{ key, label }]: turns the questions' cloIds into CLO names; [] = the
//                   course has no CLOs (no CLO row)
//   quiz            kindOf(component.name) === 'quiz': shows the Quiz section
//   editing         true for an edit: the button says "Save changes"
//   students        how many students the course has, for the "Students" row
//   problem         firstProblem(basicsErrors, questionErrors): { step, field, label } or
//                   null; while set, Create is disabled
//   onFix           goes to the fix button's step (0 = Basics, 1 = Questions)
//   onCreate        create: POST /AddSubcomponentBundle (or the edit's PUT)
//   busy            state.busy: the Create button's spinner
//   serverError     state.serverError: the red line above Create, or null
export function SettingsStep({
  s,
  patch,
  basics,
  questions,
  component,
  componentColor,
  weight,
  cloOptions,
  quiz,
  editing,
  students,
  problem,
  onFix,
  onCreate,
  busy,
  serverError,
}) {
  const { colors } = useTheme();

  // setSetting('lateDays', '3'): change one setting
  function setSetting(key, value) {
    const changes = {};
    changes[key] = value;
    patch(changes);
  }

  const end = closesAt(basics);
  let late = null; // the late-until day and time, when late work is on
  if (s.allowLate && end) late = lateUntil(end, s.lateDays);
  const total = Number(basics.totalMarks) || 0;
  const sum = questionMarksTotal(questions);
  // the weightage was left blank but the component has nothing left to share
  const nothingLeft = Boolean(
    component && !weight.error && basics.weightage === '' && weight.share === 0,
  );
  // the fix button: the first problem, else the empty weightage share
  let fix = problem;
  if (!fix && nothingLeft) {
    fix = { step: 0, label: 'Fix weightage in Basics' };
  }

  // the "Accept late work" subtitle
  let lateSubtitle = 'Closes on time';
  if (s.allowLate) {
    let penalty = 'no penalty';
    if (Number(s.latePercent)) penalty = `${s.latePercent}% off per day`;
    lateSubtitle = `For ${plural(s.lateDays, 'day')}, ${penalty}`;
  }

  // the review's "Open" line, e.g. "3 to 10 Sep, late until 12 Sep"
  let open = 'Not set';
  if (end) {
    // within one month the start day needs no month name
    let from = dayDate(basics.date);
    if (basics.date.slice(0, 7) === end.date.slice(0, 7)) {
      from = Number(basics.date.slice(8, 10));
    }
    open = `${from} to ${dayDate(end.date)}`;
    if (late) open = `${open}, late until ${dayDate(late.date)}`;
  }

  // the CLOs the questions assess (in the course's order), and how many questions have none
  const assessedLabels = [];
  for (const c of cloOptions) {
    if (questions.some(q => q.cloIds.includes(c.key))) {
      assessedLabels.push(c.label);
    }
  }
  const untagged = questions.filter(q => !q.cloIds.length).length;

  // the review's "Weightage" line
  let weightValue;
  let weightBad = false;
  if (weight.error) {
    weightValue = weight.error;
    weightBad = true;
  } else if (nothingLeft) {
    weightValue = `0%, nothing left in ${component.name}`;
    weightBad = true;
  } else if (weight.share === null || weight.share === undefined) {
    weightValue = 'None';
  } else if (basics.weightage === '') {
    weightValue = `${trim2(weight.share)}%, shares the rest`;
  } else {
    weightValue = `${trim2(weight.share)}%`;
  }

  // the review's "Students" line
  let studentsNote = 'not notified';
  if (!s.visible) {
    studentsNote = 'hidden from them';
  } else if (s.notify) {
    studentsNote = 'notified when it opens';
  }

  return (
    <>
      <Section title="Settings" />
      <List>
        <Item
          title="Accept late work"
          testID="na-late"
          align="start"
          toggle={{
            value: s.allowLate,
            onChange: value => setSetting('allowLate', value),
          }}
          subtitle={lateSubtitle}
          below={
            s.allowLate ? (
              <Stack direction="row" style={{ ...styles.row2, ...styles.gapTop }}>
                <Stack style={styles.flex}>
                  <SelectField
                    title="Late for"
                    value={s.lateDays}
                    options={LATE_DAYS}
                    onChange={value => setSetting('lateDays', value)}
                    testID="na-late-days"
                  />
                </Stack>
                <Stack style={styles.flex}>
                  <SelectField
                    title="Penalty"
                    value={s.latePercent}
                    options={LATE_PCT}
                    onChange={value => setSetting('latePercent', value)}
                    testID="na-late-pct"
                  />
                </Stack>
              </Stack>
            ) : null
          }
        />
        <Item
          title="Visible to students"
          subtitle={s.visible ? 'Students see it' : 'Hidden until you show it'}
          toggle={{
            value: s.visible,
            onChange: value => setSetting('visible', value),
          }}
          testID="na-visible"
        />
        <Item
          title="Notify students when it opens"
          toggle={{
            value: s.notify,
            onChange: value => setSetting('notify', value),
          }}
          testID="na-notify"
        />
      </List>

      {quiz ? (
        <>
          <Section title="Quiz" />
          <List>
            <Item
              title="Skipping questions"
              align="start"
              testID="na-skip-row"
              below={
                <Stack style={styles.gapTop}>
                  <ChoiceChips
                    options={SKIP_MODES}
                    value={s.skipMode}
                    onChange={value => setSetting('skipMode', value)}
                    testID="na-skip"
                  />
                  {s.skipMode === 'limited' ? (
                    <Field label="Skips per student">
                      <TextField
                        value={s.skipLimit}
                        onChangeText={value => setSetting('skipLimit', value)}
                        keyboardType="number-pad"
                        returnKeyType="done"
                        testID="na-skip-limit"
                      />
                    </Field>
                  ) : null}
                </Stack>
              }
            />
            <Item
              title="Shared time for the whole quiz"
              subtitle="One clock: every question's time added up"
              toggle={{
                value: s.sharedTime,
                onChange: value => setSetting('sharedTime', value),
              }}
              testID="na-shared-time"
            />
          </List>
        </>
      ) : null}

      <Section title="What will be created" />
      <Card gap={8} testID="na-review">
        <Stack direction="row" style={styles.split}>
          {component ? (
            <Chip label={component.name} color={componentColor} dot />
          ) : (
            <Chip tone="bad" label="No component" />
          )}
          <Txt
            variant="small"
            color={colors.ink}
            bold
            style={styles.shrink}
            numberOfLines={1}
          >
            {basics.name.trim() || 'No name yet'}
          </Txt>
        </Stack>
        <Table>
          <TableBody>
        <ReviewRow
          label="Marks"
          value={`${ofTotal(trim2(sum), trim2(total))}, in ${plural(
            questions.length,
            'question',
          )}`}
          bad={sum !== total}
        />
        <ReviewRow label="Weightage" value={weightValue} bad={weightBad} />
        <ReviewRow label="Open" value={open} bad={!end} />
        {cloOptions.length ? (
          <ReviewRow
            label="CLOs assessed"
            value={assessedLabels.join(', ') || 'None'}
            bad={!assessedLabels.length}
          />
        ) : null}
        {cloOptions.length && untagged ? (
          <TableRow>
            <TableCell colSpan={2} sx={CELL}>
              <Stack style={styles.end}>
                <Chip
                  tone="warn"
                  label={`${untagged} untagged`}
                  testID="na-untagged"
                />
              </Stack>
            </TableCell>
          </TableRow>
        ) : null}
        <ReviewRow
          label="Students"
          value={`${students}, ${studentsNote}`}
          bad={false}
        />
          </TableBody>
        </Table>
      </Card>

      {fix ? (
        <Button
          wide
          variant="outline"
          icon="pencil-outline"
          title={fix.label}
          onPress={() => onFix(fix.step)}
          testID="na-fix"
        />
      ) : null}
      {serverError ? (
        <Txt variant="live" color={colors.error} testID="na-server-error">
          {serverError}
        </Txt>
      ) : null}
      <Button
        wide
        icon="checkmark"
        title={editing ? 'Save changes' : 'Create assessment'}
        onPress={onCreate}
        loading={busy}
        disabled={Boolean(problem)}
        testID="na-create"
      />
    </>
  );
}

const styles = {
  picks: { flexWrap: 'wrap', gap: 6 },
  pick: {
    width: '31.5%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderStyle: 'solid',
    borderRadius: 10,
    padding: 10,
  },
  picked: { borderWidth: 2, padding: 7 },
  count: { fontSize: 10.5, fontVariantNumeric: 'tabular-nums' },
  row2: { gap: 8 },
  gapTop: { marginTop: 8 },
  flex: { flex: 1 },
  under: { marginTop: -8 }, // a .live line 6 under its row (the screen gap is 14)
  split: {
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  value: { justifyContent: 'flex-end', alignItems: 'center', gap: 4 },
  right: { textAlign: 'right', flexShrink: 1 },
  shrink: { flexShrink: 1 },
  end: { alignSelf: 'flex-end' },
};

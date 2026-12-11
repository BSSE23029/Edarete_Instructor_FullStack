import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { StateView } from '../components/Screen';
import { Item, List, Section } from '../components/List';
import {
  BottomSheet,
  Button,
  ButtonRow,
  Field,
  Segmented,
  SelectField,
  TextField,
} from '../components/Controls';
import { ChoiceChips, IconTile, Txt } from '../components/Tags';
import { WeekStrip } from '../components/Grids';
import { useForm } from '../hooks';
import { callApi, selectCan } from '../store';
import { PATHS } from '../api/client';
import { courseColors, useTheme } from '../theme';
import { DAYS, TIME_OPTIONS, dayDate, dayLabel, dayOptions, longDay } from '../logic/shared/dates';
import { dateKey } from '../logic/shared/portalTime';
import { kindIcon } from '../logic/shared/labels';
import { plural } from '../logic/shared/numbers';
import { DURATIONS, WEEKDAYS, addDays, minutesLabel, mondayOf, scheduleEntries, weekOf, weekdayOf } from '../logic/schedule/calendar';
import { patternFromTimetable, sessionsOf, validateLectures } from '../logic/schedule/lectures';
import { useLocation, useNavigate } from 'react-router-dom';
import { paths, tabOf } from '../routes';
import { showAlert } from '../ui/alert';
import Tappable from './Tappable';

// The staff timetable that Home shows under its rings, as on the web (Teaching/Schedule).
// It draws every item of GET /teaching/home (lecture, lab, quiz, assignment, exam) at its
// own start and end time. The "Add lectures" button opens a sheet that makes a run of
// dated lectures (POST /teaching/lectures).

// The heading's switch: Day = the picked day's list; Week = the whole week, day by day.
const VIEWS = [
  { key: 'day', label: 'Day' },
  { key: 'week', label: 'Week' },
];

// Each course's colour, e.g. { 12: '#3366FF', 15: '#E05A2B' } (course id -> colour).
function courseAccents(courses, dark) {
  const accents = {};
  for (const course of courses) {
    accents[course.courseId] = courseColors(
      course.courseId,
      dark,
      course.color,
    ).accent;
  }
  return accents;
}

// ---------- Timetable ----------
// Props (HomeScreen passes all three):
//   home        the staff home data; home.now, home.courses and home.items are read
//   navigation  Home's navigation; a row opens the 'Item' screen
//   onAdded     called after "Add lectures" saved (Home reloads its data)
// The picked day starts on today; ‹ / › move it a week, so the week shown is always the
// week of the picked day.
export default function Timetable({ home, onAdded }) {
  const navigate = useNavigate();
  const inTab = tabOf(useLocation().pathname);
  const { dark } = useTheme();
  const canAdd = useSelector(state => selectCan(state, 'add_subcomponents'));
  const today = dateKey(home.now);
  const [picked, setPicked] = useState(today); // "YYYY-MM-DD"
  const [view, setView] = useState('day'); // 'day' or 'week'
  const [adding, setAdding] = useState(false); // the "Add lectures" sheet is open
  const entries = scheduleEntries(home.items);
  const accents = courseAccents(home.courses, dark);

  const week = weekOf(picked); // the 7 date keys, Monday to Sunday
  const days = week.map(key => ({
    key: key,
    name: DAYS[weekdayOf(key) % 7],
    num: Number(key.slice(8)), // the day of the month, from "YYYY-MM-DD"
  }));

  // entriesOn(key): the entries on that day, in time order
  function entriesOn(key) {
    return entries.filter(e => e.date === key);
  }

  let title = `${dayDate(week[0])} – ${dayDate(week[6])}`;
  if (week[0] === mondayOf(today)) {
    title = 'This week';
  }

  // One entry as a row. isShort = the Week view's one-line row (its time on the right);
  // otherwise the time goes under the title and the row has a chevron.
  function renderEntry(entry, isShort) {
    const a = entry.a; // the activity: courseId, subComponentId, name, kind, courseCode
    return (
      <Item
        key={`${a.courseId}-${a.subComponentId}`}
        left={
          <IconTile
            name={kindIcon(a.kind)}
            color={accents[a.courseId]}
            course
          />
        }
        title={`${a.name}, ${a.courseCode}`}
        subtitle={isShort ? null : entry.label}
        end={isShort ? entry.label : null}
        onPress={() =>
          navigate(paths.item(inTab, a.courseId, a.subComponentId), { state: { title: a.name } })
        }
        testID={`tt-${a.subComponentId}`}
      />
    );
  }

  // Tapping a day heading in the Week view opens that day in the Day view.
  function openDay(key) {
    setPicked(key);
    setView('day');
  }

  // What is listed under the week strip, for the current view.
  let agenda;
  if (view === 'day') {
    const dayEntries = entriesOn(picked);
    if (dayEntries.length > 0) {
      agenda = (
        <List testID="tt-day">
          {dayEntries.map(entry => renderEntry(entry, false))}
        </List>
      );
    } else {
      agenda = (
        <StateView
          empty
          card
          emptyIcon="calendar-outline"
          emptyText="Nothing on this day."
        />
      );
    }
  } else {
    const busyDays = week.filter(key => entriesOn(key).length > 0);
    if (busyDays.length > 0) {
      agenda = busyDays.map(key => (
        <React.Fragment key={key}>
          <Tappable
            onPress={() => openDay(key)}
            testID={`tt-day-${key}`}
            sx={{ '&:active': { opacity: 0.6 } }}
          >
            <Section
              title={longDay(key)}
              note={plural(entriesOn(key).length, 'item')}
              noteRight
            />
          </Tappable>
          <List>{entriesOn(key).map(entry => renderEntry(entry, true))}</List>
        </React.Fragment>
      ));
    } else {
      agenda = (
        <StateView
          empty
          card
          emptyIcon="calendar-outline"
          emptyText="Nothing this week."
        />
      );
    }
  }

  return (
    <>
      <Section
        title={title}
        right={
          <Segmented
            compact
            options={VIEWS}
            value={view}
            onChange={setView}
            testID="tt-view"
          />
        }
      />
      <WeekStrip
        days={days}
        value={picked}
        onChange={setPicked}
        // step is -1 (‹) or +1 (›): move the picked day a whole week
        onMove={step => setPicked(prev => addDays(prev, step * 7))}
      />
      {agenda}
      {canAdd ? (
        <Button
          variant="outline"
          icon="add"
          title="Add lectures"
          onPress={() => setAdding(true)}
          style={styles.add}
          testID="add-lectures"
        />
      ) : null}
      {adding ? (
        <AddLectures
          courses={home.courses}
          accents={accents}
          today={today}
          onClose={() => setAdding(false)}
          onAdded={onAdded}
        />
      ) : null}
    </>
  );
}

// ---------- AddLectures (private: only Timetable uses it) ----------
// The "Add lectures" sheet (as on the web's AddLecturesDialog): a course, the days of the
// week, the start time and length, how many weeks, the first date, and whether students
// see them. The course's weekly slots pre-fill the days, start and length. The line under
// the form says what Create will make, and Create sends
//   POST /teaching/lectures { course_id, sessions: [{ start, end }], visible }
//   -> { created: [...], skipped: [...] }
// It is only mounted while open, so every opening starts from the defaults.
//   courses  home.courses (the course chips); the first one is picked
//   accents  course id -> colour (the chips' dots)
//   today    "YYYY-MM-DD"; the first date defaults to the Monday after it
//   onClose  closes the sheet (Cancel, tapping outside, after a save)
//   onAdded  called after a save

// The "Length" choices in minutes. A pre-filled length that is not in DURATIONS
// (e.g. 100 from the course's slots) is added, so it can still be shown and picked.
function lengthChoices(currentMinutes) {
  const choices = DURATIONS.slice(); // a copy, so DURATIONS itself is never changed
  if (!choices.includes(currentMinutes)) {
    choices.push(currentMinutes);
  }
  choices.sort((x, y) => x - y);
  return choices;
}

// "4 lectures from Mon 20 Oct to Thu 30 Oct", or a hint when the form makes none.
function sessionsSummary(sessions) {
  if (sessions.length === 0) {
    return 'No lectures yet: check the form.';
  }
  const first = dayLabel(sessions[0].start.slice(0, 10));
  const last = dayLabel(sessions[sessions.length - 1].start.slice(0, 10));
  return `${plural(sessions.length, 'lecture')} from ${first} to ${last}`;
}

function AddLectures({ courses, accents, today, onClose, onAdded }) {
  const [busy, setBusy] = useState(false);
  let firstCourseId;
  if (courses.length > 0) {
    firstCourseId = courses[0].courseId;
  }
  const { values, errors, setField, setValues, submit } = useForm(
    {
      courseId: firstCourseId,
      days: [1], // Monday
      startTime: '09:00',
      minutes: 90,
      weeks: '16',
      firstDate: addDays(mondayOf(today), 7),
      visible: true,
    },
    validateLectures,
  );
  const sessions = sessionsOf(values); // the lectures Create would make
  const lengths = lengthChoices(values.minutes);

  // When a course is picked, load its weekly slots (GET /teaching/timetable) and use them
  // to pre-fill the days, the start and the length. A failure or no slots keeps the form.
  useEffect(() => {
    let isCancelled = false;
    callApi({
      path: PATHS.timetable,
      query: { course_id: values.courseId },
    }).then(
      result => {
        let slots;
        if (result.data) {
          slots = result.data.slots;
        }
        const pattern = patternFromTimetable(slots); // { days, startTime, minutes } or null
        if (!isCancelled && pattern) {
          setValues(prev => {
            // a copy of the form with the pattern's fields written over it
            return Object.assign({}, prev, pattern);
          });
        }
      },
      () => {},
    );
    // cleanup: if the sheet closes (or the course changes) before the answer arrives,
    // the old answer must not change the form
    return () => {
      isCancelled = true;
    };
  }, [values.courseId, setValues]);

  function create() {
    submit(async formValues => {
      setBusy(true);
      try {
        const { data } = await callApi({
          path: PATHS.lectures,
          method: 'POST',
          body: {
            course_id: Number(formValues.courseId),
            sessions: sessionsOf(formValues),
            visible: formValues.visible,
          },
        });
        let createdCount;
        let skippedCount;
        if (data && data.created) {
          createdCount = data.created.length;
        }
        if (data && data.skipped) {
          skippedCount = data.skipped.length;
        }
        let message;
        if (skippedCount) {
          message = `${plural(skippedCount, 'lecture')} already there.`;
        }
        showAlert(`Created ${plural(createdCount, 'lecture')}`, message);
        onAdded();
        onClose();
      } catch (e) {
        setBusy(false);
        showAlert('Not added', e.message);
      }
    });
  }

  const courseOptions = courses.map(c => ({
    key: c.courseId,
    label: c.courseCode,
    color: accents[c.courseId],
    dot: true,
  }));
  const lengthOptions = lengths.map(m => ({ key: m, label: minutesLabel(m) }));

  return (
    <BottomSheet
      visible
      onClose={onClose}
      title="Add lectures"
      testID="add-lectures-sheet"
    >
      <Field label="Course" error={errors.courseId}>
        <ChoiceChips
          options={courseOptions}
          value={values.courseId}
          onChange={value => setField('courseId', value)}
          testID="al-course"
        />
      </Field>
      <Field label="Days" error={errors.days}>
        <ChoiceChips
          multi
          check
          options={WEEKDAYS}
          values={values.days}
          onChange={value => setField('days', value)}
          testID="al-day"
        />
      </Field>
      <Field label="Starts" error={errors.startTime}>
        <SelectField
          title="Starts"
          options={TIME_OPTIONS}
          value={values.startTime}
          onChange={value => setField('startTime', value)}
          invalid={Boolean(errors.startTime)}
          testID="al-start"
        />
      </Field>
      <Field label="Length" error={errors.minutes}>
        <SelectField
          title="Length"
          options={lengthOptions}
          value={values.minutes}
          onChange={value => setField('minutes', value)}
          testID="al-length"
        />
      </Field>
      <Field label="Weeks" error={errors.weeks}>
        <TextField
          value={values.weeks}
          onChangeText={value => setField('weeks', value)}
          keyboardType="number-pad"
          invalid={Boolean(errors.weeks)}
          testID="al-weeks"
        />
      </Field>
      <Field label="First lecture" error={errors.firstDate}>
        <SelectField
          title="First lecture"
          options={dayOptions(today)}
          value={values.firstDate}
          onChange={value => setField('firstDate', value)}
          testID="al-first"
        />
      </Field>
      <Item
        inset
        title="Visible to students"
        toggle={{
          value: values.visible,
          onChange: value => setField('visible', value),
        }}
        testID="al-visible"
      />
      <Txt variant="small" testID="al-summary">
        {sessionsSummary(sessions)}
      </Txt>
      <ButtonRow>
        <Button
          variant="outline"
          title="Cancel"
          onPress={onClose}
          pair
          testID="al-cancel"
        />
        <Button
          title="Create"
          onPress={create}
          loading={busy}
          pair
          testID="al-create"
        />
      </ButtonRow>
    </BottomSheet>
  );
}

const styles = {
  add: { alignSelf: 'center' },
};

import React, { useEffect, useReducer, useState } from 'react';
import Stack from '@mui/material/Stack';
import Text from '../components/Text';
import Screen, { StateView, TopBar } from '../components/Screen';
import { List, Item } from '../components/List';
import { BottomSheet } from '../components/Controls';
import { IconTile } from '../components/Tags';
import { useApi, useConfirmLeave } from '../hooks';
import { useCourse } from '../hooks/data/useCourses';
import { PATHS } from '../api/client';
import { callApi } from '../store';
import { byPortalTime, portalToday } from '../logic/shared/portalTime';
import { kindIcon } from '../logic/shared/labels';
import { shortDate } from '../logic/shared/dates';
import { STEPS, STEP_TITLES, emptyBasics, emptySettings } from '../logic/assessment/defaults';
import { buildBody } from '../logic/assessment/body';
import { draftFromBundle } from '../logic/assessment/draft';
import { firstProblem, validateBasics, weightageInfo } from '../logic/assessment/validate';
import { emptyQuestion, validateQuestions } from '../logic/assessment/questions';
import { kindOf } from '../logic/forms/kinds';
import { cloOptionsOf } from '../logic/marking/clo';
import { useTheme } from '../theme';
import { BasicsStep, SettingsStep } from './NewAssessmentSteps';
import { QuestionsStep } from './NewAssessmentQuestions';
import { useParams, useSearchParams } from 'react-router-dom';
import { useFinishForm, useGoBack } from '../hooks/ui/navigation';
import { paths } from '../routes';
import { showAlert } from '../ui/alert';

// ---------- the wizard's steps ----------
// The phone visits three steps, numbered 0, 1, 2. (firstProblem in logic/assessment/validate.js also
// uses 0 for Basics and 1 for Questions.)
const STEP_BASICS = 0;
const STEP_QUESTIONS = 1;
const STEP_SETTINGS = 2;
// STEP_KEYS: each step's key in STEPS (logic/assessment/defaults.js), by step number
const STEP_KEYS = ['basics', 'questions', 'settings'];

// The step bar draws all five STEPS (Checking and GitHub are set up on the web and drawn
// dashed), so a step's place in the bar is not its step number: Settings is the 5th bar.
function barIndexOf(step) {
  const key = STEP_KEYS[step];
  for (let i = 0; i < STEPS.length; i++) {
    if (STEPS[i].key === key) return i;
  }
  return 0;
}

// ---------- the reducer ----------
// useReducer keeps the whole wizard in ONE state object (the step, the three parts of the
// draft, which steps were tried, sending) instead of a dozen useStates. The state only
// changes through the actions handled in `wizard` below.

// startState(params): the first state, built from the URL (or {})
//   courseId     pre-picks the course in Basics
//   componentId  pre-picks the component in Basics
//   editId       the assessment to edit: 'loadForEdit' fills the draft once it has loaded
// The draft defaults (time '09:00', duration '7d', late work off, ...) come from emptyBasics
// and emptySettings in logic/assessment/defaults.js.
function startState(params) {
  let editId = null;
  if (params.editId !== undefined && params.editId !== null) {
    editId = params.editId;
  }
  return {
    step: STEP_BASICS,
    editId: editId,
    basics: emptyBasics({
      courseId: params.courseId,
      componentId: params.componentId,
      date: portalToday(),
    }),
    questions: [],
    settings: emptySettings(),
    tried: {}, // { basics: true } = Next was pressed on Basics, so show its errors
    busy: false, // true while Create (or Save) is sending
    serverError: null, // the last request's error message
    created: null, // set once saved: the effect then opens the item
  };
}

// wizard(state, action): returns the NEW state for one action.
function wizard(state, action) {
  // Copy the state first. React only re-renders when it gets a NEW object, so the old
  // state must never be changed in place.
  const next = Object.assign({}, state);
  switch (action.type) {
    // { changes }: merge some Basics fields, e.g. { name: 'Quiz 4' }
    case 'changeBasics':
      next.basics = Object.assign({}, state.basics, action.changes);
      return next;

    // { changes }: merge some Settings fields, e.g. { allowLate: true }
    case 'changeSettings':
      next.settings = Object.assign({}, state.settings, action.changes);
      return next;

    // { questions }: replace the whole question list (goQuestions adds the first blank one)
    case 'setQuestions':
      next.questions = action.questions;
      return next;

    // { update }: a function (oldList => newList). It is given the NEWEST list, so two quick
    // taps in QuestionsStep never work on an old copy of the list.
    case 'updateQuestions':
      next.questions = action.update(state.questions);
      return next;

    // { step }: show STEP_BASICS, STEP_QUESTIONS or STEP_SETTINGS
    case 'goToStep':
      next.step = action.step;
      return next;

    // { stepKey }: 'basics' or 'questions': show that step's errors from now on
    case 'markTried':
      next.tried = Object.assign({}, state.tried);
      next.tried[action.stepKey] = true;
      return next;

    // { draft }: { basics, questions, settings } copied from an earlier assessment
    case 'copyDraft':
      next.basics = action.draft.basics;
      next.questions = action.draft.questions;
      next.settings = action.draft.settings;
      return next;

    // { record }: the edited item, loaded from GET /SubcomponentBundleEdit; the whole draft
    // becomes that item
    case 'loadForEdit': {
      const draft = draftFromBundle(action.record, state.basics, true);
      next.basics = draft.basics;
      next.questions = draft.questions;
      next.settings = draft.settings;
      return next;
    }

    // (no payload): Create or Save starts
    case 'sendStarted':
      next.busy = true;
      next.serverError = null;
      return next;

    // { message }: the request failed
    case 'sendFailed':
      next.busy = false;
      next.serverError = action.message;
      return next;

    // { created }: { courseId, subComponentId, title }; the effect opens that item
    case 'sendDone':
      next.busy = false;
      next.created = action.created;
      return next;

    // any other action leaves the state as it is
    default:
      return state;
  }
}

// GET /SubcomponentBundleEdit sends one record or a list of one: return the record
function firstRecord(data) {
  if (Array.isArray(data)) return data[0];
  return data;
}

// ---------- the screen ----------
// G2-G4 New assessment: Basics, Questions, (Checking, GitHub: on the web), Settings.
// Create = POST /AddSubcomponentBundle, then the new item opens. Edit = the item read with
// GET /SubcomponentBundleEdit?id=, saved with PUT /SubcomponentBundleEdit?id= (the same body,
// with each kept question's id), then the item opens again.
// route 'NewAssessment' (a modal above the tabs)
// the URL (read once, by startState)
//   courseId     the course to add to
//   componentId  the component to add to (only the smoke test sends it)
//   editId       the subComponentId to edit (sent by ItemScreen's Edit)
export default function NewAssessmentScreen() {
  const { courseId } = useParams();
  const [search] = useSearchParams();
  const goBack = useGoBack();
  const finish = useFinishForm();
  const startParams = {
    courseId: Number(courseId),
    componentId: search.has('componentId') ? Number(search.get('componentId')) : undefined,
    editId: search.has('editId') ? Number(search.get('editId')) : undefined,
  };
  const [state, dispatch] = useReducer(wizard, startParams, startState);
  const [copying, setCopying] = useState(false);
  const step = state.step;
  const b = state.basics;
  const list = state.questions;
  const settings = state.settings;

  const head = useCourse(b.courseId, true);
  const clos = useApi(b.courseId ? PATHS.clos : null, {
    course_id: b.courseId,
  });
  // the Bloom verb dictionary for the questions' hints, once per course
  const suggest = useApi(b.courseId ? PATHS.suggest : null, {
    course_id: b.courseId,
  });
  const saved = useApi(state.editId ? PATHS.bundle : null, {
    id: state.editId,
  });

  // an edit: once the item has loaded, fill the draft with it
  useEffect(() => {
    const record = firstRecord(saved.data);
    if (record) dispatch({ type: 'loadForEdit', record: record });
  }, [saved.data]);

  const course = head.course;
  let courseComponents = [];
  let courseAssessments = [];
  if (course) {
    courseComponents = course.components || [];
    courseAssessments = course.assessments || [];
  }
  let component = null;
  for (const c of courseComponents) {
    if (String(c.componentId) === b.componentId) {
      component = c;
      break;
    }
  }
  // the component's other items (an edited item is not one of its own others)
  const others = courseAssessments.filter(
    a =>
      String(a.componentId) === b.componentId &&
      String(a.subComponentId) !== String(state.editId),
  );

  // CLO choices: the course's CLOs, narrowed to the component's own when it lists any
  const allClos = cloOptionsOf(clos.data);
  const ownCloIds = [];
  if (component && component.cloIds) {
    for (const id of component.cloIds) ownCloIds.push(String(id));
  }
  let cloOptions = allClos;
  if (ownCloIds.length) {
    cloOptions = allClos.filter(c => ownCloIds.includes(c.key));
  }
  // cloLevels: { cloId: 'C2' }, each CLO's Bloom level (for the hints)
  const cloLevels = {};
  if (clos.data && clos.data.clos) {
    for (const c of clos.data.clos) cloLevels[String(c.cloId)] = c.level;
  }
  let bloomLevels; // undefined = no hints
  if (suggest.data && suggest.data.dictionary) {
    bloomLevels = suggest.data.dictionary.levels;
  }

  const basicsErrors = validateBasics(b, { component, others });
  // the question checks; an ungraded component's questions need no marks
  const graded = !component || component.graded !== false;
  const rules = { totalMarks: b.totalMarks, graded: graded };
  // Create also needs a CLO on every question when the course has CLOs
  const createRules = {
    totalMarks: b.totalMarks,
    graded: graded,
    needClo: cloOptions.length > 0,
  };
  const questionErrors = validateQuestions(list, createRules);
  const weight = weightageInfo(component, others, b.weightage);

  // a half-filled form asks before it is thrown away
  const dirty = Boolean(
    b.name.trim() || b.totalMarks || list.some(q => q.text.trim()),
  );
  useConfirmLeave(
    dirty && !state.created,
    'What you entered for this assessment will be lost.',
  );
  // once saved, open the item in the tab the user came from
  useEffect(() => {
    const made = state.created;
    if (made) {
      finish(tab => paths.item(tab, made.courseId, made.subComponentId), { title: made.title });
    }
  }, [state.created, finish]);

  // "Next: Questions": errors show from now on; moves on only when Basics is valid
  const goQuestions = () => {
    dispatch({ type: 'markTried', stepKey: 'basics' });
    if (Object.keys(basicsErrors).length) return;
    if (!list.length) {
      dispatch({ type: 'setQuestions', questions: [emptyQuestion()] });
    }
    dispatch({ type: 'goToStep', step: STEP_QUESTIONS });
  };
  // "Next: Settings". Questions with no CLO may pass: the review counts them and Create waits.
  const goSettings = () => {
    dispatch({ type: 'markTried', stepKey: 'questions' });
    if (!Object.keys(validateQuestions(list, rules)).length) {
      dispatch({ type: 'goToStep', step: STEP_SETTINGS });
    }
  };
  // the top bar's close (on Basics) or back arrow (later steps)
  const back = () => {
    if (step === STEP_BASICS) {
      goBack();
    } else if (step === STEP_SETTINGS) {
      dispatch({ type: 'goToStep', step: STEP_QUESTIONS });
    } else {
      dispatch({ type: 'goToStep', step: STEP_BASICS });
    }
  };

  // copyFrom(record): CopySheet's onPick; record is the GET /SubcomponentBundleEdit record
  const copyFrom = record => {
    dispatch({ type: 'copyDraft', draft: draftFromBundle(record, b) });
    setCopying(false);
  };

  // "Create assessment" (POST) or "Save changes" (PUT)
  const create = async () => {
    document.activeElement?.blur(); // close the keyboard before sending
    dispatch({ type: 'sendStarted' });
    const editId = state.editId;
    let request;
    if (editId) {
      request = {
        path: PATHS.bundle,
        method: 'PUT',
        query: { id: editId },
        body: buildBody(b, list, settings, true),
      };
    } else {
      request = {
        path: PATHS.addBundle,
        method: 'POST',
        body: buildBody(b, list, settings),
      };
    }
    try {
      const response = await callApi(request);
      let subComponentId = editId;
      if (editId === null) subComponentId = response.data.subComponentId;
      dispatch({
        type: 'sendDone',
        created: {
          courseId: Number(b.courseId),
          subComponentId: subComponentId,
          title: b.name.trim(),
        },
      });
    } catch (e) {
      dispatch({ type: 'sendFailed', message: e.message });
    }
  };

  // the title: the assessment's name once past Basics, else "New" or "Edit assessment"
  let title = b.name.trim();
  if (step === STEP_BASICS || !title) {
    if (state.editId) {
      title = 'Edit assessment';
    } else {
      title = 'New assessment';
    }
  }

  // an edit waits for the course AND the saved item
  let load = head;
  if (state.editId) {
    load = {
      data: head.data && saved.data,
      loading: head.loading || saved.loading,
      error: head.error || saved.error,
      reload: head.reload,
    };
  }

  let componentColor;
  let students = 0;
  if (component) componentColor = head.shades.get(component.componentId);
  if (course && course.students) students = course.students;
  const isQuiz = component !== null && kindOf(component.name) === 'quiz';

  const barIndex = barIndexOf(step);
  const stepTitle = STEP_TITLES[STEP_KEYS[step]];
  const header = (
    <TopBar
      title={title}
      subtitle={`Step ${barIndex + 1} of ${STEPS.length}: ${stepTitle}`}
      onClose={step === STEP_BASICS ? back : undefined}
      onBack={step === STEP_BASICS ? undefined : back}
    />
  );

  // the current step's form
  let stepForm;
  if (step === STEP_BASICS) {
    stepForm = (
      <BasicsStep
        v={b}
        patch={changes => dispatch({ type: 'changeBasics', changes: changes })}
        errors={state.tried.basics ? basicsErrors : {}}
        courses={head.courses}
        course={course}
        shades={head.shades}
        weight={weight}
        onCopy={state.editId ? null : () => setCopying(true)}
        onNext={goQuestions}
      />
    );
  } else if (step === STEP_QUESTIONS) {
    stepForm = (
      <QuestionsStep
        list={list}
        updateList={update =>
          dispatch({ type: 'updateQuestions', update: update })
        }
        errors={state.tried.questions ? questionErrors : {}}
        totalMarks={b.totalMarks}
        cloOptions={cloOptions}
        cloLevels={cloLevels}
        levels={bloomLevels}
        onNext={goSettings}
      />
    );
  } else {
    stepForm = (
      <SettingsStep
        s={settings}
        patch={changes =>
          dispatch({ type: 'changeSettings', changes: changes })
        }
        basics={b}
        questions={list}
        component={component}
        componentColor={componentColor}
        weight={weight}
        cloOptions={cloOptions}
        quiz={isQuiz}
        editing={Boolean(state.editId)}
        students={students}
        busy={state.busy}
        serverError={state.serverError}
        problem={firstProblem(basicsErrors, questionErrors)}
        onFix={fixStep => dispatch({ type: 'goToStep', step: fixStep })}
        onCreate={create}
      />
    );
  }

  return (
    <Screen
      header={header}
      edges={['top', 'bottom']}
      load={load}
      testID="new-assessment"
    >
      <Stepper barIndex={barIndex} />
      {stepForm}
      <CopySheet
        visible={copying}
        onClose={() => setCopying(false)}
        course={course}
        shades={head.shades}
        onPick={copyFrom}
      />
    </Screen>
  );
}

// ---------- Stepper (private to this screen) ----------
// The 5-step bar: done and current steps in the accent, skipped ones (set up on the web)
// dashed, then the labels: faint, the current one accent and bold.
// DASH_KEYS: a skipped step's bar is drawn as 12 small dashes; these are their React keys
const DASH_KEYS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
//   barIndex  the current step's place in STEPS (barIndexOf): bars up to it are accent
function Stepper({ barIndex }) {
  const { colors } = useTheme();
  return (
    <Stack style={styles.stepper} data-testid="stepper">
      <Stack direction="row" style={styles.bars}>
        {STEPS.map((s, i) => {
          let barColour = null;
          if (!s.skip) {
            barColour = {
              backgroundColor: i <= barIndex ? colors.primary : colors.line,
            };
          }
          return (
            <Stack key={s.key} direction="row" style={{ ...styles.bar, ...barColour }}>
              {s.skip
                ? DASH_KEYS.map(d => (
                    <Stack
                      key={d}
                      style={{ ...styles.dash, backgroundColor: colors.line }}
                    />
                  ))
                : null}
            </Stack>
          );
        })}
      </Stack>
      <Stack direction="row" style={styles.bars}>
        {STEPS.map((s, i) => (
          <Text
            key={s.key}
            numberOfLines={1}
            style={[
              styles.stepLabel,
              { color: i === barIndex ? colors.primary : colors.faint },
              i === barIndex && styles.on,
            ]}
          >
            {s.label}
          </Text>
        ))}
      </Stack>
    </Stack>
  );
}

// ---------- CopySheet (private to this screen) ----------
// componentName(course, id): the name of the course's component with this id, or ''
function componentName(course, id) {
  if (!course || !course.components) return '';
  for (const c of course.components) {
    if (c.componentId === id) return c.name || '';
  }
  return '';
}

// copySubtitle(course, a): "Quiz, 10 marks, 3 Sep" for one assessment (missing parts left out)
function copySubtitle(course, a) {
  const parts = [];
  const name = componentName(course, a.componentId);
  if (name) parts.push(name);
  if (a.totalMarks !== null && a.totalMarks !== undefined) {
    parts.push(`${a.totalMarks} marks`);
  }
  if (a.startTime) parts.push(shortDate(a.startTime));
  return parts.join(', ');
}

// "Start from: Copy an earlier one": this course's graded assessments, newest first. Picking
// one loads it whole (GET /SubcomponentBundleEdit?id=) and hands the record to onPick.
//   visible  open or closed (the wizard's `copying`)
//   onClose  closes the sheet
//   course   head.course: its assessments are listed, its components name them
//   shades   head.shades: Map componentId -> colour for the icon tiles
//   onPick   copyFrom: gets the loaded record, then closes the sheet
function CopySheet({ visible, onClose, course, shades, onPick }) {
  const [loadingId, setLoadingId] = useState(null);
  let assessments = [];
  if (course && course.assessments) assessments = course.assessments;
  const items = assessments
    .filter(a => a.graded !== false)
    .sort((x, y) => byPortalTime(y.startTime, x.startTime));

  const pick = async item => {
    setLoadingId(item.subComponentId);
    try {
      const response = await callApi({
        path: PATHS.bundle,
        query: { id: item.subComponentId },
      });
      const record = firstRecord(response.data);
      if (!record) throw new Error('That assessment could not be read.');
      onPick(record);
    } catch (e) {
      showAlert('Could not copy', e.message);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Copy an earlier one"
      testID="copy-sheet"
    >
      {loadingId ? <StateView loading /> : null}
      {items.length ? (
        <List>
          {items.map(a => (
            <Item
              key={a.subComponentId}
              testID={`copy-${a.subComponentId}`}
              onPress={() => pick(a)}
              chevron
              left={
                <IconTile
                  name={kindIcon(a.kind)}
                  color={shades ? shades.get(a.componentId) : undefined}
                />
              }
              title={a.name}
              subtitle={copySubtitle(course, a)}
            />
          ))}
        </List>
      ) : (
        <StateView
          empty
          emptyText="This course has no assessments to copy yet."
        />
      )}
    </BottomSheet>
  );
}

const styles = {
  stepper: { gap: 6 },
  bars: { gap: 4 },
  bar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    gap: 3,
    overflow: 'hidden',
  },
  dash: { width: 4, height: 4 },
  stepLabel: { flex: 1, fontSize: 10 },
  on: { fontWeight: '600' },
};

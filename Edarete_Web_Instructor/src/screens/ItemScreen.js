import React, { useCallback, useState } from 'react';
import Stack from '@mui/material/Stack';
import { showAlert } from '../ui/alert';
import { useSelector } from 'react-redux';
import Screen, { Band, BandIcon } from '../components/Screen';
import { Card, List, Item } from '../components/List';
import { Chip, ChipRow, ChoiceChips, IconTile, Txt } from '../components/Tags';
import {
  BottomSheet,
  Button,
  ButtonRow,
  Segmented,
} from '../components/Controls';
import { Glance, GlanceRing } from '../components/Stats';
import { ColumnChart } from '../components/Charts';
import { useApi, useReloadOnFocus } from '../hooks';
import { useCourse } from '../hooks/data/useCourses';
import { PATHS } from '../api/client';
import { callApi, isAssistant, selectCan } from '../store';
import { ofTotal, plural, roundHalfUp, trim2 } from '../logic/shared/numbers';
import { shortDate } from '../logic/shared/dates';
import { courseItemWeightages } from '../logic/stats/weightage';
import { markHistogram, mean, share } from '../logic/stats/summary';
import { cloLabeller, cloOptionsOf, cloTotals, questionRows, retagChanges } from '../logic/marking/clo';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useGoBack, useOpenForm, usePopTo } from '../hooks/ui/navigation';
import { paths, tabOf } from '../routes';
import { StatTable } from './StatTable';

// ---------- small helpers ----------

// questionTitle: "Q1" or "Q1. Widget tree" when the question has a text
function questionTitle(num, title) {
  if (title) {
    return `Q${num}. ${title}`;
  }
  return `Q${num}`;
}

// cloNames: a question's CLO ids -> their names ('CLO 1').
// An id the course does not list is dropped.
//   labelOf  cloLabeller(clos): a CLO id -> 'CLO 1' (or undefined)
function cloNames(cloIds, labelOf) {
  const names = [];
  for (const id of cloIds) {
    const name = labelOf(id);
    if (name) {
      names.push(name);
    }
  }
  return names;
}

// smallest and largest of a list of marks (the list is never empty when these are called)
function lowestOf(values) {
  let lowest = Number(values[0]);
  for (const v of values) {
    if (Number(v) < lowest) {
      lowest = Number(v);
    }
  }
  return lowest;
}
function highestOf(values) {
  let highest = Number(values[0]);
  for (const v of values) {
    if (Number(v) > highest) {
      highest = Number(v);
    }
  }
  return highest;
}

// One assessment (B1): GET /teaching/item -> hand-ins, marks so far, its questions and their
// CLOs (C2, B2; retagged in a sheet, A6), then mark and release.
// URL params (title comes in location.state)
//   courseId         the item's course
//   subComponentId   the assessment (item) to show
//   title            the band title until the item loads (the item's name)
export default function ItemScreen() {
  const ids = useParams();
  const courseId = Number(ids.courseId);
  const subComponentId = Number(ids.subComponentId);
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const title = state?.title;
  const inTab = tabOf(pathname);
  const goBack = useGoBack();
  const popTo = usePopTo();
  const openForm = useOpenForm();
  const head = useCourse(courseId); // the course and its colours
  const canMark = useSelector(s => selectCan(s, 'add_subcomponentmarks'));
  // A6 and the band's edit / delete: the paper is the instructor's; a TA / Lab Engineer only
  // with the permission
  const canEdit = useSelector(
    s => selectCan(s, 'update_subcomponents') || !isAssistant(s.auth.role),
  );
  const api = useApi(PATHS.item, {
    course_id: courseId,
    sub_component_id: subComponentId,
  });
  // the Questions card: the paper (text + CLO ids), the marks sheet (question marks), CLO names
  const paper = useApi(PATHS.bundle, { id: subComponentId });
  const sheet = useApi(PATHS.marks, { subComponentId });
  const cloList = useApi(PATHS.clos, { course_id: courseId });

  // The CLO re-tag flow (A6): open the sheet -> pick CLOs -> Review (a dry run) -> Save -> Undo
  // the sheet's picks: { [questionId]: ['31'] }; null = the sheet is closed
  const [picks, setPicks] = useState(null);
  const [review, setReview] = useState(null); // the dry run's reply while it is reviewed
  const [undo, setUndo] = useState(null); // the saved reply's `revert` body, until undone
  const [busy, setBusy] = useState(false); // a POST is on its way

  // Back from marking: load the new figures and question averages.
  const reloadItem = api.reload;
  const reloadMarks = sheet.reload;
  // useCallback kept: useReloadOnFocus needs a stable function
  const reloadAll = useCallback(() => {
    reloadItem();
    reloadMarks();
  }, [reloadItem, reloadMarks]);
  useReloadOnFocus(reloadAll);

  let item = null;
  let sum = null;
  let students = [];
  if (api.data) {
    item = api.data.item;
    sum = api.data.summary;
    if (api.data.students) {
      students = api.data.students;
    }
  }
  const course = head.course;

  // the item's component (Quiz, Lab, ...) and its shade
  let shade = head.accent;
  let component = null;
  if (item) {
    shade = head.shades.get(item.componentId) || head.accent;
    if (course && course.components) {
      component = course.components.find(
        c => c.componentId === item.componentId,
      );
    }
  }

  // how much of the course this item is worth (null = unknown)
  let weight = null;
  if (course) {
    const counted = (course.assessments || []).filter(a => a.graded !== false);
    const found = courseItemWeightages(course.components, counted).get(
      Number(subComponentId),
    );
    if (found != null) {
      weight = found;
    }
  }

  // the marks given so far, and how many students still wait for one
  const obtained = [];
  let toMark = 0;
  let handedToMark = 0; // waiting AND handed something in
  for (const s of students) {
    const mark = s.mark ? s.mark.obtained : null;
    if (mark != null) {
      obtained.push(mark);
    } else {
      toMark = toMark + 1;
      if (s.submission && s.submission.state !== 'not_started') {
        handedToMark = handedToMark + 1;
      }
    }
  }

  const labelOf = cloLabeller(cloList.data);
  const questions = questionRows(paper.data, sheet.data);
  let outOf = 0;
  if (item) {
    outOf = Number(item.totalMarks) || 0;
  }

  // the histogram: each column's height is a share of the tallest one
  const bins = markHistogram(obtained, outOf);
  let top = 1;
  for (const b of bins) {
    if (b.count > top) {
      top = b.count;
    }
  }

  // remove: DELETE /crud/subcomponents?id, after a destructive confirm; then back to the course
  function remove() {
    showAlert(
      'Delete assessment?',
      `${item.name} and its marks go for good.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () =>
            callApi({
              path: PATHS.itemDelete,
              method: 'DELETE',
              query: { id: subComponentId },
            }).then(
              // back to the course (never a second copy of it), which drops the deleted item
              () => popTo(paths.course(inTab, courseId)),
              e => showAlert('Not deleted', e.message),
            ),
        },
      ],
    );
  }

  // more: the band's more button: edit the assessment in the New assessment wizard, or delete it
  function more() {
    let name = 'Assessment';
    if (item && item.name) {
      name = item.name;
    }
    showAlert(name, null, [
      {
        text: 'Edit assessment',
        onPress: () => openForm(paths.newAssessment(courseId, { editId: subComponentId })),
      },
      { text: 'Delete assessment', style: 'destructive', onPress: remove },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  // ---------- the CLO re-tag flow (A6), all through POST /obe/activity/clos ----------

  // post: send one body (every question with its picked CLOs) to the server.
  //   dryRun  true = only report what would change (Review); false = really save
  //   body    left out = built from the sheet's picks; Undo passes the saved `revert` body
  // Returns the reply ({ questions: [{ before, after, changed }], revert }), or null on error.
  async function post(dryRun, body) {
    let request;
    if (body) {
      request = Object.assign({}, body); // a copy, so the saved undo body is not changed
    } else {
      const list = [];
      for (const id in picks) {
        list.push({ question_id: Number(id), cloIds: picks[id].map(Number) });
      }
      request = {
        sub_component_id: Number(subComponentId),
        questions: list,
      };
    }
    request.dryRun = dryRun;

    setBusy(true);
    try {
      const { data } = await callApi({
        path: PATHS.activityClos,
        method: 'POST',
        body: request,
      });
      return data;
    } catch (e) {
      showAlert('CLOs not changed', e.message);
      return null;
    } finally {
      setBusy(false);
    }
  }

  // Step 1, openRetag: open the sheet, starting from each question's CLOs now
  function openRetag() {
    setReview(null);
    const start = {};
    for (const q of questions) {
      start[q.questionId] = q.cloIds;
    }
    setPicks(start);
  }

  // Step 2, pick: one question's CLO chips changed (a new pick drops the old review)
  function pick(questionId, cloIds) {
    setReview(null);
    setPicks(prev => {
      const next = Object.assign({}, prev); // a copy, so React sees a new object
      next[questionId] = cloIds;
      return next;
    });
  }

  // Step 3, check: Review = a dry run; its reply lists what would change
  async function check() {
    setReview(await post(true));
  }

  // Step 4, save: really save, keep the `revert` body for Undo, close the sheet
  async function save() {
    const reply = await post(false);
    if (!reply) {
      return;
    }
    setUndo(reply.revert || null);
    setPicks(null);
    paper.reload();
  }

  // Step 5, revert: Undo puts the old CLOs back
  async function revert() {
    const reply = await post(false, undo);
    if (!reply) {
      return;
    }
    setUndo(null);
    paper.reload();
  }

  // ---------- what is shown ----------

  let bandTitle = 'Assessment';
  if (item && item.name) {
    bandTitle = item.name;
  } else if (title) {
    bandTitle = title;
  }
  // the course code, else the item's kind
  let bandSubtitle = head.code;
  if (!bandSubtitle) {
    bandSubtitle = item ? item.kind : undefined;
  }
  let bandRight = null;
  if (canEdit && item) {
    bandRight = (
      <BandIcon name="ellipsis-vertical" onPress={more} testID="item-more" />
    );
  }
  const header = (
    <Band
      courseId={courseId}
      color={course ? course.color : undefined}
      title={bandTitle}
      subtitle={bandSubtitle}
      onBack={goBack}
      right={bandRight}
    />
  );
  if (!item) {
    return <Screen header={header} load={api} />;
  }

  // the date chip: "Opens 3 Oct", "Closes 10 Oct" / "Closed 10 Oct", or none
  let at = null;
  if (item.status === 'upcoming') {
    at = `Opens ${shortDate(item.startTime)}`;
  } else if (item.endTime) {
    if (item.status === 'closed') {
      at = `Closed ${shortDate(item.endTime)}`;
    } else {
      at = `Closes ${shortDate(item.endTime)}`;
    }
  }

  let submitted = 0;
  let enrolled = 0;
  if (sum) {
    submitted = sum.submitted || 0;
    enrolled = sum.students || 0;
  }
  let average = 'None';
  let averagePercent = 0;
  if (obtained.length) {
    average = String(roundHalfUp(mean(obtained), 1));
    averagePercent = share(mean(obtained), outOf);
  }

  const columns = [];
  for (const b of bins) {
    columns.push({
      label: b.label,
      value: (100 * b.count) / top,
      color: shade,
    });
  }

  let componentLabel = item.kind;
  if (component && component.name) {
    componentLabel = component.name;
  }
  let outOfLabel = 'Not graded';
  if (item.graded) {
    outOfLabel = `Out of ${trim2(outOf)}`;
  }

  let markSubtitle = 'Marking is not granted to you';
  if (canMark) {
    markSubtitle = `${handedToMark} handed in, ${
      toMark - handedToMark
    } did not`;
  }

  // the "Edit question CLOs" row: after a save it offers Undo instead of opening the sheet
  let retagSubtitle = 'Review before saving';
  let retagEnd = null;
  let retagPress = openRetag;
  if (undo) {
    retagSubtitle = 'Saved. Undo puts the old CLOs back';
    retagPress = null;
    retagEnd = (
      <Button
        variant="outline"
        title="Undo"
        onPress={revert}
        loading={busy}
        testID="retag-undo"
      />
    );
  }

  let changes = null;
  if (review) {
    changes = retagChanges(review);
  }

  return (
    <Screen header={header} load={api} refresh testID="item-screen">
      <ChipRow>
        <Chip color={shade} dot label={componentLabel} />
        {at ? <Chip label={at} /> : null}
        <Chip label={outOfLabel} />
        {weight != null ? <Chip label={`${trim2(weight)}% of course`} /> : null}
      </ChipRow>

      <Glance>
        <GlanceRing
          label="Handed in"
          value={ofTotal(submitted, enrolled)}
          percent={share(sum ? sum.submitted : undefined, enrolled)}
          color={head.accent}
        />
        <GlanceRing
          label="Marked"
          value={ofTotal(obtained.length, submitted)}
          percent={share(obtained.length, sum ? sum.submitted : undefined)}
          color={head.accent}
        />
        <GlanceRing
          label="Average"
          value={average}
          percent={averagePercent}
          color={head.accent}
        />
      </Glance>

      <Card title="Marks so far" note={`${obtained.length} marked`}>
        {obtained.length ? (
          <>
            <ColumnChart rows={columns} />
            <Stack direction="row" style={styles.split}>
              <Txt variant="label">Lowest {trim2(lowestOf(obtained))}</Txt>
              <Txt variant="label">Highest {trim2(highestOf(obtained))}</Txt>
            </Stack>
          </>
        ) : (
          <Txt variant="label">No marks yet.</Txt>
        )}
      </Card>

      {questions.length ? (
        <QuestionsCard questions={questions} labelOf={labelOf} />
      ) : null}

      <List>
        {item.graded ? (
          <Item
            left={<IconTile name="checkbox-outline" tone="warn" />}
            title={`Mark ${plural(toMark, 'student')}`}
            testID="mark-students"
            chevron
            locked={!canMark}
            subtitle={markSubtitle}
            onPress={() =>
              navigate(paths.marks(inTab, courseId, subComponentId), { state: { title: item.name } })
            }
          />
        ) : null}
        {canEdit && questions.length ? (
          <Item
            left={<IconTile name="pencil-outline" />}
            title="Edit question CLOs"
            subtitle={retagSubtitle}
            testID="retag-open"
            chevron={!undo}
            onPress={retagPress}
            end={retagEnd}
          />
        ) : null}
        {/* PLACEHOLDER: releasing marks is done on the web for now, so this toggle is always
           off and disabled */}
        <Item
          left={<IconTile name="eye-outline" />}
          title="Release marks"
          subtitle="Students see marks once released (set on the web for now)"
          toggle={{ value: false, onChange: () => {}, disabled: true }}
          testID="item-release"
        />
      </List>

      <RetagSheet
        questions={questions}
        options={cloOptionsOf(cloList.data)}
        picks={picks}
        onPick={pick}
        changes={changes}
        busy={busy}
        onReview={check}
        onSave={save}
        onClose={() => setPicks(null)}
      />
    </Screen>
  );
}

// ---------- QuestionsCard (C2 + B2): a private component used only by ItemScreen ----------
// The item's questions in one card with two modes (a compact switch in the heading):
//   Questions = one row per question (text, marks, CLO chips, class average)
//   CLOs      = one row per CLO (the class average over the questions that carry it;
//               a question counts toward each of its CLOs)
// Props:
//   questions  questionRows(bundle, marks)
//   labelOf    cloLabeller(clos): a CLO id -> 'CLO 1'
function QuestionsCard({ questions, labelOf }) {
  const [mode, setMode] = useState('question'); // 'question' | 'clo'

  // avg: the class average as a whole percent, or 'No marks' before any
  function avg(got, max) {
    if (got == null || !max) {
      return 'No marks';
    }
    return `${roundHalfUp(share(got, max), 0)}%`;
  }

  // the rows for the mode picked
  let rows;
  let cloTable = null; // the CLOs mode, when some question has a CLO
  if (mode === 'question') {
    rows = questions.map(q => {
      const clos = cloNames(q.cloIds, labelOf);
      let chips;
      if (clos.length) {
        chips = clos.map(name => <Chip key={name} tone="acc" label={name} />);
      } else {
        chips = <Chip tone="warn" label="No CLO" />;
      }
      return (
        <Item
          key={q.questionId}
          testID={`item-q-${q.questionId}`}
          title={questionTitle(q.num, q.title)}
          subtitle={plural(trim2(q.maxMarks), 'mark')}
          below={<ChipRow>{chips}</ChipRow>}
          end={avg(q.mean, q.maxMarks)}
        />
      );
    });
  } else {
    const cloRows = [];
    for (const q of questions) {
      cloRows.push({
        clos: cloNames(q.cloIds, labelOf),
        got: q.mean,
        max: q.maxMarks,
      });
    }
    const perClo = cloTotals(cloRows);
    if (perClo.length) {
      cloTable = (
        <StatTable
          rows={perClo.map(c => ({
            key: c.clo,
            testID: `item-clo-${c.clo}`,
            title: c.clo,
            subtitle: plural(c.questions, 'question'),
            end: avg(c.max ? c.got : null, c.max),
          }))}
        />
      );
    } else {
      rows = <Item title="No question has a CLO yet" />;
    }
  }

  return (
    <Card
      title="Questions"
      right={
        <Segmented
          compact
          value={mode}
          onChange={setMode}
          testID="item-q-mode"
          options={[
            { key: 'question', label: 'Questions' },
            { key: 'clo', label: 'CLOs' },
          ]}
        />
      }
    >
      {cloTable || <List>{rows}</List>}
    </Card>
  );
}

// ---------- RetagSheet (A6): a private component used only by ItemScreen ----------
// Each question with its CLO chips (several allowed), Review (a dry run: the changed
// questions, before -> after), then Save. It only shows things: ItemScreen holds the
// state and does the POSTs.
// Props:
//   questions  questionRows;  options  cloOptionsOf(clos)
//   picks      { [questionId]: ['31'] } while open; null = closed
//   onPick     onPick(questionId, cloIds) when a question's chips change
//   changes    retagChanges(dry run reply) once reviewed, else null
//   busy       a POST is on its way
//   onReview / onSave / onClose   the buttons (and the scrim for onClose)
function RetagSheet({
  questions,
  options,
  picks,
  onPick,
  changes,
  busy,
  onReview,
  onSave,
  onClose,
}) {
  // the review card: the changed questions, or "Nothing changes."
  let reviewCard = null;
  if (changes) {
    let lines;
    if (changes.length) {
      lines = changes.map(c => (
        <Txt key={c.questionId}>
          {c.label}: {c.before} → {c.after}
        </Txt>
      ));
    } else {
      lines = <Txt variant="label">Nothing changes.</Txt>;
    }
    reviewCard = (
      <Card gap={4} padding={12} testID="retag-review">
        {lines}
      </Card>
    );
  }

  // before a review the main button is Review; after it, Save
  let mainButton;
  if (changes) {
    mainButton = (
      <Button
        title="Save"
        onPress={onSave}
        loading={busy}
        disabled={!changes.length}
        pair
        testID="retag-save"
      />
    );
  } else {
    mainButton = (
      <Button
        title="Review"
        onPress={onReview}
        loading={busy}
        pair
        testID="retag-review-btn"
      />
    );
  }

  return (
    <BottomSheet
      visible={Boolean(picks)}
      onClose={onClose}
      title="Question CLOs"
      testID="retag-sheet"
    >
      {picks
        ? questions.map(q => (
            <Stack key={q.questionId} style={styles.question}>
              <Txt variant="label">{questionTitle(q.num, q.title)}</Txt>
              <ChoiceChips
                multi
                check
                options={options}
                values={picks[q.questionId] || []}
                onChange={cloIds => onPick(q.questionId, cloIds)}
                testID={`retag-q${q.questionId}`}
              />
            </Stack>
          ))
        : null}
      {reviewCard}
      <ButtonRow>
        <Button
          variant="outline"
          title="Cancel"
          onPress={onClose}
          pair
          testID="retag-cancel"
        />
        {mainButton}
      </ButtonRow>
    </BottomSheet>
  );
}

const styles = {
  split: { alignItems: 'center', justifyContent: 'space-between' }, // B1's .duo margin-top 6
  question: { gap: 6 }, // the sheet: a question's text over its CLO chips
};

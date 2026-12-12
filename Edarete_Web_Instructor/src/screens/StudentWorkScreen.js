import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { showAlert } from '../ui/alert';
import { openUrl } from '../ui/web';
import Icon from '../components/Icon';
import Screen, { StateView, TopBar } from '../components/Screen';
import { Card, List, Item, Section } from '../components/List';
import {
  Button,
  ButtonRow,
  Field,
  MarkInput,
  TextField,
} from '../components/Controls';
import { Chip, ChipRow, IconTile, Txt } from '../components/Tags';
import { useApi, useConfirmLeave, usePhotoPicker } from '../hooks';
import { useMarkSheet } from '../hooks/forms/useMarkSheet';
import { PATHS, openWeb } from '../api/client';
import { removeWorkPhoto, saveWork, uploadWorkPhoto } from '../store';
import { dateKey, formatPortalTime } from '../logic/shared/portalTime';
import { dayLabel } from '../logic/shared/dates';
import { ofTotal, trim2 } from '../logic/shared/numbers';
import { checkEntry, totalOf } from '../logic/marking/entry';
import { cloLabeller, cloTotals, paperOf, questionOf } from '../logic/marking/clo';
import { useTheme } from '../theme';
import env from '../config/env';
import { useParams } from 'react-router-dom';
import { useGoBack } from '../hooks/ui/navigation';

// questionTitle: "Q1" or "Q1. Widget tree" when the question has a text
function questionTitle(num, title) {
  if (title) {
    return `Q${num}. ${title}`;
  }
  return `Q${num}`;
}

// ---------- useQuestionInfo: a private hook used only by this screen ----------
// The mark sheet has neither question text nor CLOs, so they come from the item's own paper:
//   GET /SubcomponentBundleEdit       question text + CLO ids
//   GET /teaching/course/clos         CLO names (skipped when there is no courseId)
// Returns infoOf(q): q = one question of the mark sheet -> { title, clos: its CLO names }
// (when unknown: { title: undefined, clos: [] }, so the row just says "Q1").
function useQuestionInfo(courseId, subComponentId) {
  const bundle = useApi(PATHS.bundle, { id: subComponentId });
  let closPath = null;
  if (courseId) {
    closPath = PATHS.clos;
  }
  const clos = useApi(closPath, { course_id: courseId });
  const paper = paperOf(bundle.data);
  const labelOf = cloLabeller(clos.data);

  function infoOf(q) {
    const p = questionOf(paper, q);
    const names = [];
    if (p.cloIds) {
      for (const id of p.cloIds) {
        const name = labelOf(id);
        if (name) {
          names.push(name); // an id the course does not list is dropped
        }
      }
    }
    return { title: p.title, clos: names };
  }
  return infoOf;
}

// B2 One student's work: the hand-in, a photo of the paper (B3), marks per question with their
// CLO chips and this student's subtotal per CLO (B1), a comment, then "Save, next" saves this
// student and moves on, so a class is marked without going back.
// route.params
//   courseId         the course: CLO names for the question rows
//   subComponentId   the assessment being marked (the same mark sheet as Marks)
//   enrollmentId     the student shown first; Previous / "Save, next" move through the sheet
export default function StudentWorkScreen() {
  const params = useParams();
  const courseId = Number(params.courseId);
  const subComponentId = Number(params.subComponentId);
  const enrollmentId = Number(params.enrollmentId);
  const goBack = useGoBack();
  const { colors } = useTheme();
  const sheet = useMarkSheet(subComponentId);
  const questions = sheet.questions;
  const students = sheet.students;
  const outOf = sheet.outOf;
  const entries = sheet.entries;
  const dirty = sheet.dirty;
  const infoOf = useQuestionInfo(courseId, subComponentId);
  const [current, setCurrent] = useState(enrollmentId);

  // WEB CHANGE: comments and photos are saved on the server (the phone kept them on the phone,
  // because the staging server had no endpoint for them). The mark sheet brings back what is
  // saved (student.work); these hold what changed on this screen since:
  //   comments  { [enrollmentId]: 'text' }
  //   photos    { [enrollmentId]: { uri } | null } (B3); null = removed
  const [comments, setComments] = useState({});
  const [savedComments, setSavedComments] = useState({}); // saved on this screen: { id: text }
  const [photos, setPhotos] = useState({});
  const [photoBusy, setPhotoBusy] = useState(false);
  const photo = usePhotoPicker(async picked => {
    const forStudent = current;
    setPhotoBusy(true);
    try {
      const url = await uploadWorkPhoto(subComponentId, forStudent, picked, courseId);
      setPhotos(prev => {
        const next = Object.assign({}, prev); // a copy, so React sees a new object
        next[forStudent] = { uri: url };
        return next;
      });
    } catch (e) {
      showAlert('Photo not saved', e.message);
    } finally {
      setPhotoBusy(false);
    }
  });

  useConfirmLeave(
    dirty.length > 0,
    "This student's marks changed and are not saved. Discard unsaved marks?",
  );

  // find the student being shown
  const index = students.findIndex(student => student.enrollmentId === current);
  const s = students[index];
  let entry = null;
  if (s) {
    entry = entries[s.enrollmentId];
  }
  if (!s || !entry) {
    return (
      <Screen>
        <StateView
          loading={sheet.loading}
          error={sheet.error}
          onRetry={sheet.reload}
          empty={Boolean(sheet.data)}
          emptyText="This student is not on the list."
        />
      </Screen>
    );
  }

  const problem = checkEntry(entry, questions, outOf);
  const changed = dirty.includes(s.enrollmentId);
  const isLast = index + 1 >= students.length;

  // move: step 1 = next student ("Save, next"), -1 = previous ("Previous")
  function move(step) {
    const other = students[index + step];
    if (other) {
      setCurrent(other.enrollmentId);
    }
  }

  // saveNext: save this student only (if changed), then go to the next one
  async function saveNext() {
    if (problem) {
      showAlert('Check the marks', problem);
      return;
    }
    if (changed) {
      const reply = await sheet.save([s.enrollmentId]);
      if (!reply) {
        return; // not saved: stay on this student
      }
    }
    // WEB CHANGE: the comment is saved too, when it was changed
    if (commentChanged) {
      try {
        await saveWork(subComponentId, s.enrollmentId, { comment: comment });
        const savedFor = s.enrollmentId;
        setSavedComments(prev => Object.assign({}, prev, { [savedFor]: comment }));
      } catch (e) {
        showAlert('Comment not saved', e.message);
        return;
      }
    }
    if (!isLast) {
      move(1);
    } else {
      showAlert('Saved', 'That was the last student.');
    }
  }

  // dropPhoto: the photo's Remove chip removes this student's photo (on the server too)
  async function dropPhoto() {
    const forStudent = s.enrollmentId;
    setPhotoBusy(true);
    try {
      await removeWorkPhoto(subComponentId, forStudent);
      setPhotos(prev => {
        const next = Object.assign({}, prev); // a copy, so React sees a new object
        next[forStudent] = null;
        return next;
      });
    } catch (e) {
      showAlert('Photo not removed', e.message);
    } finally {
      setPhotoBusy(false);
    }
  }
  // the photo: changed here, else the saved one from the sheet
  const savedWork = s.work || {};
  let paperPhoto = photos[s.enrollmentId];
  if (paperPhoto === undefined) {
    paperPhoto = savedWork.photoUrl ? { uri: env.BASE_URL.replace(/\/api$/, '') + savedWork.photoUrl } : null;
  }
  // the comment: typed here, else the saved one (saved on this screen, else from the sheet)
  let savedComment = savedComments[s.enrollmentId];
  if (savedComment === undefined) savedComment = savedWork.comment || '';
  let comment = comments[s.enrollmentId];
  if (comment === undefined) comment = savedComment;
  const commentChanged = comment !== savedComment;

  // setComment: the comment box was typed in (saved with "Save, next")
  function setComment(text) {
    setComments(prev => {
      const next = Object.assign({}, prev); // a copy, so React sees a new object
      next[s.enrollmentId] = text;
      return next;
    });
  }

  // B1: this student's marks per CLO, e.g. "CLO 1: 7/10 · CLO 2: 3/5" (a blank counts 0)
  const cloRows = [];
  for (const q of questions) {
    cloRows.push({
      clos: infoOf(q).clos,
      got: Number(entry.q[q.questionId]) || 0,
      max: q.maxMarks,
    });
  }
  const cloParts = [];
  for (const t of cloTotals(cloRows)) {
    cloParts.push(`${t.clo}: ${ofTotal(trim2(t.got), trim2(t.max))}`);
  }
  const perClo = cloParts.join(' · ');

  // The hand-in: its chip and one line of text
  const sm = s.submission;
  let handedChip = <Chip label="Not handed in" />;
  let handedText = 'Nothing handed in';
  if (sm) {
    let lateLabel = 'Late';
    if (sm.lateBy) {
      lateLabel = `Late, ${sm.lateBy}`;
    }
    if (sm.late) {
      handedChip = <Chip tone="warn" label={lateLabel} />;
    } else {
      handedChip = <Chip tone="good" label="On time" />;
    }
    if (sm.submittedAt) {
      handedText = `${dayLabel(dateKey(sm.submittedAt))}, ${formatPortalTime(
        sm.submittedAt,
      )}`;
    } else {
      handedText = `State: ${String(sm.state || 'started').replace('_', ' ')}`;
    }
  }

  // the top bar's subtitle, e.g. "2021-CS-12, 3/40"
  const subtitleParts = [];
  if (s.regNum) {
    subtitleParts.push(s.regNum);
  }
  subtitleParts.push(ofTotal(index + 1, students.length));

  // markBox: one mark box with "/ max" after it
  //   value      the typed mark: entry.q[questionId] (a question row) | entry.total (Total row)
  //   onChange   called with the new text
  //   max        q.maxMarks | outOf; a value outside 0..max shows the box as bad
  //   testID     `q-${questionId}` | 'work-total'
  function markBox(value, onChange, max, testID) {
    let shownValue = value;
    if (value == null) {
      shownValue = '';
    }
    let bad = false;
    if (value !== '' && value != null) {
      const n = Number(value);
      bad = !(n >= 0 && n <= max);
    }
    return (
      <Stack direction="row" style={styles.end}>
        <MarkInput
          value={shownValue}
          onChangeText={onChange}
          testID={testID}
          bad={bad}
        />
        <Txt variant="small" style={styles.outOf}>
          / {trim2(max)}
        </Txt>
      </Stack>
    );
  }

  // The mark rows: one per question, or a single Total row when there are no questions
  let markRows;
  if (questions.length) {
    markRows = questions.map(q => {
      const info = infoOf(q);
      let cloChips = null;
      if (info.clos.length) {
        cloChips = (
          <ChipRow>
            {info.clos.map(name => (
              <Chip key={name} tone="acc" label={name} />
            ))}
          </ChipRow>
        );
      }
      let subtitle = null;
      if (q.formula) {
        subtitle = 'Marked by formula on the web';
      }
      return (
        <Item
          key={q.questionId}
          title={questionTitle(q.questionNum, info.title)}
          subtitle={subtitle}
          below={cloChips}
          end={markBox(
            entry.q[q.questionId],
            text => sheet.edit(s.enrollmentId, q.questionId, text),
            q.maxMarks,
            `q-${q.questionId}`,
          )}
        />
      );
    });
  } else {
    markRows = (
      <Item
        title="Total"
        end={markBox(
          entry.total,
          text => sheet.edit(s.enrollmentId, null, text),
          outOf,
          'work-total',
        )}
      />
    );
  }

  let saveTitle = 'Save, next';
  if (isLast) {
    saveTitle = 'Save';
  }

  return (
    <Screen
      testID="student-work"
      header={
        <TopBar
          onBack={goBack}
          backTestID="work-back"
          avatar={s.studentName}
          size={18}
          title={s.studentName || 'Unnamed student'}
          subtitle={subtitleParts.join(', ')}
        />
      }
    >
      <Card gap={4}>
        <Stack direction="row" style={styles.split}>
          <Txt variant="label">Handed in</Txt>
          {handedChip}
        </Stack>
        <Txt>{handedText}</Txt>
        <List style={styles.files}>
          {sm && sm.repoUrl ? (
            <Item
              left={<IconTile name="code-slash-outline" tone="plain" />}
              chevron={false}
              title="Repository"
              subtitle={sm.repoUrl}
              testID="open-repo"
              onPress={() => openUrl(sm.repoUrl)}
              end={
                <Icon name="open-outline" size={16} color={colors.inkMute} />
              }
            />
          ) : null}
          <Item
            left={<IconTile name="document-text-outline" tone="plain" />}
            chevron={false}
            title="Files are on the web"
            subtitle="The app can't list hand-in files yet"
            testID="open-web"
            onPress={() => openWeb()}
            end={<Icon name="open-outline" size={16} color={colors.inkMute} />}
          />
          {paperPhoto ? (
            <Item
              left={
                <Box component="img" alt="" src={paperPhoto.uri} style={styles.thumb} />
              }
              chevron={false}
              title="Photo of the paper"
              subtitle="Saved with this student's work"
              testID="work-photo"
              onPress={() => openUrl(paperPhoto.uri)}
              end={
                <Chip
                  label={photoBusy ? 'Removing…' : 'Remove'}
                  tone="bad"
                  onPress={photoBusy ? undefined : dropPhoto}
                  testID="work-photo-remove"
                />
              }
            />
          ) : (
            <Item
              left={<IconTile name="add" tone="plain" />}
              chevron={false}
              title={photoBusy ? 'Uploading the photo…' : 'Add a photo of the paper'}
              subtitle={photo.error || 'JPEG, PNG or WebP, up to 5 MB'}
              testID="work-photo-add"
              onPress={photoBusy ? undefined : photo.pick}
            />
          )}
        </List>
      </Card>

      <Section
        title="Marks"
        note={ofTotal(trim2(totalOf(entry, questions)), trim2(outOf))}
        noteRight
      />
      <List>{markRows}</List>
      {perClo ? (
        <Txt variant="label" testID="work-clos">
          {perClo}
        </Txt>
      ) : null}
      {problem ? (
        <Txt variant="label" color={colors.error}>
          {problem}
        </Txt>
      ) : null}

      {/* WEB CHANGE: the comment is saved with "Save, next" */}
      <Field
        label="Comment to student"
        live={commentChanged ? 'Not saved yet: press Save.' : undefined}
      >
        <TextField
          area
          value={comment}
          onChangeText={setComment}
          placeholder="What went well, what to fix"
          testID="work-comment"
        />
      </Field>

      <ButtonRow>
        <Button
          variant="outline"
          icon="chevron-back"
          title="Previous"
          disabled={index === 0 || changed}
          onPress={() => move(-1)}
          pair
          testID="work-prev"
        />
        <Button
          title={saveTitle}
          iconRight="chevron-forward"
          onPress={saveNext}
          loading={sheet.saving}
          pair
          testID="work-save-next"
        />
      </ButtonRow>
    </Screen>
  );
}

const styles = {
  split: { alignItems: 'center', justifyContent: 'space-between' },
  files: { marginTop: 6 }, // .list margin-top 10 under the date (card gap 4 + 6)
  end: { alignItems: 'center', gap: 8 },
  outOf: { minWidth: 34, fontVariantNumeric: 'tabular-nums' },
  thumb: { width: 44, height: 44, borderRadius: 8, objectFit: 'cover' }, // the paper photo's thumbnail
};

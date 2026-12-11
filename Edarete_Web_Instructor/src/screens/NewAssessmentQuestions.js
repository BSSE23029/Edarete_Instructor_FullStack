import React, { useState } from 'react';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import Stack from '@mui/material/Stack';
import Text, { TextInput } from '../components/Text';
import Icon from '../components/Icon';
import { Card, Item } from '../components/List';
import {
  BottomSheet,
  Button,
  ButtonRow,
  Field,
  Segmented,
  TextField,
} from '../components/Controls';
import { Meter } from '../components/Stats';
import { ChoiceChips, Txt } from '../components/Tags';
import { QUESTION_TYPES, bloomHint, emptyOption, emptyQuestion, parseBulkLines, questionMarksTotal, tagUntagged, typeLabel } from '../logic/assessment/questions';
import { ofTotal, plural, trim2 } from '../logic/shared/numbers';
import { useTheme } from '../theme';
import { showAlert } from '../ui/alert';
import { focusRing, hoverVeil } from '../components/style';

// G3 Step 2: Questions. One card open at a time, the rest folded to a line. The
// marks bar below must reach the assessment's total before Next. Each question carries its own
// CLOs (A1); "Tag every untagged question" gives the ones with none a CLO in one go (A3).
// Props (all from NewAssessmentScreen)
//   list            state.questions: [{ key, id (saved ones only), qType, text,
//                   options: [{ key, text, correct }], marks, minutes, cloIds, inObe, code,
//                   modelAnswer }]; qType 'mcq' | 'code' | 'textfield'
//   updateList      updateList(oldList => newList): sends the reducer's 'updateQuestions'
//                   action, which hands the function the newest list
//   errors          validateQuestions(...) once Next was tried, else {}; keys q1, q2, ... (one
//                   question), questions (none added), total (marks do not reach the total)
//   totalMarks      basics.totalMarks, the text typed in Basics
//   cloOptions      [{ key, label }]: the CLO chips (the component's own CLOs when it ticks
//                   any, else the course's); [] = no CLO chips
//   cloLevels       { cloId: 'C2' }: each CLO's Bloom level, for the hints
//   levels          GET /teaching/suggest dictionary.levels, or undefined (no hints)
//   onNext          "Next: Settings": goSettings
// The first card (index 0) starts open.
export function QuestionsStep({
  list,
  updateList,
  errors,
  totalMarks,
  cloOptions,
  cloLevels,
  levels,
  onNext,
}) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(0); // the index of the one open card
  const [bulk, setBulk] = useState(false); // the Bulk import sheet is open
  const [bulkText, setBulkText] = useState('');
  const sum = questionMarksTotal(list);
  const total = Number(totalMarks) || 0;
  const untagged = list.filter(q => !q.cloIds.length).length;

  // the marks bar and its number: red past the total, green on it
  let barColour = colors.primary;
  let numberColour = colors.ink;
  if (sum > total) {
    barColour = colors.error;
    numberColour = colors.error;
  } else if (sum === total) {
    barColour = colors.success;
    numberColour = colors.success;
  }

  // Every change goes through updateList(oldList => newList), so two quick taps never
  // work on an old copy of the list.

  // changeQuestion(index, changes): merge changes (e.g. { text }) into one question
  function changeQuestion(index, changes) {
    updateList(oldList =>
      oldList.map((q, j) => {
        if (j !== index) return q;
        return Object.assign({}, q, changes); // a new object: never change state in place
      }),
    );
  }
  // removeQuestion(index): drop one question and open the one before it
  function removeQuestion(index) {
    updateList(oldList => oldList.filter((q, j) => j !== index));
    setOpen(Math.max(0, index - 1));
  }
  // addQuestion(): a blank question at the end, opened
  function addQuestion() {
    updateList(oldList => oldList.concat([emptyQuestion()]));
    setOpen(list.length);
  }
  // "Question | marks" per line -> text-answer questions added at the end
  const importLines = () => {
    const { added, skipped } = parseBulkLines(bulkText);
    if (added.length) updateList(oldList => oldList.concat(added));
    setBulk(false);
    setBulkText('');
    showAlert(
      `${plural(added.length, 'question')} added`,
      skipped.length
        ? `Skipped line ${skipped.join(', ')}: write "Question | marks".`
        : undefined,
    );
  };

  return (
    <>
      {list.map((q, i) => (
        <QuestionCard
          key={q.key}
          q={q}
          n={i + 1}
          open={open === i}
          onOpen={() => setOpen(i)}
          onChange={changes => changeQuestion(i, changes)}
          onRemove={() => removeQuestion(i)}
          cloOptions={cloOptions}
          hint={bloomHint(
            q.text,
            q.cloIds.map(id => cloLevels[id]),
            levels,
          )}
          error={errors[`q${i + 1}`]}
        />
      ))}

      {cloOptions.length && untagged ? (
        <Field label={`Tag every untagged question (${untagged}) with`}>
          <ChoiceChips
            options={cloOptions}
            value={null}
            onChange={cloId =>
              updateList(oldList => tagUntagged(oldList, cloId))
            }
            testID="na-tag-all"
          />
        </Field>
      ) : null}

      <ButtonRow>
        <Button
          variant="outline"
          icon="add"
          title="Add question"
          onPress={addQuestion}
          pair
          testID="na-add-question"
        />
        <Button
          variant="outline"
          icon="cloud-upload-outline"
          title="Bulk import"
          onPress={() => setBulk(true)}
          pair
          testID="na-bulk"
        />
      </ButtonRow>

      <Card padding={12} style={styles.marks}>
        <Meter
          label="Marks in questions"
          percent={total ? (100 * sum) / total : 0}
          color={barColour}
          right={
            <Txt
              bold
              color={numberColour}
              style={styles.num}
              testID="na-marks-sum"
            >
              {ofTotal(trim2(sum), trim2(total))}
            </Txt>
          }
        />
        {errors.questions || errors.total ? (
          <Txt variant="live" color={colors.error}>
            {errors.questions || errors.total}
          </Txt>
        ) : null}
      </Card>

      <Button
        wide
        title="Next: Settings"
        iconRight="chevron-forward"
        onPress={onNext}
        testID="na-next-2"
      />

      <BottomSheet
        visible={bulk}
        onClose={() => setBulk(false)}
        title="Bulk import"
        testID="na-bulk-sheet"
      >
        <Txt variant="label">
          One question per line, then a bar and its marks. Each becomes a
          text-answer question; change the type after.
        </Txt>
        <TextField
          area
          value={bulkText}
          onChangeText={setBulkText}
          placeholder={'Explain hot reload | 3\nWhat is a widget tree? | 2'}
          returnKeyType="default"
          testID="na-bulk-text"
        />
        <Button
          wide
          title="Add questions"
          icon="add"
          onPress={importLines}
          disabled={!bulkText.trim()}
          testID="na-bulk-add"
        />
      </BottomSheet>
    </>
  );
}

// ---------- QuestionCard (private to this file) ----------
// a bare icon you can tap, faded while held
const iconButton = { p: 0, borderRadius: 0, '&:active': { opacity: 0.6 }, ...focusRing };

// cloLabelsOf(cloOptions, cloIds): "CLO 1, CLO 2" for the CLOs a question assesses
function cloLabelsOf(cloOptions, cloIds) {
  const labels = [];
  for (const c of cloOptions) {
    if (cloIds.includes(c.key)) labels.push(c.label);
  }
  return labels.join(', ');
}

// foldedLine(q, cloLabel): a folded card's second line, e.g. "Text answer, 3 marks, CLO 2"
function foldedLine(q, cloLabel) {
  const parts = [typeLabel(q.qType), plural(q.marks || 0, 'mark')];
  if (cloLabel) parts.push(cloLabel);
  if (!q.inObe) parts.push('not in OBE');
  return parts.join(', ');
}

// One question (.qcard). Open: type, text (with a Bloom hint under it), MCQ options with the
// correct ones (several allowed), marks, time, CLO chips and "Counts in OBE". Folded:
// "Explain hot reload" over "Text answer, 3 marks, CLO 2".
// Props (QuestionsStep passes all, once per question; no defaults)
//   q               the question (see QuestionsStep's list)
//   n               its number from 1 (i + 1): "Q{n}" and the testIDs na-q{n}-...
//   open            true for the one open card, else it is drawn folded
//   onOpen          () => setOpen(i): a tap on the folded card opens it
//   onChange        onChange(changes): merges changes ({ qType }, { text }, { options },
//                   { marks }, { minutes }, { cloIds }, { inObe }) into this question
//   onRemove        the "Remove question" menu item
//   cloOptions      [{ key, label }]: the CLO chips and the folded line's CLO names
//   hint            bloomHint(...): "Reads like C3 (write); its CLO is C2", or null
//   error           errors[`q${n}`], or undefined: a red border and the message
function QuestionCard({
  q,
  n,
  open,
  onOpen,
  onChange,
  onRemove,
  cloOptions,
  hint,
  error,
}) {
  const { colors } = useTheme();
  const cloLabel = cloLabelsOf(cloOptions, q.cloIds);
  const bad = error ? { borderColor: colors.error } : null;
  const num = (
    <Stack style={{ ...styles.qnum, backgroundColor: colors.primaryTint }}>
      <Text style={[styles.qnumText, { color: colors.primary }]}>Q{n}</Text>
    </Stack>
  );

  if (!open) {
    return (
      <Card
        padding={12}
        onPress={onOpen}
        style={{ ...styles.folded, ...bad }}
        testID={`na-q${n}`}
      >
        {num}
        <Stack style={styles.flex}>
          <Txt
            variant="small"
            color={q.text ? colors.ink : colors.faint}
            style={styles.title}
            numberOfLines={1}
          >
            {q.text || 'No question text yet'}
          </Txt>
          <Txt
            variant="small"
            color={error ? colors.error : undefined}
            numberOfLines={1}
          >
            {error || foldedLine(q, cloLabel)}
          </Txt>
        </Stack>
        <Icon name="chevron-down" size={13} color={colors.inkMute} />
      </Card>
    );
  }

  // setOption(index, changes): merge changes (e.g. { text }) into one MCQ option
  function setOption(index, changes) {
    const options = q.options.map((o, j) => {
      if (j !== index) return o;
      return Object.assign({}, o, changes); // a new object: never change state in place
    });
    onChange({ options: options });
  }
  // removeOption(index): drop one MCQ option
  function removeOption(index) {
    onChange({ options: q.options.filter((o, j) => j !== index) });
  }
  // flipCorrect(i): option i becomes correct or not (an MCQ may have several correct ones)
  const flipCorrect = i => setOption(i, { correct: !q.options[i].correct });
  const menu = () =>
    showAlert(`Question ${n}`, undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove question', style: 'destructive', onPress: onRemove },
    ]);

  return (
    <Card padding={12} style={bad} testID={`na-q${n}`}>
      <Stack direction="row" style={styles.head}>
        {num}
        <Segmented
          size={12}
          options={QUESTION_TYPES}
          value={q.qType}
          onChange={t => onChange({ qType: t })}
          style={styles.flex}
          testID={`na-q${n}-type`}
        />
        <IconButton
          onClick={menu}
          sx={iconButton}
          data-testid={`na-q${n}-menu`}
          aria-label={`Question ${n} menu`}
        >
          <Icon name="ellipsis-vertical" size={13} color={colors.inkMute} />
        </IconButton>
      </Stack>

      <Field label="Question" required>
        <TextField
          area
          minHeight={64}
          value={q.text}
          onChangeText={t => onChange({ text: t })}
          placeholder="What do you ask?"
          returnKeyType="default"
          testID={`na-q${n}-text`}
        />
      </Field>
      {hint ? (
        <Txt variant="live" style={styles.hint} testID={`na-q${n}-hint`}>
          {hint}
        </Txt>
      ) : null}

      {q.qType === 'mcq' ? (
        <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {q.options.map((o, i) => (
            <ListItem
              key={o.key}
              disablePadding
              style={{
                ...styles.opt,
                ...(o.correct
                  ? {
                      borderColor: colors.success,
                      backgroundColor: colors.successSoft,
                    }
                  : { borderColor: colors.line }),
              }}
            >
              <IconButton
                onClick={() => flipCorrect(i)}
                sx={iconButton}
                data-testid={`na-q${n}-correct-${i}`}
                aria-label={`Option ${i + 1} is correct`}
                aria-pressed={o.correct}
              >
                <Icon
                  name={o.correct ? 'checkmark-circle' : 'ellipse-outline'}
                  size={13}
                  color={o.correct ? colors.success : colors.inkMute}
                />
              </IconButton>
              <TextInput
                value={o.text}
                onChangeText={t => setOption(i, { text: t })}
                placeholder={`Option ${i + 1}`}
                returnKeyType="done"
                placeholderTextColor={colors.faint}
                style={[styles.optInput, { color: colors.ink }]}
                testID={`na-q${n}-opt-${i}`}
              />
              {q.options.length > 2 ? (
                <IconButton
                  onClick={() => removeOption(i)}
                  sx={iconButton}
                  data-testid={`na-q${n}-del-${i}`}
                  aria-label={`Remove option ${i + 1}`}
                >
                  <Icon name="close" size={13} color={colors.inkMute} />
                </IconButton>
              ) : null}
            </ListItem>
          ))}
          <ListItemButton
            component="div"
            sx={{
              flexGrow: 0,
              '&:hover': { backgroundColor: 'transparent' },
              '&:active': { opacity: 0.6 },
              ...hoverVeil,
              ...focusRing,
            }}
            style={{ ...styles.opt, borderColor: colors.line }}
            onClick={() =>
              onChange({ options: q.options.concat([emptyOption()]) })
            }
            data-testid={`na-q${n}-add-opt`}
          >
            <Icon name="add" size={13} color={colors.primary} />
            <Txt variant="small" color={colors.primary}>
              Add an option
            </Txt>
          </ListItemButton>
        </List>
      ) : null}

      <Stack direction="row" style={styles.row2}>
        <Stack style={styles.flex}>
          <Field label="Marks" required>
            <TextField
              value={q.marks}
              onChangeText={t => onChange({ marks: t })}
              keyboardType="decimal-pad"
              returnKeyType="done"
              testID={`na-q${n}-marks`}
            />
          </Field>
        </Stack>
        <Stack style={styles.flex}>
          <Field label="Time (minutes)" required>
            <TextField
              value={q.minutes}
              onChangeText={t => onChange({ minutes: t })}
              keyboardType="decimal-pad"
              returnKeyType="done"
              testID={`na-q${n}-minutes`}
            />
          </Field>
        </Stack>
      </Stack>
      {cloOptions.length ? (
        <Field label="CLOs it assesses" required>
          <ChoiceChips
            multi
            check
            options={cloOptions}
            values={q.cloIds}
            onChange={ids => onChange({ cloIds: ids })}
            testID={`na-q${n}-clo`}
          />
        </Field>
      ) : null}
      <Item
        inset
        title="Counts in OBE"
        subtitle={q.inObe ? null : 'Its marks count toward the grade only'}
        toggle={{ value: q.inObe, onChange: v => onChange({ inObe: v }) }}
        testID={`na-q${n}-obe`}
      />
      {error ? (
        <Txt variant="live" color={colors.error}>
          {error}
        </Txt>
      ) : null}
    </Card>
  );
}

const styles = {
  folded: { flexDirection: 'row', alignItems: 'center' },
  head: { alignItems: 'center', gap: 10 },
  qnum: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qnumText: { fontSize: 12, fontWeight: '600' },
  flex: { flex: 1 },
  title: { fontWeight: '500' },
  num: { fontVariantNumeric: 'tabular-nums' },
  opts: { gap: 6 },
  opt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderStyle: 'solid',
    borderRadius: 10,
    paddingBlock: 9,
    paddingInline: 12,
  },
  optInput: { flex: 1, fontSize: 13, padding: 0 },
  row2: { gap: 8 },
  marks: { paddingBlock: 10 }, // .card padding 10/12
  hint: { marginTop: -6 }, // the Bloom hint sits under the question text
};

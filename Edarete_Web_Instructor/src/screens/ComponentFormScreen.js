import React, { useEffect, useState } from 'react';
import Stack from '@mui/material/Stack';
import Screen, { TopBar } from '../components/Screen';
import { Card, Item } from '../components/List';
import { Button, Field, TextField } from '../components/Controls';
import { ChoiceChips, Txt } from '../components/Tags';
import { Meter } from '../components/Stats';
import { useApi, useConfirmLeave, useForm } from '../hooks';
import { useCourse } from '../hooks/data/useCourses';
import { PATHS } from '../api/client';
import { callApi } from '../store';
import { KIND_CHIPS, chipOf, gradedFor, kindOf, nameForChip } from '../logic/forms/kinds';
import { POLICY_CHIPS, policyLabel, validateComponent } from '../logic/forms/component';
import { ofTotal, plural, trim2 } from '../logic/shared/numbers';
import { cloName } from '../logic/marking/clo';
import { useTheme } from '../theme';
import { useParams, useSearchParams } from 'react-router-dom';
import { useFinishForm, useGoBack } from '../hooks/ui/navigation';
import { paths } from '../routes';
import { showAlert } from '../ui/alert';
import Tappable from './Tappable';

// round(n): n to 2 decimals; n is the graded weightage total after this component
const round = n => Math.round(n * 100) / 100;

// capitalise('best 2 of 3') -> 'Best 2 of 3'
function capitalise(text) {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// formOf(c): the form's values for component c of useCourse's course.components:
//   { name, graded, weightage, policy, cloIds, color }
// No c = a new component: no name, graded, no weightage, every item counts ('N'), no CLOs,
// no colour (it uses the course's).
function formOf(c = {}) {
  let graded = true;
  if (c.graded !== null && c.graded !== undefined) graded = c.graded;
  let weightage = '';
  if (c.graded !== false && c.weightage !== null && c.weightage !== undefined) {
    weightage = String(c.weightage);
  }
  const cloIds = [];
  for (const id of c.cloIds || []) cloIds.push(Number(id));
  return {
    name: c.name || '',
    graded: graded,
    weightage: weightage,
    policy: c.policy || 'N',
    cloIds: cloIds,
    color: c.color || null,
  };
}

// formChanged(values, start): true when any field differs from the values the form opened with
function formChanged(values, start) {
  if (
    values.name !== start.name ||
    values.graded !== start.graded ||
    values.weightage !== start.weightage ||
    values.policy !== start.policy ||
    values.color !== start.color
  ) {
    return true;
  }
  // the CLO lists: same length and the same ids in the same order
  if (values.cloIds.length !== start.cloIds.length) return true;
  for (let i = 0; i < values.cloIds.length; i++) {
    if (values.cloIds[i] !== start.cloIds[i]) return true;
  }
  return false;
}

// G5 New / edit component: name, kind, graded, weightage, best-of policy, the CLOs it covers
// (optional, as on the web), a colour. A course total past 100% is a warning, never a block.
//   POST /teaching/component { course_id, name, graded, weightage, policy, color?, cloIds }
//   PUT /teaching/component/update { component_id, name, graded, weightage, policy, color?,
//     cloIds } (edit)   DELETE /teaching/component/delete?component_id (edit, no items)
//   There is no kind field: the NAME decides the kind on the server, so the Kind chips edit the
//   name (new only; an edit keeps its name's kind). policy is "N" | "N-k" (null when ungraded).
// route 'ComponentForm' (MODALS in App.js: a modal above the tabs)
// route.params
//   courseId        the course; required. Sent alone by the course actions sheet's "New
//                   component" row, and with componentId by the component sheet's "Edit component"
//   componentId     edit this component (loaded from useCourse's course.components): saves with
//                   PUT, locks Graded while it has items, offers Delete when it has none
// After saving or deleting it goes to the course in the current tab
// (openInTab). The chips are KIND_CHIPS and POLICY_CHIPS in logic/forms.js: edit them there.
export default function ComponentFormScreen() {
  const courseId = Number(useParams().courseId);
  const [search] = useSearchParams();
  const componentId = search.has('componentId') ? Number(search.get('componentId')) : undefined;
  const goBack = useGoBack();
  const finish = useFinishForm();
  const editing = componentId != null;
  const { colors } = useTheme();
  const head = useCourse(courseId);
  const clos = useApi(PATHS.clos, { course_id: courseId });
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const { values, setField, setValues } = useForm(formOf());
  // start: the values the form opened with (an edit: once its component has loaded)
  const [start, setStart] = useState(editing ? null : values);

  let components = [];
  if (head.course && head.course.components) {
    components = head.course.components;
  }
  // split the course's components into this one (an edit) and the rest
  let comp = null;
  const rest = [];
  for (const c of components) {
    if (editing && String(c.componentId) === String(componentId)) {
      if (!comp) comp = c;
    } else {
      rest.push(c);
    }
  }
  // an edit: once its component has loaded, fill the form with it
  useEffect(() => {
    if (comp && !start) {
      const f = formOf(comp);
      setStart(f);
      setValues(f);
    }
  }, [comp, start, setValues]);

  let cloList = [];
  if (clos.data && clos.data.clos) cloList = clos.data.clos;
  const gradedRest = rest.filter(c => c.graded);
  // the weightage the course's other graded components already take
  let others = 0;
  for (const c of gradedRest) others = others + (Number(c.weightage) || 0);
  // an edited component's items: Graded is fixed while it has any
  let items = 0;
  if (comp && comp.total) items = comp.total;
  const kind = kindOf(values.name);
  // fixedGraded: true or false when Graded cannot be changed, null when the user picks it
  let fixedGraded;
  if (items) {
    fixedGraded = comp.graded !== false; // it has items: keep what it is
  } else {
    fixedGraded = gradedFor(kind); // the name's kind decides (null = free choice)
  }
  let graded = values.graded;
  if (fixedGraded !== null && fixedGraded !== undefined) graded = fixedGraded;

  // check the values with the graded switch as it really is
  const checked = Object.assign({}, values); // a copy: the form state is not changed
  checked.graded = graded;
  const restNames = [];
  for (const c of rest) restNames.push(c.name);
  const errors = validateComponent(checked, { names: restNames });

  const own = graded ? Number(values.weightage) || 0 : 0;
  const after = round(others + own); // the course's graded total with this component
  const over = after > 100; // a warning only: saving is still allowed
  // the colour swatches: shades 4 to 7 of the course colour (head.scale holds its steps)
  const swatches = head.scale.slice(4, 8);

  // ask before leaving with unsaved changes
  let unsaved;
  if (editing) {
    unsaved = Boolean(start) && formChanged(values, start);
  } else {
    unsaved = Boolean(values.name.trim() || values.weightage);
  }
  let leaveMessage = 'This component is not added yet.';
  if (editing) leaveMessage = 'Your changes are not saved.';
  useConfirmLeave(unsaved && !saved, leaveMessage);

  // the weightage meter: the course's other graded components, then this one (red when it
  // pushes past 100%), then the empty rest
  const parts = [];
  for (const c of gradedRest) {
    parts.push({
      value: Number(c.weightage) || 0,
      color: head.shades.get(c.componentId) || head.accent,
    });
  }
  let ownColour = values.color || head.accent;
  if (over) ownColour = colors.error;
  parts.push({ value: own, color: ownColour });
  parts.push({ value: Math.max(0, 100 - after), color: 'transparent' });

  // pickKind(key): a Kind chip's key from KIND_CHIPS. It rewrites the name's kind word
  // ('custom' clears it) and sets graded: fixed by the kind, else on (Viva, Custom).
  const pickKind = key =>
    setValues(oldValues => {
      const next = Object.assign({}, oldValues); // a copy: state must not change in place
      next.name = nameForChip(oldValues.name, key);
      const kindGraded = gradedFor(kindOf(next.name));
      next.graded = kindGraded === null ? true : kindGraded;
      return next;
    });

  // send(request): one write (save or delete); once it is through, the effect below leaves
  const send = async request => {
    document.activeElement?.blur(); // close the keyboard before sending
    setBusy(true);
    try {
      await callApi(request);
      setSaved(true);
    } catch (e) {
      showAlert(editing ? 'Not saved' : 'Not added', e.message);
    } finally {
      setBusy(false);
    }
  };
  // "Add component" (POST) or "Save changes" (PUT)
  const save = () => {
    const body = {};
    if (editing) {
      body.component_id = Number(componentId);
    } else {
      body.course_id = Number(courseId);
    }
    body.name = values.name.trim();
    body.graded = graded;
    // an ungraded component has no weightage, policy or CLOs
    body.weightage = graded ? Number(values.weightage) : 0;
    body.policy = graded ? values.policy : null;
    if (values.color) body.color = values.color; // no colour = the course's
    body.cloIds = graded ? values.cloIds : [];

    if (editing) {
      send({ path: PATHS.componentUpdate, method: 'PUT', body: body });
    } else {
      send({ path: PATHS.component, method: 'POST', body: body });
    }
  };
  const remove = () =>
    showAlert('Delete component?', `${comp.name} has no items yet.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          send({
            path: PATHS.componentDelete,
            method: 'DELETE',
            query: { component_id: Number(componentId) },
          }),
      },
    ]);
  // once saved (and the leave guard is off), back to the course, which loads again
  useEffect(() => {
    if (saved)
      finish(tab => paths.course(tab, courseId));
  }, [saved, finish, courseId]);

  // the Graded switch's subtitle
  let gradedNote;
  if (items) {
    gradedNote = `Fixed while it has ${plural(items, 'item')}`;
  } else if (fixedGraded === null) {
    gradedNote = 'Counts toward the course result';
  } else if (fixedGraded) {
    gradedNote = 'Always graded, by its name';
  } else {
    gradedNote = 'Never graded, by its name';
  }

  const header = (
    <TopBar
      title={editing ? 'Edit component' : 'New component'}
      subtitle={head.code}
      onClose={goBack}
    />
  );
  const load = {
    data: head.data && clos.data,
    loading: head.loading || clos.loading,
    error: head.error || clos.error,
    reload: () => {
      head.reload();
      clos.reload();
    },
  };
  return (
    <Screen
      header={header}
      edges={['top', 'bottom']}
      load={load}
      testID="component-form"
    >
      <Field
        label="Name"
        required
        error={values.name.trim() ? errors.name : null}
      >
        <TextField
          placeholder="e.g. Quiz"
          value={values.name}
          onChangeText={value => setField('name', value)}
          returnKeyType="done"
          invalid={Boolean(values.name.trim() && errors.name)}
          testID="component-name"
        />
      </Field>

      {editing ? null : (
        <Field label="Kind" required>
          <ChoiceChips
            big
            options={KIND_CHIPS}
            value={chipOf(kind)}
            onChange={pickKind}
            testID="kind"
          />
        </Field>
      )}

      <Item
        inset
        title="Graded"
        toggle={{
          value: graded,
          onChange: value => setField('graded', value),
          disabled: fixedGraded !== null,
        }}
        testID="component-graded"
        subtitle={gradedNote}
      />

      {graded ? (
        <>
          <Field
            label="Weightage"
            required
            error={String(values.weightage).trim() ? errors.weightage : null}
          >
            <TextField
              placeholder="% of the course"
              value={values.weightage}
              onChangeText={value => setField('weightage', value)}
              keyboardType="decimal-pad"
              returnKeyType="done"
              invalid={Boolean(
                String(values.weightage).trim() && errors.weightage,
              )}
              testID="component-weightage"
            />
          </Field>
          <Card padding={12} style={styles.weights}>
            <Meter
              label="Course weightage"
              value={`${ofTotal(trim2(after), 100)}%`}
              valueColor={over ? colors.error : undefined}
              parts={parts}
            />
            {over ? (
              <Txt
                variant="live"
                color={colors.warning}
                testID="component-over"
              >
                Graded components would add up to {trim2(after)}%, more than
                100%. You can still save.
              </Txt>
            ) : null}
          </Card>
          <Field
            label="Which items count"
            live={`${capitalise(policyLabel(values.policy))}, for each student`}
          >
            <ChoiceChips
              big
              options={POLICY_CHIPS}
              value={values.policy}
              onChange={value => setField('policy', value)}
              testID="policy"
            />
          </Field>
          {cloList.length ? (
            <Field label="CLOs it covers">
              <ChoiceChips
                big
                multi
                check
                testID="clo"
                values={values.cloIds}
                onChange={value => setField('cloIds', value)}
                options={cloList.map(c => ({
                  key: Number(c.cloId),
                  label: cloName(c),
                }))}
              />
            </Field>
          ) : null}
        </>
      ) : null}

      <Field label="Colour">
        <Stack direction="row" style={styles.swatches}>
          {swatches.map(s => {
            const on = values.color === s;
            return (
              <Tappable
                key={s}
                onPress={() => setField('color', on ? null : s)}
                testID={`swatch-${s}`}
                sx={{ '&:active': { opacity: 0.85 } }}
                style={{ ...styles.ring, ...(on && { borderColor: colors.ink }) }}
              >
                <Stack style={{ ...styles.swatch, backgroundColor: s }} />
              </Tappable>
            );
          })}
          <Txt variant="live" style={styles.live}>
            A shade of the course colour
          </Txt>
        </Stack>
      </Field>

      <Button
        wide
        title={editing ? 'Save changes' : 'Add component'}
        onPress={save}
        loading={busy}
        disabled={Object.keys(errors).length > 0}
        testID="save-component"
      />
      {comp && !items ? (
        <Button
          title="Delete component"
          onPress={remove}
          disabled={busy}
          style={[styles.delete, { backgroundColor: colors.error }]}
          testID="delete-component"
        />
      ) : null}
    </Screen>
  );
}

const styles = {
  weights: { paddingBlock: 10 }, // .card padding 10/12
  // .swatch.sel: a 2px card-coloured gap,
  // then a 2px ink ring, outside the 26px swatch. The ring box
  // (border 2 + padding 2) adds 4 a side,
  // so gap 2 + margins keep the wireframe's 10 between swatches.
  swatches: {
    alignItems: 'center',
    gap: 2,
    marginLeft: -4,
  },
  ring: {
    borderWidth: 2,
    borderStyle: 'solid',
    borderColor: 'transparent',
    borderRadius: 7,
    padding: 2,
  },
  swatch: { width: 26, height: 26, borderRadius: 13 },
  live: { marginLeft: 4, flexShrink: 1 },
  delete: { alignSelf: 'center' },
};

import React, { useState } from 'react';
import Stack from '@mui/material/Stack';
import { Card, Item, List, Section } from '../components/List';
import { StateView } from '../components/Screen';
import { BottomSheet, Segmented } from '../components/Controls';
import { ColumnChart, Donut } from '../components/Charts';
import { Chip, IconTile, StatusChip, Txt } from '../components/Tags';
import { markedOf } from '../logic/course/status';
import { whenLabel } from '../logic/course/countdown';
import { kindIcon } from '../logic/shared/labels';
import { ofTotal, plural, trim2 } from '../logic/shared/numbers';
import { policyLabel } from '../logic/forms/component';

// The Course screen's Assessments segment (A2): the components with their weightages and
// items.

// VIEWS: the three views of the same components, in this order (the first is shown first)
const VIEWS = [
  { key: 'list', label: 'List' },
  { key: 'bands', label: 'Bands' },
  { key: 'donut', label: 'Donut' },
];

// The weightage chart's short labels ("Assignment" -> "Assign."): a name longer than
// 7 characters is cut to 6 plus a dot.
function shortName(name) {
  const text = String(name);
  if (text.length > 7) {
    return `${text.slice(0, 6)}.`;
  }
  return text;
}

// "8 items, all closed" / "2 items, 2 to grade" / "Nothing yet" / "1 item, not graded"
//   comp   one entry of c.components
function summaryOf(comp) {
  if (!comp.total) return 'Nothing yet';
  const items = plural(comp.total, 'item');
  if (!comp.graded) return `${items}, not graded`;
  if (comp.toGrade) return `${items}, ${comp.toGrade} to grade`;
  if (comp.closed === comp.total) return `${items}, all closed`;
  return `${items}, ${comp.closed} closed, ${comp.running} open, ${comp.toCome} to come`;
}

// A component's weightage as text: "25%", or "Ungraded".
function weightLabel(comp) {
  if (comp.graded) {
    return `${trim2(comp.weightage)}%`;
  }
  return 'Ungraded';
}

// ---------- A2 Assessments ----------
// Three views of the components: List (a row opens a sheet of its items, plus Edit component
// for whoever may), or the weightages as Bands (columns) or a Donut.
//   c                the course model (useCourse(courseId).course)
//   shades           Map(componentId -> colour) for each row's icon
//   now              the time the sheet's "when" labels are worked out from
//   canEdit          true when this user may edit components (shows Edit component)
//   onOpenItem       opens one item: onOpenItem(item)
//   onEditComponent  opens the component's form: onEditComponent(component)
export function ComponentsTab({
  c,
  shades,
  now,
  canEdit,
  onOpenItem,
  onEditComponent,
}) {
  const [view, setView] = useState('list'); // a VIEWS key
  const [picking, setPicking] = useState(null); // the component whose items are listed

  // the graded components with a weightage, and the biggest weightage (at least 1)
  const graded = [];
  let maxWeight = 1;
  for (const comp of c.components) {
    if (comp.graded && comp.weightage > 0) {
      graded.push(comp);
      if (comp.weightage > maxWeight) {
        maxWeight = comp.weightage;
      }
    }
  }

  // the items of the picked component (shown in the sheet)
  const pickedItems = [];
  let pickedName;
  if (picking) {
    pickedName = picking.name;
    for (const item of c.items) {
      if (item.componentId === picking.componentId) {
        pickedItems.push(item);
      }
    }
  }

  // What is shown under the heading: nothing yet, or the chosen view.
  let content;
  if (c.components.length === 0) {
    content = (
      <StateView
        empty
        card
        emptyIcon="grid-outline"
        emptyTitle="No components yet"
        emptyText={
          'Add one (a graded part and its weightage) with New component ' +
          'in the course actions.'
        }
      />
    );
  } else {
    let picture;
    if (view === 'bands') {
      const columns = graded.map(comp => ({
        label: shortName(comp.name),
        value: (100 * comp.weightage) / maxWeight,
        display: trim2(comp.weightage),
        color: shades.get(comp.componentId),
      }));
      picture = (
        <Card title="Component weightages">
          <ColumnChart axes height={110} rows={columns} />
        </Card>
      );
    } else if (view === 'donut') {
      const parts = graded.map(comp => ({
        value: comp.weightage,
        color: shades.get(comp.componentId),
      }));
      picture = (
        <Card title="Component weightages">
          <Donut
            parts={parts}
            value={`${Math.round(c.weightTotal)}%`}
            label="weight"
          />
        </Card>
      );
    } else {
      picture = (
        <List testID="components">
          {c.components.map(comp => (
            <ComponentRow
              key={comp.componentId}
              comp={comp}
              color={shades.get(comp.componentId)}
              onPress={
                comp.total || canEdit ? () => setPicking(comp) : undefined
              }
            />
          ))}
        </List>
      );
    }
    content = (
      <>
        <Section
          title="Components"
          right={
            <Segmented
              compact
              value={view}
              onChange={setView}
              options={VIEWS}
              testID="assess-view"
            />
          }
        />
        {picture}
      </>
    );
  }

  return (
    <>
      {content}

      <BottomSheet
        visible={Boolean(picking)}
        onClose={() => setPicking(null)}
        title={pickedName}
        testID="component-items"
      >
        <List>
          {pickedItems.map(item => (
            <ItemRow
              key={item.subComponentId}
              item={item}
              now={now}
              color={shades.get(item.componentId)}
              onPress={() => {
                setPicking(null);
                onOpenItem(item);
              }}
            />
          ))}
          {canEdit && picking ? (
            <Item
              testID="component-edit"
              left={<IconTile name="pencil-outline" />}
              title="Edit component"
              subtitle={`${weightLabel(picking)}, ${policyLabel(
                picking.policy,
              )}`}
              chevron
              onPress={() => {
                setPicking(null);
                onEditComponent(picking);
              }}
            />
          ) : null}
        </List>
      </BottomSheet>
    </>
  );
}

// One component in the List view: its name, summary, weightage and how many to grade.
//   comp     one entry of c.components;  color  its shade
//   onPress  opens its items sheet (undefined = not tappable)
function ComponentRow({ comp, color, onPress }) {
  return (
    <Item
      testID={`comp-${comp.componentId}`}
      title={comp.name}
      subtitle={summaryOf(comp)}
      left={<IconTile name={kindIcon(comp.kind)} color={color} />}
      onPress={onPress}
      end={
        <Stack direction="row" style={styles.end}>
          {comp.toGrade ? (
            <Chip tone="warn" label={String(comp.toGrade)} />
          ) : null}
          <Txt variant="small" style={styles.num}>
            {weightLabel(comp)}
          </Txt>
        </Stack>
      }
    />
  );
}

// One item in the component's sheet: when it is, how many are marked and its status.
//   item   one entry of c.items;  now  the time "when" is worked out from
//   color  its component's shade;  onPress  opens the item
function ItemRow({ item, now, color, onPress }) {
  const marked = markedOf(item);
  // the chip shows "mark" / "graded" when the item is in one of those buckets
  let status = item.status;
  if (item.bucket === 'mark' || item.bucket === 'graded') {
    status = item.bucket;
  }
  return (
    <Item
      testID={`item-${item.subComponentId}`}
      chevron
      left={<IconTile name={kindIcon(item.kind)} color={color} />}
      title={item.name}
      subtitle={`${whenLabel(item, now)}, ${ofTotal(
        marked.marked,
        marked.of,
      )} marked`}
      end={<StatusChip status={status} />}
      onPress={onPress}
    />
  );
}

const styles = {
  end: { alignItems: 'center', gap: 8 },
  num: { fontVariantNumeric: 'tabular-nums' },
};

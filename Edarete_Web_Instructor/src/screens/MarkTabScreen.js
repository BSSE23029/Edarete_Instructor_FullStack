import React, { useEffect, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  SectionList,
  StyleSheet,
  View,
} from '../native';
import Screen, { PageTitle, StateView } from '../components/Screen';
import { Item, ListRow, Section } from '../components/List';
import {
  BottomSheet,
  Button,
  Segmented,
  TextField,
} from '../components/Controls';
import Icon from '../components/Icon';
import { Chip, ChoiceChips, IconTile, Txt } from '../components/Tags';
import { useHome } from '../hooks/courses';
import { courseColors, shadesOf, useTheme } from '../theme';
import {
  formatPercent,
  kindIcon,
  ofTotal,
  plural,
  portalMs,
} from '../logic/format';
import {
  WORK,
  countdown,
  markedOf,
  whenLabel,
  workOf,
} from '../logic/teaching';

// The Mark tab (A6): every graded item across my courses, filtered, in one section per course.
// One Segmented row picks the work group (To grade / Open / Upcoming / Marked / Missed:
// every item sits in exactly one, so the counts add up to all of them). A "Filters" button
// opens a sheet with kind and course, and every filter that is on shows as a small chip with
// an x under the switch. Each option counts what matches with the OTHER filters applied; one
// with 0 matches can't be picked.
// A row to grade opens quick marking (A3); any other row opens the item (B1).
// Data: GET /teaching/home.

// KINDS: the kind chips, in this order; a kind only shows when some item has it.
const KINDS = [
  'quiz',
  'lab',
  'assignment',
  'mid',
  'final',
  'project',
  'viva',
  'other',
];

// capitalise: a kind key -> the chip label ('quiz' -> 'Quiz')
function capitalise(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// endMs: when an item closes, as a number for sorting (no end date = last)
function endMs(item) {
  const ms = portalMs(item.endTime);
  if (ms == null) {
    return Infinity;
  }
  return ms;
}

// shadeTable: { [componentId]: colour } for every component of every course
function shadeTable(courses, dark) {
  const table = {};
  for (const c of courses) {
    // shadesOf gives a Map componentId -> colour; copy each pair into the table
    shadesOf(c, dark).forEach((colour, componentId) => {
      table[componentId] = colour;
    });
  }
  return table;
}

// route.params (all optional; none = To grade, all kinds, all courses).
// Every new params object resets all three filters (see the effect below).
//   status     the work group, a WORK key (logic/teaching): 'to_grade' (default) | 'open' |
//              'upcoming' | 'marked' | 'none'
//   courseId   one course's chip; left out = 'all'
//   kind       one kind from KINDS; left out = 'all'
export default function MarkTabScreen({ route, navigation }) {
  const { colors, dark } = useTheme();
  const load = useHome();
  const home = load.home;
  // the filters before any link: change 'to_grade' here (and in the effect) to open on another chip
  const [status, setStatus] = useState('to_grade');
  const [kind, setKind] = useState('all');
  const [course, setCourse] = useState('all');
  const [q, setQ] = useState('');
  const [sheet, setSheet] = useState(false); // the Filters sheet is open

  useEffect(() => {
    // a link sets ALL three filters: one it leaves out goes back to its default,
    // so a Home ring or row does not keep the course/kind of an earlier link
    const p = route.params;
    if (!p) {
      return;
    }
    setStatus(p.status || 'to_grade');
    setCourse(p.courseId ? String(p.courseId) : 'all');
    setKind(p.kind || 'all');
  }, [route.params]);

  let courses = [];
  let items = [];
  if (home) {
    courses = home.courses || [];
    items = (home.items || []).filter(a => a.graded !== false);
  }
  const shade = shadeTable(courses, dark); // the component shade of every item
  const text = q.trim().toLowerCase();

  // ---------- the filters ----------

  // matchesFilters: does this item pass every filter and the search?
  //   ignoreFilter  'status' | 'kind' | 'course' leaves that one filter out; null checks them all.
  // Why leave one out? Each chip's count is computed with every OTHER filter applied:
  // e.g. the "Quiz" chip shows how many quizzes match the status and course picked now,
  // whatever kind is picked.
  function matchesFilters(item, ignoreFilter) {
    if (ignoreFilter !== 'status' && workOf(item) !== status) {
      return false;
    }
    if (ignoreFilter !== 'kind' && kind !== 'all' && item.kind !== kind) {
      return false;
    }
    if (
      ignoreFilter !== 'course' &&
      course !== 'all' &&
      String(item.courseId) !== course
    ) {
      return false;
    }
    if (text) {
      const words = `${item.name} ${item.courseCode} ${item.kind}`;
      if (!words.toLowerCase().includes(text)) {
        return false;
      }
    }
    return true;
  }

  // countForChip: how many items pass every OTHER filter (ignoring `ignoreFilter`)
  // and also match this one chip (`chipMatches`)
  function countForChip(ignoreFilter, chipMatches) {
    let n = 0;
    for (const item of items) {
      if (matchesFilters(item, ignoreFilter) && chipMatches(item)) {
        n = n + 1;
      }
    }
    return n;
  }

  // the list: the items that pass every filter, soonest to close first
  const rows = items
    .filter(item => matchesFilters(item, null))
    .sort((x, y) => endMs(x) - endMs(y));

  // open: a row waiting to be marked (bucket 'mark') opens Marks, any other opens Item
  function open(item) {
    let screenName = 'Item';
    if (item.bucket === 'mark') {
      screenName = 'Marks';
    }
    navigation.navigate(screenName, {
      courseId: item.courseId,
      subComponentId: item.subComponentId,
      title: item.name,
    });
  }

  // L5 / L7: SectionList - the matching items grouped under their course; the course header
  // sticks while its items scroll. Sections are [{ key, title, data }], one per course.
  const sections = [];
  for (const c of courses) {
    const data = rows.filter(item => item.courseId === c.courseId);
    if (data.length) {
      sections.push({
        key: String(c.courseId),
        title: c.courseCode,
        data: data,
      });
    }
  }

  // renderItem: one row: the item in its component shade, when it closes, how much is marked
  function renderItem({ item, index, section }) {
    const done = item.bucket === 'graded';
    let when = whenLabel(item, home.now);
    if (item.status !== 'closed') {
      when = countdown(item, home.now) || when;
    }
    let subtitle = when;
    if (done && item.avgPercent != null) {
      subtitle = `${when}, average ${formatPercent(item.avgPercent, {
        decimals: 0,
      })}`;
    }
    let chip = null;
    if (item.bucket === 'mark') {
      chip = <Chip tone="warn" label="To grade" />;
    } else if (done) {
      chip = <Chip tone="good" label="Marked" />;
    }
    const progress = markedOf(item);
    return (
      <ListRow index={index} count={section.data.length}>
        <Item
          testID={`row-${item.subComponentId}`}
          onPress={() => open(item)}
          left={
            <IconTile
              name={kindIcon(item.kind)}
              color={shade[item.componentId]}
            />
          }
          title={item.name}
          subtitle={subtitle}
          end={
            <View style={styles.end}>
              {chip}
              <Txt variant="small" style={styles.count}>
                {ofTotal(progress.marked, progress.of)}
              </Txt>
            </View>
          }
        />
      </ListRow>
    );
  }

  // renderSectionHeader: the sticky course header, on the page colour so rows scroll under it
  function renderSectionHeader({ section }) {
    return (
      <View style={[styles.head, { backgroundColor: colors.page }]}>
        <Section
          title={section.title}
          note={plural(section.data.length, 'item')}
        />
      </View>
    );
  }

  if (!home) {
    return <Screen load={load} testID="mark-tab" />;
  }

  // ---------- the filter options, each with its count ----------

  // the switch: each work group with its count
  const statusOpts = [];
  for (const w of WORK) {
    statusOpts.push({
      key: w.key,
      label: w.label,
      count: countForChip('status', item => workOf(item) === w.key),
    });
  }

  // kind chips in the component shade (no "All kinds" chip; tap the picked one again to
  // clear it). A kind is only offered when some item has it.
  const kindOpts = [];
  for (const k of KINDS) {
    const firstOfKind = items.find(item => item.kind === k);
    if (firstOfKind) {
      kindOpts.push({
        key: k,
        label: capitalise(k),
        color: shade[firstOfKind.componentId],
        dot: true,
        count: countForChip('kind', item => item.kind === k),
      });
    }
  }

  // course chips: "All courses" then one per course
  const courseOpts = [{ key: 'all', label: 'All courses' }];
  for (const c of courses) {
    courseOpts.push({
      key: String(c.courseId),
      label: c.courseCode,
      color: courseColors(c.courseId, dark, c.color).accent,
      count: countForChip('course', item => item.courseId === c.courseId),
    });
  }

  // the filters that are on besides the status switch: a chip each, tap to take it off
  //   label  what the chip says; clear  what tapping it does
  const active = [];
  if (kind !== 'all') {
    active.push({
      key: 'kind',
      label: capitalise(kind),
      clear: () => setKind('all'),
    });
  }
  if (course !== 'all') {
    let courseLabel = course;
    const option = courseOpts.find(o => o.key === course);
    if (option && option.label) {
      courseLabel = option.label;
    }
    active.push({
      key: 'course',
      label: courseLabel,
      clear: () => setCourse('all'),
    });
  }

  // the Filters button is filled in while any filter is on
  let filtersBackground = colors.fill;
  let filtersInk = colors.primary;
  let filtersLabel = 'Filters';
  if (active.length) {
    filtersBackground = colors.primary;
    filtersInk = colors.onPrimary;
    filtersLabel = `Filters ${active.length}`;
  }

  const top = (
    <View style={styles.top}>
      <PageTitle
        title="Mark"
        right={
          <Pressable
            onPress={() => setSheet(true)}
            style={({ pressed }) => [
              styles.filters,
              { backgroundColor: filtersBackground },
              pressed && styles.pressed,
            ]}
            testID="mark-filters"
          >
            <Icon name="options-outline" size={16} color={filtersInk} />
            <Txt variant="small" bold color={filtersInk}>
              {filtersLabel}
            </Txt>
          </Pressable>
        }
      />
      <TextField
        search
        placeholder="Search by name, course or kind"
        value={q}
        onChangeText={setQ}
        autoCorrect={false}
        testID="mark-search"
      />
      <Segmented
        options={statusOpts}
        value={status}
        onChange={setStatus}
        size={11}
        testID="f-status"
      />
      {active.length ? (
        <View style={styles.activeRow}>
          {active.map(f => (
            <Chip
              key={f.key}
              icon="close"
              label={f.label}
              onPress={f.clear}
              testID={`f-clear-${f.key}`}
            />
          ))}
        </View>
      ) : null}
    </View>
  );

  // the Filters sheet: kind and course, each counting what matches with the others
  const filtersSheet = (
    <BottomSheet
      visible={sheet}
      onClose={() => setSheet(false)}
      title="Filters"
      testID="mark-filters-sheet"
    >
      <View style={styles.sheet}>
        {kindOpts.length ? (
          <>
            <Section title="Kind" />
            <ChoiceChips
              options={kindOpts}
              value={kind}
              onChange={k => setKind(k === kind ? 'all' : k)}
              testID="f-kind"
            />
          </>
        ) : null}
        {courseOpts.length > 2 ? (
          <>
            <Section title="Course" />
            <ChoiceChips
              options={courseOpts}
              value={course}
              onChange={setCourse}
              testID="f-course"
            />
          </>
        ) : null}
        <Button
          wide
          title={`Show ${plural(rows.length, 'item')}`}
          onPress={() => setSheet(false)}
          testID="mark-filters-done"
        />
      </View>
    </BottomSheet>
  );

  return (
    <Screen scroll={false} testID="mark-tab">
      <SectionList
        testID="mark-list"
        sections={sections}
        // a compound key: an item id is unique only within the server, so add the course
        keyExtractor={item => `${item.courseId}-${item.subComponentId}`}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        stickySectionHeadersEnabled
        ListHeaderComponent={top}
        ListEmptyComponent={
          <StateView
            empty
            card
            emptyTitle="No assessments match"
            emptyText="Try another filter."
          />
        }
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        initialNumToRender={12}
        maxToRenderPerBatch={10}
        windowSize={7}
        refreshControl={
          <RefreshControl
            refreshing={Boolean(load.refreshing)}
            onRefresh={load.reload}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      />
      {filtersSheet}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingBottom: 20 },
  top: { gap: 12, paddingTop: 4, paddingBottom: 4 },
  pressed: { opacity: 0.7 },
  activeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  filters: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  sheet: { gap: 10, paddingBottom: 8 },
  head: { paddingTop: 14, paddingBottom: 8 },
  end: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  count: { fontVariant: ['tabular-nums'] },
});

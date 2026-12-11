import React, { useState } from 'react';
import ButtonBase from '@mui/material/ButtonBase';
import LinearProgress from '@mui/material/LinearProgress';
import MuiList from '@mui/material/List';
import ListSubheader from '@mui/material/ListSubheader';
import Stack from '@mui/material/Stack';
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
import { useHome } from '../hooks/data/useCourses';
import { courseColors, shadesOf, useTheme } from '../theme';
import { formatPercent, ofTotal, plural } from '../logic/shared/numbers';
import { kindIcon } from '../logic/shared/labels';
import { portalMs } from '../logic/shared/portalTime';
import { WORK, markedOf, workOf } from '../logic/course/status';
import { countdown, whenLabel } from '../logic/course/countdown';
import { usePullToRefresh } from '../ui/usePullToRefresh';
import { focusRing, hoverVeil } from '../components/style';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { paths, tabOf } from '../routes';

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

// URL query (all optional; none = To grade, all kinds, all courses):
//   status     the work group, a WORK key (logic/course/status): 'to_grade' (default) | 'open' |
//              'upcoming' | 'marked' | 'none'
//   courseId   one course's chip; left out = 'all'
//   kind       one kind from KINDS; left out = 'all'
export default function MarkTabScreen() {
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const [search, setSearch] = useSearchParams();
  const { colors, dark } = useTheme();
  const load = useHome();
  const home = load.home;
  // the three filters are in the URL (?status&courseId&kind), so links and Back keep them
  const status = search.get('status') || 'to_grade'; // change here to open on another chip
  const kind = search.get('kind') || 'all';
  const course = search.get('courseId') || 'all';
  // set one filter; its default is left out of the URL
  const setFilter = (name, value, fallback) => {
    const next = new URLSearchParams(search);
    if (value === fallback) next.delete(name);
    else next.set(name, value);
    setSearch(next, { replace: true, state });
  };
  const setStatus = value => setFilter('status', value, 'to_grade');
  const setKind = value => setFilter('kind', value, 'all');
  const setCourse = value => setFilter('courseId', value, 'all');
  const [q, setQ] = useState('');
  const [sheet, setSheet] = useState(false); // the Filters sheet is open
  const refreshing = Boolean(load.refreshing);
  const pullHandlers = usePullToRefresh(load.reload, refreshing);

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
    let pathFor = paths.item;
    if (item.bucket === 'mark') {
      pathFor = paths.marks;
    }
    navigate(pathFor(tabOf(pathname), item.courseId, item.subComponentId), {
      state: { title: item.name },
    });
  }

  // the matching items grouped under their course; the course header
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
  function renderItem(item, index, count) {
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
      <ListRow
        // a compound key: an item id is unique only within the server, so add the course
        key={`${item.courseId}-${item.subComponentId}`}
        index={index}
        count={count}
      >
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
            <Stack direction="row" style={styles.end}>
              {chip}
              <Txt variant="small" style={styles.count}>
                {ofTotal(progress.marked, progress.of)}
              </Txt>
            </Stack>
          }
        />
      </ListRow>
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
    <Stack style={styles.top}>
      <PageTitle
        title="Mark"
        right={
          <ButtonBase
            onClick={() => setSheet(true)}
            sx={{ '&:active': { opacity: 0.7 }, ...hoverVeil, ...focusRing }}
            style={{ ...styles.filters, backgroundColor: filtersBackground }}
            data-testid="mark-filters"
          >
            <Icon name="options-outline" size={16} color={filtersInk} />
            <Txt variant="small" bold color={filtersInk}>
              {filtersLabel}
            </Txt>
          </ButtonBase>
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
        <Stack direction="row" style={styles.activeRow}>
          {active.map(f => (
            <Chip
              key={f.key}
              icon="close"
              label={f.label}
              onPress={f.clear}
              testID={`f-clear-${f.key}`}
            />
          ))}
        </Stack>
      ) : null}
    </Stack>
  );

  // the Filters sheet: kind and course, each counting what matches with the others
  const filtersSheet = (
    <BottomSheet
      visible={sheet}
      onClose={() => setSheet(false)}
      title="Filters"
      testID="mark-filters-sheet"
    >
      <Stack style={styles.sheet}>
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
      </Stack>
    </BottomSheet>
  );

  return (
    <Screen scroll={false} testID="mark-tab">
      <Stack {...pullHandlers} style={styles.scroll}>
        {refreshing ? <LinearProgress sx={{ height: '3px', flexShrink: 0 }} /> : null}
        <Stack style={styles.content} data-testid="mark-list">
          {top}
          {sections.length ? (
            <MuiList disablePadding subheader={<li />} sx={{ flexShrink: 0 }}>
              {sections.map(section => (
                <li key={section.key}>
                  <ul style={styles.group}>
                    {/* the course header sticks while its items scroll under it */}
                    <ListSubheader
                      disableGutters
                      sx={{ bgcolor: 'background.default', lineHeight: 'normal' }}
                      style={styles.head}
                    >
                      <Section
                        title={section.title}
                        note={plural(section.data.length, 'item')}
                      />
                    </ListSubheader>
                    {section.data.map((item, index) =>
                      renderItem(item, index, section.data.length),
                    )}
                  </ul>
                </li>
              ))}
            </MuiList>
          ) : (
            <StateView
              empty
              card
              emptyTitle="No assessments match"
              emptyText="Try another filter."
            />
          )}
        </Stack>
      </Stack>
      {filtersSheet}
    </Screen>
  );
}

const styles = {
  scroll: { flex: '1 1 0%', minHeight: 0, overflowY: 'auto', scrollbarWidth: 'none' },
  content: { paddingInline: 16, paddingBottom: 20 },
  top: { gap: 12, paddingTop: 4, paddingBottom: 4 },
  activeRow: { flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  filters: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    paddingBlock: 6,
    paddingInline: 12,
    borderRadius: 999,
  },
  sheet: { gap: 10, paddingBottom: 8 },
  group: { margin: 0, padding: 0, listStyle: 'none' },
  head: { paddingTop: 14, paddingBottom: 8 },
  end: { alignItems: 'center', gap: 8 },
  count: { fontVariantNumeric: 'tabular-nums' },
};

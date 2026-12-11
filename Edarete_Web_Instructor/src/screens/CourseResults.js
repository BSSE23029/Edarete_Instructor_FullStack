import React, { useState } from 'react';
import { shareText } from '../ui/web';
import { StateView } from '../components/Screen';
import { Card, Section } from '../components/List';
import { Segmented } from '../components/Controls';
import { Txt } from '../components/Tags';
import { ClassHistogram, SpreadRow } from '../components/Charts';
import { formatPercent } from '../logic/shared/numbers';
import { share, summary } from '../logic/stats/summary';
import { GradesView } from './CourseGrades';

// The Course screen's Results segment (F3): every result of the course, in ONE place.
//   GET /teaching/report/class -> overall[], assessments[] (box-plot figures)
// The server does the maths; this view only draws it. Two groupings of the same results:
//   Items   the class result (Bands | Spread), then each component's items as rows
//           (a row opens the item's own screen)
//   Grades  the grading preview and publish (CourseGrades)

// PASS: the pass mark in %: the dashed line, the faint bands, amber vs red and the pass rate
const PASS = 50;
// GROUPS: the grouping switch, in this order; the first is shown first
const GROUPS = [
  { key: 'assessment', label: 'Items' },
  { key: 'grades', label: 'Grades' },
];

// A student's rank for sorting; a student with no rank yet goes last.
function rankForSorting(student) {
  if (student.rank === null || student.rank === undefined) {
    return 1e9;
  }
  return student.rank;
}

// Sort order for the class list: best rank first.
function byRank(a, b) {
  return rankForSorting(a) - rankForSorting(b);
}

// One line of the shared list: "1. Ali Khan (FA21-BSE-001): 87.5%"
function resultLine(student) {
  let rank = student.rank;
  if (rank === null || rank === undefined) {
    rank = '-';
  }
  const name = student.name || 'Unnamed student';
  let regNo = '';
  if (student.regNo) {
    regNo = ` (${student.regNo})`;
  }
  const percent = formatPercent(student.percent, { decimals: 1 });
  return `${rank}. ${name}${regNo}: ${percent}`;
}

// Shares the ranked class as plain text through the browser's share sheet (the band's share
// icon on the Results segment).
//   code     the course code
//   overall  report.data.overall: [{ rank, name, regNo, percent }]
export function shareResults(code, overall) {
  const sorted = overall.slice().sort(byRank); // a sorted copy; the report is left alone
  const lines = [`${code} results`];
  for (const student of sorted) {
    lines.push(resultLine(student));
  }
  return shareText({
    title: `${code} results`,
    message: lines.join('\n'),
  }).catch(() => {});
}

// Props (CourseScreen is the only caller)
//   courseId    the course (Grades asks for its own preview)
//   report      CourseScreen's useApi(PATHS.classReport) while this segment is shown
//   accent      the course colour;  shades  Map(componentId -> colour)
//   onOpenItem  opens one item: onOpenItem(item)
export function ResultsTab({ courseId, report, accent, shades, onOpenItem }) {
  const [group, setGroup] = useState('assessment');

  // "Class of 40" once the report has come
  let title = 'Results';
  if (report.data && report.data.overall && report.data.overall.length) {
    title = `Class of ${report.data.overall.length}`;
  }

  let content;
  if (group === 'grades') {
    content = <GradesView courseId={courseId} accent={accent} />;
  } else if (!report.data) {
    content = (
      <StateView
        loading={report.loading}
        error={report.error}
        onRetry={report.reload}
      />
    );
  } else {
    content = (
      <ByAssessment
        data={report.data}
        accent={accent}
        shades={shades}
        onOpenItem={onOpenItem}
      />
    );
  }

  return (
    <>
      <Section
        title={title}
        right={
          <Segmented
            compact
            options={GROUPS}
            value={group}
            onChange={setGroup}
            testID="results-group"
          />
        }
      />
      {content}
    </>
  );
}

// The component names of the items, each once, in the report's order.
function componentNamesOf(items) {
  const names = [];
  for (const item of items) {
    if (!names.includes(item.componentName)) {
      names.push(item.componentName);
    }
  }
  return names;
}

// By assessment: the class result in one card, two different pictures of it - Bands (how many
// students in each 10% band) or Spread (the class as one box plot against the pass line) -
// then one card per component whose items are spread rows.
//   data    report.data;  accent, shades, onOpenItem  as ResultsTab
function ByAssessment({ data, accent, shades, onOpenItem }) {
  const [mode, setMode] = useState('bands'); // 'bands' | 'spread'

  // every student's overall percent (students with none are left out)
  const values = [];
  let passed = 0;
  for (const student of data.overall || []) {
    if (student.percent !== null && student.percent !== undefined) {
      values.push(student.percent);
      if (student.percent >= PASS) {
        passed = passed + 1;
      }
    }
  }
  const stats = summary(values); // null when there are no values
  let passRate = null;
  if (values.length) {
    passRate = share(passed, values.length);
  }

  // the marked items, grouped by component in the report's order
  const marked = [];
  for (const item of data.assessments || []) {
    if (item.marked > 0) {
      marked.push(item);
    }
  }
  const componentNames = componentNamesOf(marked);

  let picture;
  if (!stats) {
    picture = <StateView empty emptyText="No marks released yet." />;
  } else if (mode === 'bands') {
    picture = <ClassHistogram values={values} color={accent} pass={PASS} />;
  } else {
    picture = (
      <SpreadRow label="Class" stats={stats} color={accent} pass={PASS} />
    );
  }

  let componentCards;
  if (componentNames.length) {
    componentCards = componentNames.map(name => (
      <Card key={name} title={name} sub="Box: middle half, line: median">
        {marked
          .filter(item => item.componentName === name)
          .map(item => (
            <SpreadRow
              key={item.subComponentId}
              label={item.name}
              color={shades.get(item.componentId) || accent}
              pass={PASS}
              stats={{
                min: item.min,
                q1: item.q1,
                median: item.median,
                q3: item.q3,
                max: item.max,
                mean: item.avg,
              }}
              onPress={() => onOpenItem(item)}
            />
          ))}
      </Card>
    ));
  } else {
    componentCards = (
      <StateView empty card emptyText="No assessment has marks yet." />
    );
  }

  return (
    <>
      <Card
        title="Class result"
        sub={`faint: under ${PASS}% pass`}
        right={
          <Segmented
            compact
            value={mode}
            onChange={setMode}
            testID="result-mode"
            options={[
              { key: 'bands', label: 'Bands' },
              { key: 'spread', label: 'Spread' },
            ]}
          />
        }
      >
        {picture}
        {stats ? (
          <Txt variant="small">{`Mean ${formatPercent(stats.mean, {
            decimals: 0,
          })}, ${formatPercent(passRate, { decimals: 0 })} pass`}</Txt>
        ) : null}
      </Card>

      {componentCards}
    </>
  );
}

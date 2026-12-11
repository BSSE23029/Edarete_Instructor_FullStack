import React, { useEffect, useState } from 'react';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import { showAlert } from '../ui/alert';
import { useSelector } from 'react-redux';
import { StateView } from '../components/Screen';
import { Card, Item, List } from '../components/List';
import {
  BottomSheet,
  Button,
  ButtonRow,
  Segmented,
} from '../components/Controls';
import { ColumnChart } from '../components/Charts';
import { Txt } from '../components/Tags';
import { PATHS } from '../api/client';
import { callApi, isAssistant, selectCan } from '../store';
import { formatPercent, plural } from '../logic/shared/numbers';

// The Results segment's Grades grouping (E1-E2): the server grades the class.
//   POST /course/grading/preview { course_id, policies } -> both schemes in one reply: cohort,
//     cutoffs, distribution, students[].grades, checksums. Nothing is saved by the preview.
//
// Publishing (instructor only) happens in four named steps:
//   1. startPublish    a dry run: the server says what WOULD change, shown in a sheet
//   2. confirmPublish  the sheet's Publish button asks "Publish grades?"
//   3. publishForReal  the real publish; the reply carries a `revert` to undo it
//   4. undoPublish     sends that `revert` back (POST /obe/course/grading/revert)

// SCHEMES: the scheme switch, in this order; each is one policy of the preview request
const SCHEMES = [
  { key: 'absolute', label: 'Absolute' },
  { key: 'relative_sigma', label: 'Relative' },
];
const POLICIES = SCHEMES.map(s => ({ key: s.key, scheme: s.key }));
// MODES: the two pictures of the grade distribution
const MODES = [
  { key: 'bars', label: 'Bars' },
  { key: 'table', label: 'Table' },
];

// The value, or the fallback when the value is null or undefined.
function valueOr(value, fallback) {
  if (value === null || value === undefined) {
    return fallback;
  }
  return value;
}

// The entry for one scheme in a per-scheme object such as data.cutoffs, or undefined.
function forScheme(perScheme, scheme) {
  if (!perScheme) {
    return undefined;
  }
  return perScheme[scheme];
}

// The label of a SCHEMES key ("Absolute" / "Relative").
function schemeLabel(key) {
  for (const s of SCHEMES) {
    if (s.key === key) {
      return s.label;
    }
  }
  return undefined;
}

// Props (ResultsTab is the only caller)
//   courseId   the course;  accent  the course colour (the bars)
// The student rows only show the letter: a student's own page opens from the Students tab.
export function GradesView({ courseId, accent }) {
  const canPublish = useSelector(
    s => !isAssistant(s.auth.role) && selectCan(s, 'publish_obe_grades'),
  );
  const [scheme, setScheme] = useState('absolute');
  const [load, setLoad] = useState({ data: null, error: null }); // the preview
  const [retryCount, setRetryCount] = useState(0); // "Try again" adds one, which loads again
  const [dryRun, setDryRun] = useState(null); // the dry run's reply while its sheet is open
  const [published, setPublished] = useState(null); // { label, revert } after a real publish
  const [busy, setBusy] = useState(false);

  // Load the preview when the view opens, when the course changes, and on "Try again".
  useEffect(() => {
    // If the view closes before the reply comes, the reply is ignored (a closed view must
    // not set state).
    let isStillShown = true;
    setLoad({ data: null, error: null });
    callApi({
      path: PATHS.gradingPreview,
      method: 'POST',
      body: { course_id: Number(courseId), policies: POLICIES },
    })
      .then(reply => {
        if (isStillShown) {
          setLoad({ data: reply.data, error: null });
        }
      })
      .catch(e => {
        if (isStillShown) {
          setLoad({ data: null, error: e.message });
        }
      });
    return () => {
      isStillShown = false;
    };
  }, [courseId, retryCount]);

  const data = load.data;
  if (!data) {
    return (
      <StateView
        loading={!load.error}
        error={load.error}
        onRetry={() => setRetryCount(count => count + 1)}
      />
    );
  }
  const students = data.students || [];
  if (!students.length) {
    return (
      <StateView
        empty
        card
        emptyText="No results to grade yet: release marks first."
      />
    );
  }
  const label = schemeLabel(scheme);

  // Sends one publish request. dryRun true = only report what would change.
  function requestPublish(isDryRun) {
    return callApi({
      path: PATHS.gradingPublish,
      method: 'POST',
      body: {
        course_id: Number(courseId),
        scheme: scheme,
        params: {},
        checksum: forScheme(data.checksums, scheme),
        dryRun: isDryRun,
      },
    });
  }

  // Step 1: the dry run. Its reply opens the sheet listing each grade change.
  async function startPublish() {
    setBusy(true);
    try {
      const reply = await requestPublish(true);
      setDryRun(reply.data);
    } catch (e) {
      showAlert('Not published', e.message);
    } finally {
      setBusy(false);
    }
  }

  // how many grades the publish would write (shown in the sheet and the question)
  let count = 0;
  if (dryRun) {
    if (dryRun.wouldWrite !== null && dryRun.wouldWrite !== undefined) {
      count = dryRun.wouldWrite;
    } else {
      count = (dryRun.diff || []).length;
    }
  }

  // Step 2: ask before publishing for real.
  function confirmPublish() {
    showAlert(
      'Publish grades?',
      `${plural(count, 'student')} get their ${label} grade.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Publish',
          style: 'destructive',
          onPress: () => publishForReal(),
        },
      ],
    );
  }

  // Step 3: the real publish. The sheet closes and "Published" with Undo appears.
  async function publishForReal() {
    setBusy(true);
    try {
      const reply = await requestPublish(false);
      setDryRun(null);
      let revert;
      if (reply.data) {
        revert = reply.data.revert;
      }
      setPublished({ label: label, revert: revert });
    } catch (e) {
      showAlert('Not published', e.message);
    } finally {
      setBusy(false);
    }
  }

  // Step 4: undo the publish with the revert the server gave us.
  async function undoPublish() {
    setBusy(true);
    try {
      await callApi({
        path: PATHS.gradingRevert,
        method: 'POST',
        body: published.revert,
      });
      setPublished(null);
    } catch (e) {
      showAlert('Not undone', e.message);
    } finally {
      setBusy(false);
    }
  }

  // "40 students, mean 62.5%, σ 12.1"
  const cohort = data.cohort || {};
  const studentCount = valueOr(cohort.n, students.length);
  const mean = valueOr(cohort.meanDisplay, formatPercent(cohort.mean));
  const sigma = valueOr(cohort.sigmaDisplay, valueOr(cohort.sigma, '–'));
  const cohortLine = `${plural(
    studentCount,
    'student',
  )}, mean ${mean}, σ ${sigma}`;

  // The publish button is disabled while the server lists reasons it cannot be published.
  const blockers = forScheme(data.publishBlockers, scheme);
  const isBlocked = Boolean(blockers && blockers.length);

  // Under the scheme switch: "Published" with Undo, the Publish button, or nothing.
  let publishArea = null;
  if (published) {
    publishArea = (
      <Stack direction="row" style={styles.row}>
        <Txt bold testID="grades-published">
          {`Published (${published.label})`}
        </Txt>
        <Button
          title="Undo"
          variant="outline"
          loading={busy}
          onPress={undoPublish}
          testID="grades-undo"
        />
      </Stack>
    );
  } else if (canPublish) {
    publishArea = (
      <Button
        title="Publish grades"
        icon="cloud-upload-outline"
        style={styles.inset}
        loading={busy}
        disabled={isBlocked}
        onPress={startPublish}
        testID="grades-publish"
      />
    );
  }

  let diff = [];
  if (dryRun && dryRun.diff) {
    diff = dryRun.diff;
  }

  return (
    <>
      <Card
        title="Scheme"
        sub={cohortLine}
        right={
          <Segmented
            compact
            options={SCHEMES}
            value={scheme}
            onChange={setScheme}
            testID="grades-scheme"
          />
        }
      >
        {publishArea}
      </Card>

      <Distribution data={data} scheme={scheme} accent={accent} />

      <List testID="grades-students">
        {students.map(s => (
          <StudentRow key={s.enrollmentId} student={s} scheme={scheme} />
        ))}
      </List>

      <BottomSheet
        visible={Boolean(dryRun)}
        onClose={() => setDryRun(null)}
        title={`Publish ${label} grades`}
        testID="grades-sheet"
      >
        <List>
          {diff.map(change => (
            <Item
              key={change.enrollmentId}
              testID={`diff-${change.enrollmentId}`}
              title={change.name || 'Unnamed student'}
              end={gradeChangeText(change)}
            />
          ))}
        </List>
        <ButtonRow>
          <Button
            title="Cancel"
            variant="outline"
            onPress={() => setDryRun(null)}
            pair
            testID="grades-cancel"
          />
          <Button
            title={`Publish ${plural(count, 'grade')}`}
            loading={busy}
            onPress={confirmPublish}
            pair
            testID="grades-confirm"
          />
        </ButtonRow>
      </BottomSheet>
    </>
  );
}

// One grade change in the dry-run sheet: "B → A-" ("—" for no grade).
function gradeChangeText(change) {
  const before = valueOr(change.beforeDisplay, valueOr(change.before, '—'));
  const after = valueOr(change.afterDisplay, valueOr(change.after, '—'));
  return `${before} → ${after}`;
}

// One student and their letter grade in the picked scheme.
//   student  one entry of data.students;  scheme  the picked SCHEMES key
function StudentRow({ student, scheme }) {
  // "FA21-BSE-001, 78.5%" (missing parts left out)
  const parts = [];
  if (student.regNum) {
    parts.push(student.regNum);
  }
  if (student.percentDisplay) {
    parts.push(student.percentDisplay);
  }
  const grade = valueOr(forScheme(student.grades, scheme), '–');
  return (
    <Item
      testID={`grade-${student.enrollmentId}`}
      title={student.name || 'Unnamed student'}
      subtitle={parts.join(', ')}
      end={
        <Txt bold style={styles.num}>
          {grade}
        </Txt>
      }
    />
  );
}

// The rows of the distribution: { grade, count, from (the cutoff %) } for each grade in the
// server's order. A grade with no cutoff and no students (the server's spare D-) is left out.
function distributionRows(data, scheme) {
  const cutoffs = forScheme(data.cutoffs, scheme) || {};
  const distribution = forScheme(data.distribution, scheme) || {};
  const rows = [];
  for (const grade of Object.keys(distribution)) {
    const count = distribution[grade].count || 0;
    const from = cutoffs[grade];
    if (count || (from !== null && from !== undefined)) {
      rows.push({ grade: grade, count: count, from: from });
    }
  }
  return rows;
}

// The grade distribution for one scheme, in ONE card, two pictures of it: Bars (a column per
// grade, its count above) or Table (grade, cutoff %, count).
//   data    the preview reply;  scheme  the picked SCHEMES key;  accent  the bar colour
function Distribution({ data, scheme, accent }) {
  const [mode, setMode] = useState('bars');
  const shownCutoffs = forScheme(data.cutoffsDisplay, scheme) || {};
  const rows = distributionRows(data, scheme);

  // the biggest count (at least 1), so the tallest column is full height
  let max = 1;
  for (const row of rows) {
    if (row.count > max) {
      max = row.count;
    }
  }

  let picture;
  if (mode === 'bars') {
    const columns = rows.map(row => ({
      label: row.grade,
      value: (100 * row.count) / max,
      display: String(row.count),
      color: accent,
      dim: row.grade === 'F',
    }));
    picture = <ColumnChart axes testID="grades-bars" rows={columns} />;
  } else {
    picture = (
      <Table size="small" data-testid="grades-table">
        <TableBody>
          {rows.map(row => {
            // "from 85%", or "–" when the grade has no cutoff
            let cutoffText = '–';
            if (row.from !== null && row.from !== undefined) {
              const shown = valueOr(
                shownCutoffs[row.grade],
                formatPercent(row.from),
              );
              cutoffText = `from ${shown}`;
            }
            return (
              <TableRow key={row.grade} data-testid={`cut-${row.grade}`}>
                <TableCell sx={{ ...styles.cell, width: '44px', paddingRight: '12px' }}>
                  <Txt bold>{row.grade}</Txt>
                </TableCell>
                <TableCell sx={styles.cell}>
                  <Txt variant="small" style={styles.num}>
                    {cutoffText}
                  </Txt>
                </TableCell>
                <TableCell sx={styles.cell} align="right">
                  <Txt style={styles.num}>{row.count}</Txt>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    );
  }

  return (
    <Card
      title="Distribution"
      right={
        <Segmented
          compact
          options={MODES}
          value={mode}
          onChange={setMode}
          testID="grades-mode"
        />
      }
    >
      {picture}
    </Card>
  );
}

const styles = {
  row: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingBlock: 4,
  },
  inset: { alignSelf: 'flex-start' },
  // a plain row: no rules between the grades
  cell: { border: 'none', paddingBlock: '4px', paddingInline: 0 },
  num: { fontVariantNumeric: 'tabular-nums' },
};

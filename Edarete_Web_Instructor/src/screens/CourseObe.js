import React, { useState } from 'react';
import { StateView } from '../components/Screen';
import { Card, Item, List, Section } from '../components/List';
import { Segmented } from '../components/Controls';
import { Chip } from '../components/Tags';
import { CloCard } from '../components/Stats';
import { useApi } from '../hooks';
import { PATHS } from '../api/client';
import { ofTotal, plural } from '../logic/format';

// The Course screen's OBE segment (E1): the course outcomes (CLOs) in ONE place.
//   GET /obe/course/clo/attainment, /obe/course/outcomes
// Each CLO's class attainment: Bars against the KPI, or a List with what each CLO is (Bloom,
// PLOs, the questions that assess it) and how many students met it. A student's own CLOs are on
// the student's page (the Students tab), not here.

// The KPI line when the server sends no definition.marksKpi.
const DEFAULT_KPI = 50;
// MODES: the two pictures of the CLOs
const MODES = [
  { key: 'bars', label: 'Bars' },
  { key: 'list', label: 'List' },
];

// Props (CourseScreen is the only caller)
//   courseId   the course
//   accent     the course colour (useCourse's accent)
export function ObeTab({ courseId, accent }) {
  const query = { course_id: courseId };
  const attainment = useApi(PATHS.attainment, query);
  const outcomes = useApi(PATHS.outcomes, query);

  // "5 CLOs" once the attainment has come
  let title = 'Outcomes';
  if (attainment.data && attainment.data.clos && attainment.data.clos.length) {
    title = `${attainment.data.clos.length} CLOs`;
  }

  let content;
  if (!attainment.data) {
    content = (
      <StateView
        loading={attainment.loading}
        error={attainment.error}
        onRetry={attainment.reload}
      />
    );
  } else {
    content = (
      <ByClo data={attainment.data} outcomes={outcomes.data} color={accent} />
    );
  }

  return (
    <>
      <Section title={title} />
      {content}
    </>
  );
}

// The KPI (the target line) from the attainment reply, or DEFAULT_KPI.
function kpiOf(data) {
  if (
    data.definition &&
    data.definition.marksKpi !== null &&
    data.definition.marksKpi !== undefined
  ) {
    return data.definition.marksKpi;
  }
  return DEFAULT_KPI;
}

// The class average of one CLO, or null when there is none.
function classAverageOf(clo) {
  if (
    clo.classAverage &&
    clo.classAverage.value !== null &&
    clo.classAverage.value !== undefined
  ) {
    return clo.classAverage.value;
  }
  return null;
}

// The /obe/course/outcomes entry for a CLO id (its description, bloom, plos, evidence), or
// undefined when there is none.
function findOutcome(outcomes, cloId) {
  if (!outcomes || !outcomes.clos) {
    return undefined;
  }
  for (const outcome of outcomes.clos) {
    if (String(outcome.cloId) === String(cloId)) {
      return outcome;
    }
  }
  return undefined;
}

// What assesses a CLO: "3 questions in 2 assessments", "No question tagged", or null.
function evidenceText(evidence) {
  if (!evidence) {
    return null;
  }
  if (evidence.questions) {
    return `${plural(evidence.questions, 'question')} in ${plural(
      evidence.activities,
      'assessment',
    )}`;
  }
  return 'No question tagged';
}

// The chip colour: good when attained, warn when not, neutral when not known yet.
function attainedTone(attained) {
  if (attained === null || attained === undefined) {
    return 'neutral';
  }
  if (attained) {
    return 'good';
  }
  return 'warn';
}

// CLOs: Bars (class average against the KPI) or a List (what each CLO is, students met), one
// card with its mode switch in the heading.
//   data      the attainment reply;  outcomes  the /obe/course/outcomes reply (or undefined)
//   color     the course colour
function ByClo({ data, outcomes, color }) {
  const [mode, setMode] = useState('bars'); // 'bars' | 'list'
  const clos = data.clos || [];

  const modeSwitch = (
    <Segmented
      compact
      value={mode}
      onChange={setMode}
      testID="clo-mode"
      options={MODES}
    />
  );

  if (mode === 'bars') {
    const rows = clos.map(clo => ({
      label: clo.code,
      value: classAverageOf(clo),
    }));
    return (
      <CloCard
        kpi={kpiOf(data)}
        color={color}
        right={modeSwitch}
        empty="No CLOs for this course yet."
        rows={rows}
      />
    );
  }

  let list;
  if (clos.length) {
    list = (
      <List>
        {clos.map(clo => (
          <CloRow
            key={clo.cloId}
            clo={clo}
            outcome={findOutcome(outcomes, clo.cloId)}
          />
        ))}
      </List>
    );
  } else {
    list = <StateView empty emptyText="No CLOs for this course yet." />;
  }
  return (
    <Card title="Class attainment" right={modeSwitch}>
      {list}
    </Card>
  );
}

// One CLO in the List: "CLO1. Explain loops", then "Apply, PLO1, PLO2, 3 questions in
// 2 assessments", and a chip with how many students met it.
//   clo       one attainment CLO;  outcome  its /obe/course/outcomes entry (or undefined)
function CloRow({ clo, outcome }) {
  let title = clo.code;
  const parts = []; // the pieces of the subtitle that are known
  if (outcome) {
    if (outcome.description) {
      title = `${clo.code}. ${outcome.description}`;
    }
    if (outcome.bloom && outcome.bloom.level) {
      parts.push(outcome.bloom.level);
    }
    const ploCodes = [];
    for (const plo of outcome.plos || []) {
      ploCodes.push(plo.code);
    }
    const plos = ploCodes.join(', ');
    if (plos) {
      parts.push(plos);
    }
    const evidence = evidenceText(outcome.evidence);
    if (evidence) {
      parts.push(evidence);
    }
  }
  let subtitle = null;
  if (parts.length) {
    subtitle = parts.join(', ');
  }

  return (
    <Item
      testID={`clo-${clo.cloId}`}
      inset
      title={title}
      subtitle={subtitle}
      end={
        <Chip
          tone={attainedTone(clo.attained)}
          label={ofTotal(clo.studentsMet, clo.studentsAssessed)}
        />
      }
    />
  );
}

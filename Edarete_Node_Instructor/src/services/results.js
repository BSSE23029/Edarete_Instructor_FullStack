// The course calculations: results, item statistics, CLO attainment and grades.
// Pure functions (no database, no HTTP): give them the course's data, get numbers back.
// The controllers load the data, call these, and shape the reply.
//
// The data ("a course book"):
//   components  [{ _id, name, kind, graded, weightage, policy, cloIds }]
//   items       [{ _id, componentId, name, kind, graded, totalMarks, startTime, endTime, questions }]
//   marks       Map itemId -> Map enrollmentId -> { obtained, questionMarks, submitted }
//   roster      [{ enrollmentId, name, regNum }]
//   clos        [{ _id, code, ... }]

const round1 = n => Math.round(n * 10) / 10;
const pct = (got, outOf) => (outOf ? round1((got / outOf) * 100) : null);
const mean = list => (list.length ? list.reduce((s, v) => s + v, 0) / list.length : null);

// the graded items that count (lectures and ungraded items do not)
const gradedItems = book => book.items.filter(i => i.graded && i.kind !== 'lecture' && Number(i.totalMarks) > 0);

function markOf(book, itemId, enrollmentId) {
  const m = book.marks.get(itemId);
  return m ? m.get(enrollmentId) : undefined;
}

// ---------- results ----------

// One student's course result, in percent (null before anything is marked).
// Each graded component's percent is the mean of its marked items (policy 'N-k' drops the
// k lowest, when the student has more than k); the result weighs components by weightage.
const droppedBy = policy => {
  const m = /^N-(\d+)$/.exec(policy || '');
  return m ? Number(m[1]) : 0;
};
function studentPercent(book, enrollmentId) {
  let weighted = 0;
  let weights = 0;
  for (const comp of book.components) {
    if (!comp.graded || !Number(comp.weightage)) continue;
    const scores = gradedItems(book)
      .filter(i => i.componentId === comp._id)
      .map(i => {
        const m = markOf(book, i._id, enrollmentId);
        return m && m.obtained !== null && m.obtained !== undefined ? m.obtained / i.totalMarks : null;
      })
      .filter(v => v !== null)
      .sort((a, b) => a - b);
    if (!scores.length) continue;
    const drop = droppedBy(comp.policy);
    const counted = drop && scores.length > drop ? scores.slice(drop) : scores;
    weighted += mean(counted) * Number(comp.weightage);
    weights += Number(comp.weightage);
  }
  return weights ? round1((weighted / weights) * 100) : null;
}

// Every student's result, best first, with ranks.
function ranking(book) {
  const rows = book.roster.map(s => ({ ...s, percent: studentPercent(book, s.enrollmentId) }));
  rows.sort((a, b) => (b.percent ?? -1) - (a.percent ?? -1));
  rows.forEach((r, i) => (r.rank = i + 1));
  return rows;
}

// The class result: the mean of the students who have one.
function classResult(book) {
  const values = book.roster.map(s => studentPercent(book, s.enrollmentId)).filter(v => v !== null);
  return { percent: values.length ? round1(mean(values)) : null, students: values.length, values };
}

// For one student over the closed graded items: handed in, missed, handed in but not marked.
function workCounts(book, enrollmentId, now) {
  let submitted = 0;
  let missed = 0;
  let notGraded = 0;
  for (const item of gradedItems(book)) {
    if (!item.endTime || new Date(item.endTime) >= now) continue;
    const m = markOf(book, item._id, enrollmentId);
    const marked = m && m.obtained !== null && m.obtained !== undefined;
    if (m && m.submitted) submitted++;
    if (!marked && !(m && m.submitted)) missed++;
    if (m && m.submitted && !marked) notGraded++;
  }
  return { submitted, missed, notGraded };
}

// Box-plot figures (in percent) and a 5-bucket histogram for one item's marks.
function itemStats(item, obtainedList) {
  if (!obtainedList.length)
    return { avg: null, median: null, q1: null, q3: null, min: null, max: null, buckets: [0, 0, 0, 0, 0] };
  const v = obtainedList.map(o => pct(o, item.totalMarks)).sort((a, b) => a - b);
  const q = f => v[Math.min(v.length - 1, Math.floor(f * (v.length - 1)))];
  const buckets = [0, 0, 0, 0, 0];
  for (const o of obtainedList) buckets[Math.min(4, Math.floor((o / item.totalMarks) * 5))]++;
  return { avg: round1(mean(v)), median: q(0.5), q1: q(0.25), q3: q(0.75), min: v[0], max: v[v.length - 1], buckets };
}

// 10-point bands of the results that exist: [{ band: '70–79', from, to, count }]
function distribution(values) {
  const bands = Array.from({ length: 10 }, (_, i) => ({ band: `${i * 10}–${i * 10 + 9}`, from: i * 10, to: i * 10 + 9, count: 0 }));
  for (const p of values) bands[Math.min(9, Math.floor(p / 10))].count++;
  return bands.filter(b => b.count);
}

// ---------- CLO attainment ----------

// An item's questions as marking units. An item marked as one number (no questions) counts
// as one question worth its total, tagged with its component's CLOs.
function unitsOf(book, item) {
  if (item.questions && item.questions.length) {
    return item.questions.map(q => ({ questionId: q.questionId, maxMarks: Number(q.maxMarks) || 0, cloIds: q.cloIds || [], inObe: q.inObe !== false }));
  }
  const comp = book.components.find(c => c._id === item.componentId);
  return [{ questionId: null, maxMarks: Number(item.totalMarks), cloIds: comp ? comp.cloIds || [] : [], inObe: true }];
}

// The marks a student got on each unit. Marked as one number with questions? Then the total
// is shared out by each question's weight.
function unitMarks(item, units, mark) {
  if (!mark || mark.obtained === null || mark.obtained === undefined) return null;
  const typed = new Map((mark.questionMarks || []).map(q => [q.questionId, Number(q.marks)]));
  if (units.length === 1 && units[0].questionId === null) return new Map([[null, mark.obtained]]);
  if (typed.size) return new Map(units.map(u => [u.questionId, typed.get(u.questionId) ?? 0]));
  const total = units.reduce((s, u) => s + u.maxMarks, 0) || 1;
  return new Map(units.map(u => [u.questionId, (mark.obtained * u.maxMarks) / total]));
}

// Every CLO's attainment, class-wide and per student.
//   kpi { marks: 50, students: 50 }: a student meets a CLO with >= marks% of its marks; the
//   CLO is attained when >= students% of the assessed students meet it.
function attainment(book, kpi = { marks: 50, students: 50 }) {
  const per = new Map(book.clos.map(c => [c._id, { got: new Map(), max: new Map(), items: new Set(), questions: 0, notCounted: 0 }]));
  for (const item of gradedItems(book)) {
    const units = unitsOf(book, item);
    for (const u of units)
      for (const cloId of u.cloIds) {
        const acc = per.get(Number(cloId));
        if (!acc) continue;
        if (!u.inObe) {
          acc.notCounted++;
          continue;
        }
        acc.questions++;
        acc.items.add(item._id);
      }
    for (const s of book.roster) {
      const got = unitMarks(item, units, markOf(book, item._id, s.enrollmentId));
      if (!got) continue; // not marked yet: it does not count for this student
      for (const u of units) {
        if (!u.inObe) continue;
        for (const cloId of u.cloIds) {
          const acc = per.get(Number(cloId));
          if (!acc) continue;
          acc.got.set(s.enrollmentId, (acc.got.get(s.enrollmentId) || 0) + (got.get(u.questionId) || 0));
          acc.max.set(s.enrollmentId, (acc.max.get(s.enrollmentId) || 0) + u.maxMarks);
        }
      }
    }
  }
  return book.clos.map(clo => {
    const acc = per.get(clo._id);
    const students = book.roster.map(s => {
      const max = acc.max.get(s.enrollmentId);
      const percent = max ? round1((acc.got.get(s.enrollmentId) / max) * 100) : null;
      return { enrollmentId: s.enrollmentId, percent, met: percent !== null && percent >= kpi.marks };
    });
    const assessed = students.filter(s => s.percent !== null);
    const met = assessed.filter(s => s.met).length;
    const share = assessed.length ? Math.round((met / assessed.length) * 100) : 0;
    return {
      clo,
      items: acc.items.size,
      questions: acc.questions,
      notCounted: acc.notCounted,
      students,
      assessed: assessed.length,
      met,
      metShare: share,
      average: assessed.length ? round1(mean(assessed.map(s => s.percent))) : null,
      attained: assessed.length > 0 && share >= kpi.students,
    };
  });
}

// ---------- grades ----------

const GRADE_ORDER = ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'F'];
const SCHEMES = [
  { key: 'absolute', label: 'Absolute' },
  { key: 'relative_sigma', label: 'Relative (σ ladder)' },
];
// absolute: fixed percent floors
const ABSOLUTE = { F: 0, D: 50, 'D+': 53, 'C-': 57, C: 60, 'C+': 65, 'B-': 70, B: 73, 'B+': 77, 'A-': 80, A: 85, 'A+': 95 };
// relative: floors at mean + k standard deviations
const SIGMA_STEPS = { D: -8 / 3, 'D+': -7 / 3, 'C-': -2, C: -5 / 3, 'C+': -4 / 3, 'B-': -1, B: -1 / 2, 'B+': 1 / 2, 'A-': 1, A: 3 / 2, 'A+': 2 };
const PASS_FLOOR = 50;

function cutoffsFor(meanValue, sigma) {
  const relative = { F: 0 };
  for (const [g, k] of Object.entries(SIGMA_STEPS)) relative[g] = Math.max(0, Math.round((meanValue + k * sigma) * 100) / 100);
  return { absolute: { ...ABSOLUTE }, relative_sigma: relative };
}

// the highest grade whose floor the percent reaches
function gradeOf(cutoffs, percent) {
  let best = 'F';
  let bestFloor = -Infinity;
  for (const [g, floor] of Object.entries(cutoffs)) if (percent >= floor && floor > bestFloor) {
    best = g;
    bestFloor = floor;
  }
  return best;
}

// The grading preview: every student with a result gets a grade under each scheme.
function gradingPreview(book) {
  const rows = ranking(book).filter(r => r.percent !== null);
  const n = rows.length;
  const m = n ? mean(rows.map(r => r.percent)) : 0;
  const sigma = n ? Math.sqrt(mean(rows.map(r => (r.percent - m) ** 2))) : 0;
  const cutoffs = cutoffsFor(m, sigma);
  const students = rows.map((r, i) => ({
    enrollmentId: r.enrollmentId,
    regNum: r.regNum,
    name: r.name,
    percent: r.percent,
    percentDisplay: `${r.percent.toFixed(1)}%`,
    rank: i + 1,
    grades: { absolute: gradeOf(cutoffs.absolute, r.percent), relative_sigma: gradeOf(cutoffs.relative_sigma, r.percent) },
  }));
  const distributionOf = {};
  for (const { key } of SCHEMES) {
    distributionOf[key] = {};
    for (const g of GRADE_ORDER) {
      const count = students.filter(s => s.grades[key] === g).length;
      distributionOf[key][g] = { count, percent: n ? Math.round((count / n) * 10000) / 100 : 0 };
    }
  }
  return {
    cohort: { n, mean: m, sigma, meanDisplay: `${m.toFixed(2)}%`, sigmaDisplay: sigma.toFixed(2) },
    cutoffs,
    distribution: distributionOf,
    students,
  };
}

module.exports = {
  pct,
  round1,
  gradedItems,
  studentPercent,
  ranking,
  classResult,
  workCounts,
  itemStats,
  distribution,
  unitsOf,
  attainment,
  gradingPreview,
  GRADE_ORDER,
  SCHEMES,
  PASS_FLOOR,
};

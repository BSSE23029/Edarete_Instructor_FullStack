// Reply shapes shared by several controllers (the field names the phone app reads).
const { iso } = require('./../services/time');

const domainOf = level => (level[0] === 'C' ? 'Cognitive' : level[0] === 'P' ? 'Psychomotor' : 'Affective');

// one CLO, as /teaching/course/clos lists it
function cloShape(clo, plosById) {
  const number = String(clo.code).replace(/\D/g, '');
  return {
    cloId: clo._id,
    cloid: clo._id,
    code: clo.code,
    label: clo.code,
    number,
    description: clo.description,
    domain: clo.domain || domainOf(clo.level),
    level: clo.level,
    plos: (clo.ploIds || []).map(id => plosById.get(id)).filter(Boolean).map(ploShape),
  };
}

const ploShape = p => ({ ploId: p._id, code: p.code, name: p.name });

// one item, as /teaching/home lists it (counts come from its marks)
function itemShape(item, markMap) {
  let submitted = 0;
  let marked = 0;
  if (markMap)
    for (const m of markMap.values()) {
      if (m.submitted) submitted++;
      if (m.obtained !== null && m.obtained !== undefined) marked++;
    }
  const bundle = item.bundle || {};
  return {
    subComponentId: item._id,
    componentId: item.componentId,
    kind: item.kind,
    name: item.name,
    graded: item.graded,
    totalMarks: item.totalMarks,
    weightage: item.weightage ?? null,
    startTime: iso(item.startTime),
    endTime: iso(item.endTime),
    allowLate: Boolean(bundle.advanced_allowLateSubmission),
    lateUntil: item.lateUntil ? iso(item.lateUntil) : null,
    submitted,
    marked,
  };
}

const fullName = u => `${u.first_name} ${u.last_name}`.trim();

module.exports = { cloShape, ploShape, itemShape, fullName, domainOf };

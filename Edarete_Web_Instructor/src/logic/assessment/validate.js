// The checks on the wizard, and the weightage sentence.
// Used by: NewAssessmentScreen.
import { fixedWeightage, weightageSplit } from '../stats/weightage';
import { trim2, plural } from '../shared/numbers';
import { minutesOf } from './defaults';

// An existing item's weightage as a fixed number, or null when it shares the rest.
function fixedWeightageOf(item) {
  if (item === null || item === undefined) return fixedWeightage(undefined);
  return fixedWeightage(item.weightage);
}

// "2 items fixed at 10% each" or "2 items fixed at 25% in all".
function fixedItemsText(fixedItems, fixedTotal) {
  const allSame = fixedItems.every(w => w === fixedItems[0]);
  let amount;
  if (allSame) {
    amount = `${trim2(fixedItems[0])}% each`;
  } else {
    amount = `${trim2(fixedTotal)}% in all`;
  }
  return `${plural(fixedItems.length, 'item')} fixed at ${amount}`;
}

/**
 * How this item's weightage works out inside its component.
 *   component      the picked component { name, weightage }, or null before a pick
 *   others         the component's existing items [{ weightage }]; a weightage of
 *                  null / '' / -1 shares the rest
 *   weightageText  basics.weightage as typed: '' = share the rest, else 0-100
 *   -> { share, left, error, text }  (share = the % this item will carry)
 */
export function weightageInfo(component, others = [], weightageText = '') {
  if (!component) return { share: null, left: null, error: null, text: '' };
  const name = component.name || 'This component';
  const before = weightageSplit(component.weightage, others);
  if (before.component === null) {
    return {
      share: 0,
      left: 0,
      error: null,
      text: `${name} carries no weightage, so this one counts 0%.`,
    };
  }

  // Describe the items already in the component.
  const fixedItems = others
    .map(o => fixedWeightageOf(o))
    .filter(w => w !== null);
  const parts = [];
  if (fixedItems.length) {
    parts.push(fixedItemsText(fixedItems, before.fixed));
  }
  if (before.autoCount) {
    parts.push(
      `${plural(before.autoCount, 'item shares', 'items share')} the rest`,
    );
  }
  const desc = parts.length ? parts.join(' and ') : 'no items yet';
  const head = `${name} is ${trim2(before.component)}% of the course: ${desc}`;

  let own = '';
  if (weightageText !== null && weightageText !== undefined) {
    own = String(weightageText).trim();
  }

  // Left blank: this item joins the others that share the rest.
  if (own === '') {
    const withThisOne = others.slice(); // a copy, so the caller's list is untouched
    withThisOne.push({ weightage: null });
    const share = weightageSplit(component.weightage, withThisOne).each;
    const fix = share === 0 ? ' Set a weightage or change one.' : '';
    return {
      share,
      left: before.left,
      error: null,
      text: `${head}, so this one shares ${trim2(share)}%.${fix}`,
    };
  }

  const w = Number(own);
  if (!Number.isFinite(w) || w < 0 || w > 100) {
    return {
      share: null,
      left: before.left,
      error:
        "Weightage must be a number from 0 to 100, or left blank to share the component's " +
        'weightage.',
      text: '',
    };
  }
  // 1e-9 forgives tiny rounding errors in the sum
  if (w > before.left + 1e-9) {
    return {
      share: w,
      left: before.left,
      error: `Only ${trim2(
        before.left,
      )}% is left in ${name}: ${desc}. Lower this or leave it blank.`,
      text: '',
    };
  }
  return {
    share: w,
    left: before.left,
    error: null,
    text: `${head}. This one is fixed at ${trim2(w)}%, leaving ${trim2(
      before.left - w,
    )}% to share.`,
  };
}

/**
 * Step 1's checks.
 *   v    the basics values (emptyBasics' shape)
 *   ctx  { component (or null), others (the component's assessments) }
 *   -> { field: message }; empty when Basics is fine
 */
export function validateBasics(v, ctx = {}) {
  const e = {};
  if (!v.courseId) e.courseId = 'Pick a course.';
  if (!v.componentId) e.componentId = 'Please select a component.';
  if (!String(v.name || '').trim()) e.name = 'Subcomponent name is required.';
  const marks = Number(v.totalMarks);
  const marksTyped = String(v.totalMarks).trim() !== '';
  if (!(marksTyped && Number.isFinite(marks) && marks > 0)) {
    e.totalMarks = 'Total marks must be more than 0.';
  }
  const w = weightageInfo(ctx.component, ctx.others || [], v.weightage);
  if (w.error) e.weightage = w.error;
  if (!v.date || !v.time) e.start = 'Pick when it opens.';
  if (!minutesOf(v.duration)) e.duration = 'Pick how long it stays open.';
  return e;
}

/**
 * What the review card must point back to: the first problem in Basics or Questions.
 *   basicsErrors    validateBasics' result ({} when fine)
 *   questionErrors  forms.validateQuestions' result: keys q1, q2, ..., questions, total
 *   -> { step: 0 | 1, field, label } or null
 */
export function firstProblem(basicsErrors, questionErrors) {
  const LABELS = {
    courseId: 'course',
    componentId: 'component',
    name: 'name',
    totalMarks: 'total marks',
    weightage: 'weightage',
    start: 'open time',
    duration: 'open window',
  };
  const b = Object.keys(basicsErrors || {})[0];
  if (b) return { step: 0, field: b, label: `Fix ${LABELS[b] || b} in Basics` };
  const q = Object.keys(questionErrors || {})[0];
  if (q) {
    const label =
      q === 'total' ? 'Fix marks in Questions' : 'Fix questions in Questions';
    return { step: 1, field: q, label: label };
  }
  return null;
}

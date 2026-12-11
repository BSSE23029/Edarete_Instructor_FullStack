// The new / edit component form: its checks and the drop-lowest policy.
// Used by: ComponentFormScreen, CourseTabs, questionWire, questions.
import { isDigits } from '../shared/text';

// Rounds a number to 2 decimals (marks sums, minutes): 1.666 -> 1.67
export function roundToTwoDecimals(n) {
  return Math.round(n * 100) / 100;
}

// ---------- G5 new / edit component ----------
// The web's rules: the CLO ticks are optional, and a course total past 100 is a warning on the
// screen (ComponentFormScreen), never a refusal here.
// The name: required, at most 255 characters, unique in the course (any case).
// The weightage: checked only when graded, a number from 0 to 100.
// ctx = { names: the course's other component names } (edit mode leaves its own name out)
// -> { name?, weightage? }
export function validateComponent(form, ctx = {}) {
  const errors = {};
  const name = String(form.name || '').trim();
  const otherNames = ctx.names || [];

  if (!name) {
    errors.name = 'Give the component a name.';
  } else if (name.length > 255) {
    errors.name = 'At most 255 characters.';
  } else if (isNameTaken(name, otherNames)) {
    errors.name = `"${name}" is already a component in this course.`;
  }

  const weightageText = String(form.weightage).trim();
  const weightage = Number(form.weightage);
  // NaN fails both comparisons, so text that is not a number is refused too
  const inRange = weightage >= 0 && weightage <= 100;
  if (form.graded && (weightageText === '' || !inRange)) {
    errors.weightage = 'A number from 0 to 100.';
  }
  return errors;
}

// true when the name matches one of the other names, ignoring case and outer spaces
function isNameTaken(name, otherNames) {
  for (const other of otherNames) {
    if (String(other).trim().toLowerCase() === name.toLowerCase()) {
      return true;
    }
  }
  return false;
}

// The best-of chips of a graded component (web bestPolicy.js PRESET_DROPS 0, 1, 2, 5). `key` is
// the policy text POST / PUT /teaching/component sends: "N" = every item counts, "N-k" = each
// student's k lowest are dropped. Add a row to offer another k.
export const POLICY_CHIPS = [
  { key: 'N', label: 'All (N)' },
  { key: 'N-1', label: 'Best N-1' },
  { key: 'N-2', label: 'Best N-2' },
  { key: 'N-5', label: 'Best N-5' },
];

// droppedOf: how many items a policy text "N" or "N-k" drops (spaces and case ignored), or null
// when the text is not one.
//   'N' -> 0, ' n - 2 ' -> 2, 'n-5' -> 5; 'N-', 'N 5', 'best two', '' -> null
//   Caller: policyLabel.
function droppedOf(policyText) {
  const text = policyText.trim();
  if (text[0] !== 'N' && text[0] !== 'n') return null;
  const afterN = text.slice(1).trim();
  if (afterN === '') return 0;
  if (afterN[0] !== '-') return null;
  const k = afterN.slice(1).trim();
  if (!isDigits(k)) return null;
  return Number(k);
}

// A best-of policy in words.
//   'N' / null -> 'every item counts', 'N-1' -> 'drops the lowest', 'N-2' -> 'drops the lowest 2'
//   an older free-text note -> the note as it is
export function policyLabel(policy) {
  let policyText = '';
  if (policy !== null && policy !== undefined) {
    policyText = String(policy);
  }

  const dropped = droppedOf(policyText);
  if (dropped === null) {
    const note = policyText.trim();
    if (note) return note;
    return 'every item counts';
  }

  if (dropped === 0) return 'every item counts';
  if (dropped === 1) return 'drops the lowest';
  return `drops the lowest ${dropped}`;
}

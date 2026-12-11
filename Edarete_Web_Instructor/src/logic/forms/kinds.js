// Component kinds (quiz, lab, ...) worked out from a component's name.
// Used by: ComponentFormScreen, NewAssessmentScreen.
import { isDigits, indexIgnoringCase } from '../shared/text';

// ---------- component kinds ----------
// A component's kind is decided by its NAME on the server (there is no kind field):
// "Quiz 1" is a quiz, "Mid" an exam, "Lecture" is never graded. So the Kind chips
// edit the name, and the selected chip is read back from the name.
// WORDS: checked in order, the first match wins ("Lab Quiz" is a lab). `part` is looked for
// anywhere in the name, any case ('Midterm' holds 'mid'). `toWordEnd` makes the part nameForChip
// swaps run on to the end of that word ('Midterm 1' -> the 'Midterm', not only the 'Mid').
const WORDS = [
  { kind: 'lecture', part: 'lecture' },
  { kind: 'book', part: 'book' },
  { kind: 'lab', part: 'lab' },
  { kind: 'quiz', part: 'quiz' },
  { kind: 'assignment', part: 'assign', toWordEnd: true },
  { kind: 'mid', part: 'mid', toWordEnd: true },
  { kind: 'final', part: 'final' },
  { kind: 'project', part: 'project' },
  { kind: 'viva', part: 'viva' },
];

// isWordCharacter: a letter A-Z / a-z, a digit 0-9 or '_' (what runs on to a word's end)
function isWordCharacter(ch) {
  return (
    (ch >= 'a' && ch <= 'z') ||
    (ch >= 'A' && ch <= 'Z') ||
    isDigits(ch) ||
    ch === '_'
  );
}

// wordAt: where a WORDS row sits in a name: { start, end } (end is just after it), or null when
// the name does not hold its part. Callers: kindOf, nameForChip.
//   ('Midterm 1', mid row) -> { start: 0, end: 7 }, ('Lab Quiz', quiz row) -> { start: 4, end: 8 }
function wordAt(name, word) {
  const start = indexIgnoringCase(name, word.part);
  if (start === -1) return null;
  let end = start + word.part.length;
  if (word.toWordEnd) {
    while (end < name.length && isWordCharacter(name[end])) {
      end = end + 1;
    }
  }
  return { start, end };
}

// The Kind chips, as the web's kind tiles (AddComponentDialog KINDS). `word` is what
// nameForChip writes into the name; Custom clears the name for one of the instructor's own. Add a
// row to add a chip (its key must be a kindOf value, or 'custom').
export const KIND_CHIPS = [
  { key: 'quiz', label: 'Quiz', word: 'Quiz' },
  { key: 'assignment', label: 'Assignment', word: 'Assignment' },
  { key: 'lab', label: 'Lab', word: 'Lab' },
  { key: 'mid', label: 'Mid', word: 'Mid' },
  { key: 'final', label: 'Final', word: 'Final' },
  { key: 'project', label: 'Project', word: 'Project' },
  { key: 'viva', label: 'Viva', word: 'Viva' },
  { key: 'lecture', label: 'Lecture', word: 'Lecture' },
  { key: 'book', label: 'Book', word: 'Book' },
  { key: 'custom', label: 'Custom' },
];

// The server's kind for a name: lecture, book, lab, quiz, assignment, mid, final, project,
// viva, or 'other' when no word matches (null -> 'other')
export function kindOf(name) {
  const nameText = String(name || '');
  for (const word of WORDS) {
    if (wordAt(nameText, word)) {
      return word.kind;
    }
  }
  return 'other';
}

// Which chip a kind lights up: its own, and 'custom' for a name of no kind ('other')
export function chipOf(kind) {
  if (kind === 'other') return 'custom';
  return kind;
}

// Graded is fixed by the kind: lectures and books never, the named kinds always;
// null = free choice (viva, other).
export function gradedFor(kind) {
  if (kind === 'lecture' || kind === 'book') return false;
  const alwaysGraded = ['quiz', 'assignment', 'lab', 'mid', 'final', 'project'];
  if (alwaysGraded.includes(kind)) return true;
  return null;
}

// Picking a chip: swap the kind word in the name, or add it when the name has none.
//   ('Quiz 1', 'lab') -> 'Lab 1', ('Week 3', 'quiz') -> 'Week 3 Quiz', (any, 'custom') -> ''
export function nameForChip(name, chipKey) {
  const chip = KIND_CHIPS.find(c => c.key === chipKey);
  const currentKind = kindOf(name);
  if (chipKey === 'custom') return '';
  // an unknown chip, or the chip already lit: the name stays as it is
  if (!chip || chipOf(currentKind) === chipKey) return name;

  const trimmed = String(name || '').trim();
  if (currentKind === 'other') {
    if (trimmed) return `${trimmed} ${chip.word}`;
    return chip.word;
  }
  const currentWord = WORDS.find(w => w.kind === currentKind);
  const at = wordAt(trimmed, currentWord);
  return trimmed.slice(0, at.start) + chip.word + trimmed.slice(at.end);
}

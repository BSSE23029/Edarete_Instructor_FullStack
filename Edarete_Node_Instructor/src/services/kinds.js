// An item's kind from its component's name, the way the staging API reports it:
// 'Mid exam' -> 'exam', 'Quiz' -> 'quiz', 'Lab' -> 'lab', 'Lecture' -> 'lecture', ...
const WORDS = [
  ['lecture', 'lecture'],
  ['book', 'book'],
  ['quiz', 'quiz'],
  ['assignment', 'assignment'],
  ['lab', 'lab'],
  ['mid', 'exam'],
  ['final', 'exam'],
  ['exam', 'exam'],
  ['project', 'project'],
  ['viva', 'viva'],
];

function kindOfName(name) {
  const words = String(name || '')
    .toLowerCase()
    .split(/[^a-z]+/);
  for (const [word, kind] of WORDS) if (words.includes(word)) return kind;
  return 'other';
}

// Lectures and books are never graded; the named kinds always are; null = the user decides
function gradedForKind(kind) {
  if (kind === 'lecture' || kind === 'book') return false;
  if (['quiz', 'assignment', 'lab', 'exam', 'project'].includes(kind)) return true;
  return null;
}

module.exports = { kindOfName, gradedForKind };

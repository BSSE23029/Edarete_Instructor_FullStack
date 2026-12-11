// Text checks in plain string code (the app uses no regular expressions).
// Used by: Avatar, CourseScreen, LoginScreen, clo, component, dates, entry, kinds, lectures,
// portalTime.

// ---------- text checks (plain string code: the app uses no regular expressions) ----------

// isDigits: true when text has at least one character and every one is 0-9.
//   '0123' -> true; '', '12a', ' 1', '1.5', '-1' -> false
//   Callers: cloName (teaching), policyLabel (forms), fitsShape and the date checks below.
export function isDigits(text) {
  const characters = String(text).split('');
  return (
    characters.length > 0 && characters.every(ch => ch >= '0' && ch <= '9')
  );
}

// fitsShape: true when text is as long as shape and has a digit 0-9 wherever shape has '#',
// and the very same character everywhere else.
//   ('2026-10-19', '####-##-##') -> true; ('2026-1-19', '####-##-##') -> false
//   ('09:30', '##:##') -> true; ('9:30', '##:##') -> false
//   Callers: the date and time checks here and in schedule/lectures.js (validateLectures).
export function fitsShape(text, shape) {
  const value = String(text);
  if (value.length !== shape.length) return false;
  for (let i = 0; i < shape.length; i++) {
    const fits = shape[i] === '#' ? isDigits(value[i]) : value[i] === shape[i];
    if (!fits) return false;
  }
  return true;
}

// wordsOf: the words of a text, split at any run of white space (spaces, tabs, line breaks -
// whatever trim() removes); no empty words.
//   '  Ali  Raza\tKhan ' -> ['Ali', 'Raza', 'Khan'], '   ' -> [], '' -> []
//   Callers: Avatar's initials, and LoginScreen joins them to drop the spaces of a pasted code.
export function wordsOf(text) {
  const words = [];
  let word = '';
  for (const ch of String(text)) {
    if (ch.trim() === '') {
      if (word) words.push(word);
      word = '';
    } else {
      word = word + ch;
    }
  }
  if (word) words.push(word);
  return words;
}

// lowerAscii: A-Z made a-z, every other character kept, so each character stays at its place
// (toLowerCase can turn one character into two). 'Mid-Term 1' -> 'mid-term 1'
function lowerAscii(text) {
  const characters = String(text).split('');
  const lowered = characters.map(ch =>
    ch >= 'A' && ch <= 'Z' ? ch.toLowerCase() : ch,
  );
  return lowered.join('');
}

// indexIgnoringCase: where part (written in lower case) first appears in text, A-Z and a-z
// counted as the same letter; -1 when it does not.
//   ('Lab Quiz', 'quiz') -> 4, ('MIDTERM', 'mid') -> 0, ('Viva', 'lab') -> -1
//   Callers: includesIgnoringCase, and kindOf / nameForChip (forms/kinds.js) for the kind words.
export function indexIgnoringCase(text, part) {
  return lowerAscii(text).indexOf(part);
}

// includesIgnoringCase: true when text holds part (lower case), A-Z and a-z the same.
//   ('Course Instructor', 'instructor') -> true
//   Callers: CourseScreen's instructorOf.
export function includesIgnoringCase(text, part) {
  return indexIgnoringCase(text, part) !== -1;
}

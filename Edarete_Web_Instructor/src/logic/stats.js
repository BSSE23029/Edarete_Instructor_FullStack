// Small statistics and weightage rules used by the charts and forms (pure, unit-tested).
// The quartiles use the "R type 7" rule (linear between neighbours), the same quartiles the
// Edarete web shows.

// ---------- helpers ----------

// onlyNumbers: any array (or null) -> just its finite numbers ('7' becomes 7, 'x' is dropped)
function onlyNumbers(values) {
  const list = values || [];
  const result = [];
  for (const value of list) {
    const number = Number(value);
    if (Number.isFinite(number)) result.push(number);
  }
  return result;
}

// the smallest number in a non-empty list
function smallest(numbers) {
  let result = numbers[0];
  for (const number of numbers) {
    if (number < result) result = number;
  }
  return result;
}

// the largest number in a non-empty list
function largest(numbers) {
  let result = numbers[0];
  for (const number of numbers) {
    if (number > result) result = number;
  }
  return result;
}

// The value a fraction p of the way through the numbers (p = 0.5 is the median).
// R type 7: sort the numbers, find position (count - 1) * p, and if it falls between two
// numbers, go the same fraction of the way from the lower one to the upper one.
//   numbers  a non-empty list of finite numbers
function quantile(numbers, p) {
  const count = numbers.length;
  if (p <= 0 || count < 2) return smallest(numbers);
  if (p >= 1) return largest(numbers);
  // sort a copy so the caller's list keeps its order
  const sorted = numbers.slice().sort((a, b) => a - b);
  const position = (count - 1) * p;
  const lowerIndex = Math.floor(position);
  const lower = sorted[lowerIndex];
  const upper = sorted[lowerIndex + 1];
  return lower + (upper - lower) * (position - lowerIndex);
}

// ---------- mean and spread ----------

// The average of the numbers; null when there are none.
//   values  e.g. the obtained marks of one item; anything not a number is ignored
export function mean(values) {
  const numbers = onlyNumbers(values);
  if (numbers.length === 0) return null;
  let total = 0;
  for (const number of numbers) total += number;
  return total / numbers.length;
}

// Sample standard deviation (divides by count - 1). One value has no spread (0); none -> null.
// It keeps a running mean as it goes (Welford's method), which avoids rounding drift and
// gives exactly the figures the charts have always shown.
export function stdDev(values) {
  const numbers = onlyNumbers(values);
  if (numbers.length === 0) return null;
  if (numbers.length === 1) return 0;
  let count = 0;
  let runningMean = 0;
  let squaredGaps = 0;
  for (const number of numbers) {
    count += 1;
    const gapBefore = number - runningMean;
    runningMean += gapBefore / count;
    squaredGaps += gapBefore * (number - runningMean);
  }
  const variance = squaredGaps / (count - 1);
  return Math.sqrt(variance);
}

// min, q1, median, q3, max, mean, sd, n - everything a box plot needs
//   values  the class's overall percents; [] -> null
export function summary(values) {
  const numbers = onlyNumbers(values);
  if (numbers.length === 0) return null;
  return {
    n: numbers.length,
    min: smallest(numbers),
    q1: quantile(numbers, 0.25),
    median: quantile(numbers, 0.5),
    q3: quantile(numbers, 0.75),
    max: largest(numbers),
    mean: mean(numbers),
    sd: stdDev(numbers),
  };
}

// clampPercent(value): the value as a number held to 0-100 (missing or not a number = 0).
// Every bar width, bar height, box position and ring share goes through it.
export function clampPercent(value) {
  const number = Number(value) || 0;
  return Math.max(0, Math.min(100, number));
}

// part of a whole as a 0..100 number (null when the whole is 0). Not rounded.
export function share(part, whole) {
  if (whole > 0) return (100 * part) / whole;
  return null;
}

// Histogram of marks: one column per whole mark when out of <= 20, else ten 10% bands.
//   obtained  the students' marks (or percents)
//   outOf     the item's total marks (or 100, which always gives ten bands)
//   -> [{ label: the mark ('0', '1', ...) or the band start ('0', '10' ... '90'), count }]
export function markHistogram(obtained, outOf) {
  const marks = obtained.map(Number).filter(Number.isFinite);
  const perMark = outOf > 0 && outOf <= 20 && Number.isInteger(Number(outOf));
  const columnCount = perMark ? Number(outOf) + 1 : 10;

  const columns = [];
  for (let i = 0; i < columnCount; i += 1) {
    const label = perMark ? String(i) : String(i * 10);
    columns.push({ label: label, count: 0 });
  }

  for (const mark of marks) {
    let column;
    if (perMark) {
      column = Math.round(mark);
    } else {
      const fraction = outOf ? mark / outOf : 0;
      column = Math.floor((fraction * 100) / 10);
    }
    // marks outside the range land in the first or last column
    column = Math.max(0, Math.min(columnCount - 1, column));
    columns[column].count += 1;
  }
  return columns;
}

// ---------- item weightage (copied from Edarete web Teaching/data/itemWeightage.js) ----------
// An item holds a FIXED weightage (a number >= 0) or is AUTO (null / "" / -1).
// Auto items share, equally, what the component has left after the fixed ones:
//   left = max(0, component - sum of fixed), each auto = left / number of auto items.

// a number or numeric string -> the number; null / undefined / '' / text -> null
function readNumber(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string' && value.trim() === '') return null;
  const number = Number(value);
  if (Number.isFinite(number)) return number;
  return null;
}

// a number rounded to 4 decimals (no float dust in sums)
function round4(number) {
  return Math.round(number * 10000) / 10000;
}

// the fixed weightage an item carries, or null when it is auto (any negative too)
//   stored  an item's weightage as the server stores it: 5 | '5' | null | '' | -1
export function fixedWeightage(stored) {
  const number = readNumber(stored);
  if (number === null || number < 0) return null;
  return number;
}

// a component's weightage, or null when it has none to share (empty, null, <= 0)
function componentWeightage(stored) {
  const number = readNumber(stored);
  if (number === null || number <= 0) return null;
  return number;
}

// How a component's weightage is shared among its items:
// -> { component, fixed, left, autoCount, each, over }
//   componentStored  the component's weightage (number or string), e.g. 10
//   items            its items [{ weightage }]
export function weightageSplit(componentStored, items) {
  const component = componentWeightage(componentStored);

  let fixed = 0;
  let autoCount = 0;
  for (const item of items) {
    const weight = item ? fixedWeightage(item.weightage) : null;
    if (weight === null) autoCount += 1;
    else fixed += weight;
  }
  fixed = round4(fixed);

  let left = null;
  if (component !== null) left = round4(Math.max(0, component - fixed));

  let each = null;
  if (left !== null && autoCount !== 0) each = left / autoCount;

  let over = 0;
  if (component !== null) over = round4(Math.max(0, fixed - component));

  return {
    component: component,
    fixed: fixed,
    left: left,
    autoCount: autoCount,
    each: each,
    over: over,
  };
}

// Every item's weight across a course.
//   components  [{ componentId, weightage }]
//   items       [{ subComponentId, componentId, weightage }]
// -> Map(subComponentId -> weight | null); an item whose component is not given gets null.
export function courseItemWeightages(components, items) {
  // each component's weightage, by component id (as text)
  const componentWeights = new Map();
  for (const component of components) {
    componentWeights.set(String(component.componentId), component.weightage);
  }

  // group the items by their component id (as text), in first-seen order
  const itemsByComponent = new Map();
  for (const item of items) {
    const key = String(item.componentId);
    if (!itemsByComponent.has(key)) itemsByComponent.set(key, []);
    itemsByComponent.get(key).push(item);
  }

  const result = new Map();
  for (const [key, list] of itemsByComponent) {
    let split = null;
    if (componentWeights.has(key)) {
      split = weightageSplit(componentWeights.get(key), list);
    }
    for (const item of list) {
      result.set(item.subComponentId, itemWeight(item, split));
    }
  }
  return result;
}

// one item's weight: null without a split; its own fixed weightage, else the auto share
function itemWeight(item, split) {
  if (!split) return null;
  const weight = fixedWeightage(item.weightage);
  if (weight === null) return split.each;
  return weight;
}

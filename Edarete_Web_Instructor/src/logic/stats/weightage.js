// How a component's weightage is split between its items.
// Used by: ItemScreen, draft, validate.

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

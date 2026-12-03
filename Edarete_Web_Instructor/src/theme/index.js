import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from '../native';
import AsyncStorage from '../native/async-storage';

// Edarete's design tokens in an iOS-style minimal language (Apple HIG grouped lists):
// a grey grouped page, white rounded cards with no borders, hairline separators,
// one accent (Edarete's Summit blue) and semantic colours only where they mean something.
// Rule (Lab 4): no hex codes inside screens - colours come from here.

// lightColors / darkColors: every screen reads these through useTheme().colors, so changing a
// value recolours that role everywhere in that mode.
// WEB CHANGE: the phone used Apple's iOS system greys (#F2F2F7, #1C1C1E, #8E8E93). The web
// uses Edarete's own palette, cooled towards the brand's Midnight navy: a blue-grey page, white
// cards with hairline borders, navy-tinted ink. The names (roles) are unchanged, so every
// screen recolours by itself.
export const lightColors = {
  page: '#F4F6FA', //       cool paper
  card: '#FFFFFF',
  line: '#E2E6EE', //       borders and dividers
  ink: '#161D33', //        headings and body (Midnight, slightly lifted)
  inkSecondary: '#323B55',
  inkMute: '#5B6478',
  faint: '#8A93A6',
  chevron: '#B7BECC',
  primary: '#325AA0', //    Summit blue: the one accent
  primaryTint: '#EAF0F9',
  onPrimary: '#FFFFFF',
  dawn: '#E39B2D',
  warning: '#8F5A06',
  warningSoft: '#FDF3E1',
  error: '#B4473E',
  errorSoft: '#FBECEA',
  success: '#2F7D59',
  successSoft: '#E7F3EC',
  inputLine: '#D5DBE6',
  track: '#E6EAF1', //       empty part of bars and rings
  fill: '#EEF1F6', //        quiet fills: neutral chips, outline buttons, options, a pressed row
  segment: '#EAEEF4',
  segmentOn: '#FFFFFF',
  segmentOnText: '#161D33',
};

// darkColors: the same names as lightColors, with dark-mode values (Midnight-based).
const darkColors = {
  page: '#0D1222',
  card: '#151C30',
  line: '#232C45',
  ink: '#EEF1F8',
  inkSecondary: '#C9D0E0',
  inkMute: '#97A1B8',
  faint: '#76809A',
  chevron: '#3B4562',
  primary: '#7FA8E8',
  primaryTint: 'rgba(127,168,232,0.15)',
  onPrimary: '#0D1222',
  dawn: '#F0B450',
  warning: '#F2BC66',
  warningSoft: 'rgba(240,180,80,0.14)',
  error: '#EC9A92',
  errorSoft: 'rgba(236,154,146,0.13)',
  success: '#71C29A',
  successSoft: 'rgba(113,194,154,0.13)',
  inputLine: '#2A3452',
  track: '#232C45',
  fill: '#1C2540',
  segment: '#111829',
  segmentOn: '#232C45',
  segmentOnText: '#EEF1F8',
};

// The brand band: Midnight -> Summit blue -> Sky -> Dawn, at 120deg. Only the sign-in
// splash still uses it; signed-in screens are plain.
// dawnBand[1] is the fallback fill and brandGradient the CSS gradient (LoginScreen, and the
// cold-start splash in App.js); change both together.
export const dawnBand = ['#141E46', '#325AA0', '#5AAADC', '#F0B450'];
export const brandGradient =
  'linear-gradient(120deg, #141E46 0%, #325AA0 42%, #5AAADC 76%, #F0B450 100%)';

// The spacing, corner and type values LoginScreen's styles (and App.js's splash logo) are built
// from; the other screens write their numbers directly.
// One corner rule: cards and lists 14, buttons and chips capsules (RADIUS.xl: the logo tiles).
export const SPACING = { sm: 8, lg: 16, xl: 20, gutter: 16 };
export const RADIUS = { md: 14, xl: 20 };
export const TYPE = {
  hero: { fontSize: 28, fontWeight: '700', letterSpacing: -0.6 }, // sign-in titles
  sub: { fontSize: 13 },
};

// ---------- small colour helpers ----------
// Colours are written as hex text: '#325AA0' = red 0x32, green 0x5A, blue 0xA0 (each 0-255).

// rgbOf('#325AA0') -> [50, 90, 160]. A short '#abc' means '#aabbcc'.
function rgbOf(hex) {
  let digits = String(hex).replace('#', '');
  if (digits.length === 3) {
    digits =
      digits[0] + digits[0] + digits[1] + digits[1] + digits[2] + digits[2];
  }
  const red = parseInt(digits.slice(0, 2), 16);
  const green = parseInt(digits.slice(2, 4), 16);
  const blue = parseInt(digits.slice(4, 6), 16);
  return [red, green, blue];
}

// One number 0-255 -> two hex digits, e.g. 160 -> 'A0'. Numbers outside 0-255 are held inside.
function hexDigits(value) {
  let number = Math.round(value);
  if (number < 0) number = 0;
  if (number > 255) number = 255;
  return number.toString(16).padStart(2, '0').toUpperCase();
}

// hexOf([50, 90, 160]) -> '#325AA0'
function hexOf(rgb) {
  return '#' + hexDigits(rgb[0]) + hexDigits(rgb[1]) + hexDigits(rgb[2]);
}

// alpha('#325AA0', 0.12) -> 'rgba(50,90,160,0.12)': the colour, see-through
export function alpha(hex, opacity) {
  const rgb = rgbOf(hex);
  return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + opacity + ')';
}

// mix: move each channel of `from` a part of the way towards `to`.
//   amount 0 = all `from`, 1 = all `to`
function mix(from, to, amount) {
  const a = rgbOf(from);
  const b = rgbOf(to);
  return hexOf([
    a[0] + (b[0] - a[0]) * amount,
    a[1] + (b[1] - a[1]) * amount,
    a[2] + (b[2] - a[2]) * amount,
  ]);
}

// shade: darken (amount > 0, mixes in black) or lighten (amount < 0, mixes in white).
//   shade('#325AA0', 0.2) -> 20% darker. Returns lower-case hex.
export function shade(hex, amount) {
  if (amount > 0) {
    return mix(hex, '#000000', amount).toLowerCase();
  }
  return mix(hex, '#FFFFFF', -amount).toLowerCase();
}

// tintOver: a colour laid over another at `amount` (0-1), as one solid colour.
//   tintOver(courseColour, cardColour, 0.1) -> a pale card background in the course colour
export function tintOver(color, under, amount) {
  return mix(under, color, amount);
}

// ---------- readable text (the WCAG contrast rule) ----------

// How bright a colour looks, from 0 (black) to 1 (white). This is the standard WCAG
// formula: each channel is first converted to "linear light", then green counts the
// most because our eyes are most sensitive to it.
function luminance(hex) {
  const rgb = rgbOf(hex);
  const linear = [];
  for (let i = 0; i < 3; i += 1) {
    const channel = rgb[i] / 255;
    if (channel <= 0.04045) {
      linear.push(channel / 12.92);
    } else {
      linear.push(((channel + 0.055) / 1.055) ** 2.4);
    }
  }
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

// contrast: how readable one colour is on another, from 1 (same colour) to 21
// (black on white). Text needs at least 4.5 to be easy to read.
export function contrast(colorA, colorB) {
  const a = luminance(colorA);
  const b = luminance(colorB);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

// readableOn: text in `color` on the background `bg`, made darker (light mode) or
// lighter (dark mode) 5% at a time until it reaches a contrast of 4.5.
export function readableOn(color, bg, dark) {
  let result = color;
  for (let step = 1; step <= 20; step += 1) {
    if (contrast(result, bg) >= 4.5) {
      break;
    }
    if (dark) {
      result = shade(color, -0.05 * step);
    } else {
      result = shade(color, 0.05 * step);
    }
  }
  return result;
}

// chipColours: a component colour as a chip / icon tile:
//   { color: the colour, tint: a pale background, ink: readable text on that background }
export function chipColours(color, dark) {
  let tint;
  if (dark) {
    tint = tintOver(color, darkColors.card, 0.18);
  } else {
    tint = tintOver(color, lightColors.card, 0.14);
  }
  return { color: color, tint: tint, ink: readableOn(color, tint, dark) };
}

// ---------- course colours ----------
// Every course gets one of ten colours. Each colour has TEN SHADES, from very light
// (index 0) to very dark (index 9). Index 6 is the course colour itself.
// A course's components (Assignments, Quizzes, ...) are drawn in different shades of
// the course's colour.
//
// These shades were worked out once with the web app's colour formula (OKLCH) and are
// written here as plain values, so no colour maths runs in the app.
//
// The order matters: a course without a stored colour gets slot (courseId % 10),
// so course 10 is summit, course 11 ember, ...
// prettier-ignore
export const SCALES = {
  summit: [
    '#F0F5FF', '#DDE9FD', '#BDD2F6', '#98B8EF', '#749CDF',
    '#557FC9', '#325AA0', '#204585', '#13326A', '#09214C',
  ],
  ember: [
    '#FFF2ED', '#FDE1D7', '#F6C4B3', '#EDA388', '#DB7F5E',
    '#C2603B', '#A5451F', '#7C2800', '#5E1C00', '#431100',
  ],
  ochre: [
    '#FBF4EC', '#F4E5D5', '#E6CCAF', '#D6B081', '#C19154',
    '#A8742B', '#93600F', '#643E00', '#4C2E00', '#351F00',
  ],
  glacier: [
    '#EEF6FE', '#D8EBF9', '#B5D6F0', '#8BBEE5', '#60A3D4',
    '#3A87BD', '#1D6FA3', '#004C76', '#00395A', '#00273F',
  ],
  midnight: [
    '#F1F5FE', '#E0E8FB', '#C3D1F2', '#A2B7E8', '#809AD8',
    '#637EC1', '#1E326E', '#14255C', '#0B1949', '#050F34',
  ],
  petrol: [
    '#EEF7F9', '#DAECEF', '#B8D8DE', '#8FC1CC', '#65A7B5',
    '#408D9B', '#0F6674', '#00515D', '#003D46', '#002A31',
  ],
  forest: [
    '#F0F7F3', '#DDECE4', '#BED9CA', '#99C3AD', '#74A98E',
    '#538F72', '#2E6A4F', '#1A543B', '#0B402B', '#032C1C',
  ],
  burgundy: [
    '#FFF1F2', '#FCE0E1', '#F4C3C5', '#EAA1A5', '#D87D84',
    '#BF5E67', '#8A2E3B', '#78222F', '#601622', '#450A15',
  ],
  slate: [
    '#F2F6F8', '#E2E9EE', '#C7D3DC', '#A8BAC8', '#889FB0',
    '#6B8496', '#3E5566', '#324757', '#253845', '#172630',
  ],
  harbour: [
    '#F0F6FA', '#DEEAF3', '#BFD4E4', '#9CBCD4', '#78A1BF',
    '#5886A6', '#2B5876', '#204A66', '#143951', '#092739',
  ],
};

// The ten palette names in slot order: ['summit', 'ember', ...]
const SLOT_NAMES = Object.keys(SCALES);

// The index of the course colour itself inside each scale
const BASE = 6;

// HEX_DIGITS: the characters a hex colour may use after its '#', either case
const HEX_DIGITS = '0123456789abcdefABCDEF';

// isHex('#325AA0') / '#AbCdEf' -> true. Anything else (undefined, '', 'red', '#abc') -> false.
//   Callers: the course colour helpers below (exported for its unit test).
export function isHex(value) {
  const text = String(value || '');
  if (text.length !== 7 || text[0] !== '#') return false;
  return text
    .slice(1)
    .split('')
    .every(ch => HEX_DIGITS.includes(ch));
}

// slotOf: a course id -> its palette slot 0-9 (the last digit of the id)
function slotOf(courseId) {
  let slot = parseInt(courseId, 10) % 10;
  if (slot < 0) {
    slot = slot + 10; // a negative id still gives 0-9
  }
  return slot;
}

// How different two colours are: the distance between their red, green and blue values.
function colourDistance(hexA, hexB) {
  const a = rgbOf(hexA);
  const b = rgbOf(hexB);
  const red = a[0] - b[0];
  const green = a[1] - b[1];
  const blue = a[2] - b[2];
  return red * red + green * green + blue * blue;
}

// scaleOf: any colour -> the ten shades of the palette it belongs to.
// We look at every shade of every palette and pick the palette with the closest shade,
// so a colour stored on the server that is not exactly one of ours still lands in the
// right family (a light green lands in forest). Not a colour at all -> summit.
function scaleOf(color) {
  if (!isHex(color)) {
    return SCALES.summit;
  }
  let closestName = SLOT_NAMES[0];
  let closestDistance = Infinity;
  for (const name of SLOT_NAMES) {
    for (const shadeColour of SCALES[name]) {
      const distance = colourDistance(color, shadeColour);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestName = name;
      }
    }
  }
  return SCALES[closestName];
}

// assignCourseColours: one colour per course, different for each of the viewer's courses.
//   1. A course with a stored colour gets (the closest palette to) that colour.
//   2. Every other course gets the slot of its id; if that colour is already taken,
//      it moves on to the next free slot.
// The courses are sorted by id first, so the result never depends on their order.
//   courses - [{ courseId, color? }]
// Returns a Map: String(courseId) -> '#RRGGBB'
export function assignCourseColours(courses = []) {
  const result = new Map();
  const taken = []; // colours already given out

  const sorted = courses.slice(); // a copy, so the caller's array is not reordered
  sorted.sort((a, b) => Number(a.courseId) - Number(b.courseId));

  // 1. stored colours first
  for (const course of sorted) {
    if (isHex(course.color)) {
      const color = scaleOf(course.color)[BASE];
      result.set(String(course.courseId), color);
      taken.push(color);
    }
  }

  // 2. then everyone else, by slot
  for (const course of sorted) {
    if (result.has(String(course.courseId))) {
      continue;
    }
    let slot = slotOf(course.courseId);
    for (let tries = 0; tries < SLOT_NAMES.length; tries += 1) {
      const color = SCALES[SLOT_NAMES[slot]][BASE];
      if (!taken.includes(color)) {
        break;
      }
      slot = (slot + 1) % SLOT_NAMES.length; // try the next slot
    }
    const color = SCALES[SLOT_NAMES[slot]][BASE];
    result.set(String(course.courseId), color);
    taken.push(color);
  }
  return result;
}

// The colours given to the viewer's courses, so a course keeps the same colour on
// every screen. Filled by rememberCourses (called by useHome with the full course list).
const rememberedColours = new Map();

export function rememberCourses(courses) {
  const colours = assignCourseColours(courses);
  colours.forEach((color, courseId) => {
    rememberedColours.set(courseId, color);
  });
}

// componentShade: the colour of component number `index` out of `count`.
// Light mode spreads the components from shade 8 (deep) to shade 3 (light);
// dark mode from shade 2 to shade 5. One component alone gets shade 6 (light) / 4 (dark).
// A component with its own stored colour keeps that colour.
export function componentShade(courseBase, index, count, dark, stored) {
  if (isHex(stored)) {
    return stored;
  }
  const scale = scaleOf(courseBase);
  if (count <= 1) {
    if (dark) {
      return scale[4];
    }
    return scale[BASE];
  }
  let first = 8;
  let last = 3;
  if (dark) {
    first = 2;
    last = 5;
  }
  // spread the components evenly between the first and the last shade
  const position = first + ((last - first) * index) / (count - 1);
  return scale[Math.round(position)];
}

// componentColours: a Map componentId -> colour for one course's components.
//   course - { components: [{ componentId, color }] }, or null (an empty Map)
export function componentColours(course, base, dark) {
  const result = new Map();
  if (!course || !course.components) {
    return result;
  }
  const list = course.components;
  for (let i = 0; i < list.length; i += 1) {
    const component = list[i];
    result.set(
      component.componentId,
      componentShade(base, i, list.length, dark, component.color),
    );
  }
  return result;
}

// courseTextOf: the text colour that goes with a course accent.
// In dark mode a course draws with shade 4 and writes with shade 3; in light mode both
// are the course colour itself. Returns undefined for a colour not in any palette.
export function courseTextOf(accent) {
  const wanted = String(accent).toUpperCase();
  for (const name of SLOT_NAMES) {
    const scale = SCALES[name];
    if (scale[4] === wanted) {
      return scale[3];
    }
    if (scale[BASE] === wanted) {
      return scale[BASE];
    }
  }
  return undefined;
}

// courseColors: everything needed to draw one course.
//   courseId - the course's id
//   dark     - useTheme().dark
//   stored   - the course's own colour from the server (course.color), or undefined
// Returns:
//   base   - the course colour
//   scale  - its ten shades
//   accent - the colour to draw with in this theme (dark mode uses a lighter shade)
//   text   - the colour for coloured text
//   tint   - a pale card background in the course colour
export function courseColors(courseId, dark, stored) {
  let base;
  if (isHex(stored)) {
    base = scaleOf(stored)[BASE];
  } else if (rememberedColours.has(String(courseId))) {
    base = rememberedColours.get(String(courseId));
  } else {
    base = SCALES[SLOT_NAMES[slotOf(courseId)]][BASE];
  }
  const scale = scaleOf(base);

  let accent = base;
  let text = base;
  let tint = tintOver(base, lightColors.card, 0.1);
  if (dark) {
    accent = scale[4];
    text = scale[3];
    tint = tintOver(accent, darkColors.card, 0.16);
  }
  return { base: base, scale: scale, accent: accent, text: text, tint: tint };
}

// shadesOf: componentId -> colour for a course object ({ courseId, color, components })
export function shadesOf(course, dark) {
  let courseId;
  let stored;
  if (course) {
    courseId = course.courseId;
    stored = course.color;
  }
  const base = courseColors(courseId, dark, stored).base;
  return componentColours(course, base, dark);
}

// ---------- light / dark mode, shared through Context ----------
// mode: 'system' follows the phone; the user can also force 'light' or 'dark'.
// The choice is saved in AsyncStorage so it survives a restart.
const MODE_KEY = 'themeMode';

// A Context lets every screen read the theme without passing it down as props.
const ThemeContext = createContext({
  dark: false,
  mode: 'system',
  colors: lightColors,
  chooseMode: () => {},
});

// ThemeProvider wraps the whole app (App.js) and gives { dark, mode, colors, chooseMode }.
export function ThemeProvider({ children }) {
  const phoneScheme = useColorScheme(); // 'light' | 'dark' (the phone's setting)
  const [mode, setMode] = useState('system');

  // read the saved choice once, when the app starts
  useEffect(() => {
    AsyncStorage.getItem(MODE_KEY)
      .then(saved => {
        if (saved) {
          setMode(saved);
        }
      })
      .catch(() => {});
  }, []);

  // The value every screen reads with useTheme().
  // useMemo keeps the SAME object until the mode or the phone's setting changes.
  // Every component that calls useTheme() re-renders when this object changes, so a new
  // object on every render would redraw the whole app for nothing.
  const value = useMemo(() => {
    let dark = false;
    if (mode === 'dark') {
      dark = true;
    } else if (mode === 'system' && phoneScheme === 'dark') {
      dark = true;
    }

    let colors = lightColors;
    if (dark) {
      colors = darkColors;
    }

    // the user picked 'system', 'light' or 'dark' (Profile > Appearance)
    function chooseMode(next) {
      setMode(next);
      AsyncStorage.setItem(MODE_KEY, next).catch(() => {});
    }

    return { dark: dark, mode: mode, colors: colors, chooseMode: chooseMode };
  }, [mode, phoneScheme]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

// useTheme: any component calls this to get { dark, mode, colors, chooseMode }
export function useTheme() {
  return useContext(ThemeContext);
}

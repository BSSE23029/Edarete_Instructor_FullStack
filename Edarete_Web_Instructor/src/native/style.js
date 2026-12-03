// React Native style objects -> CSS for the browser.
//
// The app's StyleSheet.create({...}) blocks are kept exactly as they were written for the phone.
// This file is what lets them work on a web page: every component in native/ runs its `style`
// prop through toCss() before handing it to a real HTML element.
//
// What differs between React Native styles and CSS:
//   - style can be an ARRAY (nested, with false/null holes)   -> flattened into one object
//   - paddingHorizontal / marginVertical / ...                -> the two CSS sides
//   - flex: 1 means "grow 1, shrink 1, basis 0"               -> written out in full
//   - lineHeight: 20 means 20px (CSS would read 20 as x20)    -> '20px'
//   - transform is a list: [{ translateY: 8 }, { scale: 2 }]  -> 'translateY(8px) scale(2)'
//   - shadowColor/shadowOffset/... and elevation (Android)    -> box-shadow
//   - fontVariant is a list                                   -> joined with spaces
//   - experimental_backgroundImage (a CSS gradient)           -> background-image
//   - a few phone-only keys (includeFontPadding, ...)         -> dropped
// An Animated value inside a style is read through its __getValue() (see animated.js).

// flattenStyle: any style prop -> one plain object (later entries win, like React Native).
export function flattenStyle(style) {
  if (!style) return {};
  if (Array.isArray(style)) {
    const out = {};
    for (const part of style) Object.assign(out, flattenStyle(part));
    return out;
  }
  if (typeof style === 'object') return style;
  return {};
}

// An Animated.Value (or interpolation) -> its current number; anything else unchanged.
function current(value) {
  if (value && typeof value.__getValue === 'function') return value.__getValue();
  return value;
}

const PX = v => (typeof v === 'number' ? `${v}px` : v);

// [{ translateX: 4 }, { rotate: '45deg' }, { scale: 1.2 }] -> 'translateX(4px) rotate(45deg) scale(1.2)'
function transformToCss(list) {
  if (!Array.isArray(list)) return list;
  return list
    .map(step => {
      const name = Object.keys(step)[0];
      const value = current(step[name]);
      const needsPx = name.startsWith('translate') || name === 'perspective';
      return `${name}(${needsPx ? PX(value) : value})`;
    })
    .join(' ');
}

// '#RRGGBB' + 0.15 -> 'rgba(r, g, b, 0.15)' (for shadowColor + shadowOpacity)
function withOpacity(color, opacity) {
  if (opacity === undefined || opacity === null) return color;
  const hex = /^#([0-9a-f]{6})$/i.exec(color || '');
  if (!hex) return color;
  const n = parseInt(hex[1], 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${opacity})`;
}

// Keys that only mean something on a phone: dropped on the web.
const DROP = new Set([
  'includeFontPadding',
  'textAlignVertical',
  'borderCurve',
  'tintColor',
  'overlayColor',
  'resizeMode',
  'shadowColor',
  'shadowOffset',
  'shadowOpacity',
  'shadowRadius',
  'elevation',
  'textShadowColor',
  'textShadowOffset',
  'textShadowRadius',
]);

// toCss: a React Native style prop -> a React DOM style object.
export function toCss(style) {
  const rn = flattenStyle(style);
  const css = {};
  for (const key in rn) {
    let value = current(rn[key]);
    if (value === undefined || value === null || DROP.has(key)) continue;
    switch (key) {
      case 'paddingHorizontal':
        css.paddingLeft = value;
        css.paddingRight = value;
        break;
      case 'paddingVertical':
        css.paddingTop = value;
        css.paddingBottom = value;
        break;
      case 'marginHorizontal':
        css.marginLeft = value;
        css.marginRight = value;
        break;
      case 'marginVertical':
        css.marginTop = value;
        css.marginBottom = value;
        break;
      case 'paddingStart':
        css.paddingInlineStart = value;
        break;
      case 'paddingEnd':
        css.paddingInlineEnd = value;
        break;
      case 'marginStart':
        css.marginInlineStart = value;
        break;
      case 'marginEnd':
        css.marginInlineEnd = value;
        break;
      case 'start':
        css.insetInlineStart = value;
        break;
      case 'end':
        css.insetInlineEnd = value;
        break;
      case 'flex':
        // React Native: flex > 0 = grow N, shrink 1, basis 0; flex 0 = fixed; flex -1 = shrink only
        if (typeof value === 'number') {
          if (value > 0) css.flex = `${value} 1 0%`;
          else if (value === 0) css.flex = '0 0 auto';
          else css.flex = '0 1 auto';
        } else css.flex = value;
        break;
      case 'lineHeight':
        css.lineHeight = PX(value);
        break;
      case 'transform':
        css.transform = transformToCss(value);
        break;
      case 'fontVariant':
        css.fontVariantNumeric = Array.isArray(value) ? value.join(' ') : value;
        break;
      case 'experimental_backgroundImage':
        css.backgroundImage = value;
        break;
      case 'fontWeight':
        css.fontWeight = String(value) === 'bold' ? 700 : String(value) === 'normal' ? 400 : value;
        break;
      case 'aspectRatio':
        css.aspectRatio = String(value);
        break;
      default:
        css[key] = value;
    }
  }

  // shadow* (iOS) or elevation (Android) -> one CSS box-shadow, unless boxShadow is set already
  if (!css.boxShadow && (rn.shadowColor || rn.elevation)) {
    const offset = rn.shadowOffset || { width: 0, height: rn.elevation ? Math.ceil(rn.elevation / 2) : 0 };
    const radius = rn.shadowRadius !== undefined ? rn.shadowRadius : (rn.elevation || 0) * 1.5;
    const opacity = rn.shadowOpacity !== undefined ? rn.shadowOpacity : rn.elevation ? 0.18 : 1;
    const color = withOpacity(rn.shadowColor || '#000000', opacity);
    if (radius || offset.width || offset.height) {
      css.boxShadow = `${offset.width}px ${offset.height}px ${radius}px ${color}`;
    }
  }
  if (rn.textShadowColor) {
    const o = rn.textShadowOffset || { width: 0, height: 0 };
    css.textShadow = `${o.width}px ${o.height}px ${rn.textShadowRadius || 0}px ${rn.textShadowColor}`;
  }
  return css;
}

// What the shared components have in common: style helpers and the looks of "something you
// can press".

// a style, or a (nested) array of styles with false/null holes -> one plain object
export const flat = style => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));

// the inner tap wins: a control inside a pressable row must not also press the row
export const tap = handler => event => {
  event.stopPropagation();
  if (handler) handler(event);
};

export const focusRing = { '&.Mui-focusVisible': { boxShadow: '0 0 0 2px #5aaadc' } };
export const pressed = { '&:active': { transform: 'scale(0.97)', opacity: 0.85 } };
// the light veil over a pressable's own colour
export const hoverVeil = {
  '@media (hover: hover)': {
    '&:hover': {
      backgroundImage: 'linear-gradient(rgba(120,130,160,0.07), rgba(120,130,160,0.07))',
    },
  },
};
export const quietScrollbar = {
  scrollbarWidth: 'thin',
  scrollbarColor: 'rgba(120,130,160,0.45) transparent',
};

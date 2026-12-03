import { alpha, courseTextOf, shade, tintOver } from '../../theme';

// courseTone: the colours a course colour is drawn with on a chip or an icon tile
// (the wireframe's --cc-tint / --cc-text / --cc-line). Component colours use chipColours instead.
//   color  the course colour, a hex string
//   dark   true in dark mode
//   card   the card colour the tint is mixed over (colors.card)
// Returns { tint, text, line }:
//   tint  a soft background: the colour at 10% over the card (16% in dark mode)
//   text  the text colour: the course colour itself, or in dark mode its lighter shade
//   line  a thin border: the colour at 35% opacity
export function courseTone(color, dark, card) {
  let text = color;
  if (dark) {
    // a lighter shade that reads on a dark card; darken by 20% if the course has none
    text = courseTextOf(color) || shade(color, -0.2);
  }
  return {
    tint: tintOver(color, card, dark ? 0.16 : 0.1),
    text: text,
    line: alpha(color, 0.35),
  };
}

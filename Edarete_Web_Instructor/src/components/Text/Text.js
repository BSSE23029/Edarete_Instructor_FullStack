import React, { createContext, useContext } from 'react';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { flat, tap } from '../style';

// true inside another Text, which then keeps the outer font size
const Nested = createContext(false);

// Text: MUI's Typography as an inline span, keeping line breaks.
//   children       the words to show
//   style          a CSS style object (or an array of them)
//   numberOfLines  cut the text to this many lines, ending with "..."
//   onPress        makes the text tappable (for example "Resend code" on the login screen)
//   testID         a name tests use to find this text
export default function Text({ children, style, numberOfLines, onPress, testID }) {
  const nested = useContext(Nested);
  let own = { whiteSpace: 'pre-wrap' };
  if (numberOfLines === 1) {
    own = { display: 'block', minWidth: 0, maxWidth: '100%' }; // noWrap does the rest
  } else if (numberOfLines) {
    own = {
      ...own,
      display: '-webkit-box',
      WebkitLineClamp: numberOfLines,
      WebkitBoxOrient: 'vertical',
      overflow: 'hidden',
    };
  }
  const css = { ...own, ...(nested && { fontSize: 'inherit' }), ...flat(style) };
  const content = <Nested.Provider value>{children}</Nested.Provider>;

  if (onPress) {
    return (
      <Link
        component="button"
        type="button"
        variant="body1"
        color="inherit"
        underline="none"
        noWrap={numberOfLines === 1}
        onClick={tap(onPress)}
        style={{ textAlign: 'left', ...css }}
        data-testid={testID}
      >
        {content}
      </Link>
    );
  }
  return (
    <Typography
      component="span"
      noWrap={numberOfLines === 1}
      style={css}
      data-testid={testID}
    >
      {content}
    </Typography>
  );
}

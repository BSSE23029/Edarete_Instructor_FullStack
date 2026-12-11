// A box you can tap that is not drawn as a button (MUI ButtonBase as a flex column). Used by the
// sign-in, home and form screens. A row layout, gap, border... go in `style`.
import React from 'react';
import ButtonBase from '@mui/material/ButtonBase';
import { focusRing, hoverVeil, tap } from '../components/style';

export default function Tappable({ ref, onPress, style, sx, testID, children }) {
  return (
    <ButtonBase
      ref={ref}
      component="div"
      onClick={tap(onPress)}
      data-testid={testID}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        justifyContent: 'flex-start',
        flexShrink: 0,
        minWidth: 0,
        ...hoverVeil,
        ...focusRing,
        ...sx,
      }}
      style={style}
    >
      {children}
    </ButtonBase>
  );
}

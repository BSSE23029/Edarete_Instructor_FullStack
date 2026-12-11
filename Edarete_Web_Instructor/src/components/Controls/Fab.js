import React from 'react';
import MuiFab from '@mui/material/Fab';
import Text from '../Text';
import Icon from '../Icon';
import { useTheme } from '../../theme';
import { focusRing, hoverVeil, pressed, tap } from '../style';

// Fab: the floating action button: a "+" and a label, pinned to the bottom-right corner
// with a shadow. Pass it to <Screen fab={...}>, which draws it on top of the page.
//   label    the text ("New assessment")
//   onPress  called when the button is tapped
//   testID   a name tests use to find the button
export function Fab({ label, onPress, testID }) {
  const { colors } = useTheme();
  return (
    <MuiFab
      variant="extended"
      onClick={tap(onPress)}
      data-testid={testID}
      sx={{
        position: 'absolute',
        right: 24,
        bottom: 24,
        zIndex: 3,
        height: 'auto',
        minHeight: 0,
        minWidth: 0,
        padding: '12px 18px',
        gap: '6px',
        borderRadius: '10px',
        textTransform: 'none',
        backgroundColor: colors.primary,
        boxShadow: '0 6px 12px rgba(30,50,110,0.22)',
        '&:hover': { backgroundColor: colors.primary },
        ...hoverVeil,
        ...pressed,
        ...focusRing,
      }}
    >
      <Icon name="add" size={14} color={colors.onPrimary} />
      <Text style={{ fontSize: 15, fontWeight: 600, color: colors.onPrimary }}>{label}</Text>
    </MuiFab>
  );
}

import React from 'react';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Text from '../Text';
import Icon from '../Icon';
import { useTheme } from '../../theme';
import { focusRing, hoverVeil, tap } from '../style';
import shared from './styles';

// OptionRow: one choice in a list, drawn as a card with a title and an optional second line.
// The picked choice gets an accent border, a soft accent background and a tick.
//   title     the main line
//   sub       an optional muted line under the title
//   selected  true = this is the picked choice
//   onPress   called when the card is tapped
//   testID    a name tests use to find the card
export function OptionRow({ title, sub, selected, onPress, testID }) {
  const { colors } = useTheme();
  // picked: accent border on accent-soft; not picked: plain grey card
  const background = selected ? colors.primaryTint : colors.fill;
  return (
    <ListItemButton
      component="div"
      onClick={tap(onPress)}
      data-testid={testID}
      sx={{
        flexGrow: 0,
        flexShrink: 0,
        gap: '12px',
        padding: '14px',
        borderWidth: '1.5px',
        borderStyle: 'solid',
        borderRadius: '12px',
        borderColor: selected ? colors.primary : 'transparent',
        backgroundColor: background,
        '&:hover': { backgroundColor: background },
        ...hoverVeil,
        ...focusRing,
      }}
    >
      <ListItemText
        disableTypography
        sx={{ m: 0, flex: '1 1 0%', minWidth: 0, display: 'flex', flexDirection: 'column' }}
      >
        <Text style={{ fontSize: 15, fontWeight: 500, color: colors.ink }}>{title}</Text>
        {sub ? <Text style={[shared.small, { color: colors.inkMute }]}>{sub}</Text> : null}
      </ListItemText>
      {selected ? <Icon name="checkmark" size={18} color={colors.primary} /> : null}
    </ListItemButton>
  );
}

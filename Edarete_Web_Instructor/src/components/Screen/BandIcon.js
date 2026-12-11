import React from 'react';
import IconButton from '@mui/material/IconButton';
import Icon from '../Icon';
import { useTheme } from '../../theme';
import { focusRing, tap } from '../style';

// BandIcon: a tappable icon in the header's top row, in the accent colour.
//   name     the icon name, e.g. 'ellipsis-vertical' (three dots) or 'share-outline'
//   onPress  called when tapped
//   testID   an id for tests
export function BandIcon({ name, onPress, testID }) {
  const { colors } = useTheme();
  return (
    <IconButton onClick={tap(onPress)} data-testid={testID} sx={{ p: 0, flexShrink: 0, ...focusRing }}>
      <Icon name={name} size={22} color={colors.primary} />
    </IconButton>
  );
}

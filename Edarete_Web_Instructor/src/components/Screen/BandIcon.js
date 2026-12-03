import React from 'react';
import { Pressable } from '../../native';
import Icon from '../Icon';
import { useTheme } from '../../theme';

// BandIcon: a tappable icon in the header's top row, in the accent colour.
//   name     the icon name, e.g. 'ellipsis-vertical' (three dots) or 'share-outline'
//   onPress  called when tapped
//   testID   an id for tests
export function BandIcon({ name, onPress, testID }) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} hitSlop={10} testID={testID}>
      <Icon name={name} size={22} color={colors.primary} />
    </Pressable>
  );
}

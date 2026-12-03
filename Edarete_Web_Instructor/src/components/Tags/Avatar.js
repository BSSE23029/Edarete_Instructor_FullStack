import React from 'react';
import { StyleSheet, View } from '../../native';
import Text from '../Text';
import { useTheme } from '../../theme';
import { wordsOf } from '../../logic/format';

// The circle diameter and the initials' font size for each `size` (sm 26, md 34, lg 72).
const SIZES = {
  sm: { diameter: 26, fontSize: 11 },
  md: { diameter: 34, fontSize: 13 },
  lg: { diameter: 72, fontSize: 26 },
};

// The first letters of the first two words, in capitals ("Ali Raza Khan" -> "AR"); '?' if empty.
// Words are split at any spaces (wordsOf): "  Ali   Raza" -> "AR".
function initialsOf(name) {
  const words = wordsOf(String(name || '?'));
  let initials = '';
  for (const word of words) {
    initials = initials + word[0];
    if (initials.length === 2) {
      break;
    }
  }
  return initials.toUpperCase();
}

// Avatar: a round badge with a person's initials (.avatar).
//   name  the person's name
//   size  'sm' | 'md' (default) | 'lg'
export function Avatar({ name, size = 'md' }) {
  const { colors } = useTheme();
  const { diameter, fontSize } = SIZES[size];
  return (
    <View
      style={[
        styles.avatar,
        {
          width: diameter,
          height: diameter,
          borderRadius: diameter / 2,
          backgroundColor: colors.primaryTint,
        },
      ]}
    >
      <Text
        style={[styles.initials, { fontSize: fontSize, color: colors.primary }]}
      >
        {initialsOf(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center' },
  initials: { fontWeight: '600' },
});

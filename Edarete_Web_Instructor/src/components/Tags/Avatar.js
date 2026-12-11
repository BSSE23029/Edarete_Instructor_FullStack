import React from 'react';
import MuiAvatar from '@mui/material/Avatar';
import { useTheme } from '../../theme';
import { wordsOf } from '../../logic/shared/text';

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
    <MuiAvatar
      sx={{
        width: diameter,
        height: diameter,
        fontSize,
        fontWeight: 600,
        lineHeight: 'normal',
        backgroundColor: colors.primaryTint,
        color: colors.primary,
      }}
    >
      {initialsOf(name)}
    </MuiAvatar>
  );
}

import React from 'react';
import Stack from '@mui/material/Stack';
import { useWide } from '../../hooks/ui/useWide';

// ButtonRow: two buttons side by side (each with `pair`), e.g. Previous / Save, next.
// On a desktop window the pair keeps a button's size and sits at the right end, where a web
// form puts its actions (on a phone they share the full width).
export function ButtonRow({ children }) {
  const wide = useWide();
  return (
    <Stack
      direction="row"
      style={{ gap: 10, ...(wide && { alignSelf: 'flex-end', width: 440, maxWidth: '100%' }) }}
    >
      {children}
    </Stack>
  );
}

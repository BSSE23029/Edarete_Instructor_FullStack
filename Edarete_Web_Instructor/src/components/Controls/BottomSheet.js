import React from 'react';
import Dialog from '@mui/material/Dialog';
import Drawer from '@mui/material/Drawer';
import Stack from '@mui/material/Stack';
import Text from '../Text';
import { useWide } from '../../hooks/ui/useWide';
import { useTheme, alpha } from '../../theme';
import { quietScrollbar } from '../style';

// BottomSheet: a panel that slides up from the bottom over a darkened screen (MUI Drawer).
// On a desktop window it is a centred dialog instead (MUI Dialog).
//   visible    true = the sheet is shown
//   onClose    called when the backdrop is tapped or Escape is pressed; it should set
//              `visible` back to false
//   title      the heading; left out = no heading row
//   right      an optional element shown to the right of the title
//   children   the body of the sheet; it scrolls when it is long
//   scrollRef  an optional ref to the scrolling element (a DOM node)
//   testID     a name tests use to find the sheet; the backdrop gets `${testID}-scrim`
export function BottomSheet({
  visible,
  onClose,
  title,
  right,
  children,
  scrollRef,
  testID,
}) {
  const { colors } = useTheme();
  const wide = useWide();

  const paper = {
    'data-testid': testID,
    sx: {
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      backgroundColor: colors.card,
      paddingBottom: '22px',
      ...(wide
        ? {
            margin: '0 16px',
            maxWidth: 560,
            maxHeight: '80%',
            borderRadius: '14px',
            paddingTop: '6px',
            boxShadow: '0 24px 64px rgba(13,18,34,0.28)',
          }
        : {
            maxWidth: 720,
            maxHeight: '85%',
            margin: '0 auto',
            borderTopLeftRadius: '20px',
            borderTopRightRadius: '20px',
            paddingTop: '8px',
          }),
    },
  };
  const backdrop = {
    'data-testid': testID ? `${testID}-scrim` : undefined,
    sx: { backgroundColor: wide ? 'rgba(21,24,29,0.38)' : alpha('#000000', 0.32) },
  };

  const body = (
    <>
      {/* the small grey handle at the top (a dialog has none) */}
      {wide ? null : (
        <Stack
          style={{
            width: 36,
            height: 5,
            borderRadius: 3,
            alignSelf: 'center',
            backgroundColor: colors.chevron,
          }}
        />
      )}
      {title ? (
        <Stack
          direction="row"
          style={{
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingInline: 16,
            paddingTop: 14,
          }}
        >
          <Text style={{ fontSize: 17, fontWeight: 600, color: colors.ink }}>{title}</Text>
          {right}
        </Stack>
      ) : null}
      <Stack
        ref={scrollRef}
        data-sheet-scroll=""
        style={{ flex: '0 1 auto', minHeight: 0, overflowY: 'auto', ...quietScrollbar }}
      >
        <Stack style={{ paddingInline: 16, paddingTop: 14, gap: 12 }}>{children}</Stack>
      </Stack>
    </>
  );

  const common = {
    open: Boolean(visible),
    onClose: () => onClose && onClose(),
    transitionDuration: 260,
    slotProps: { paper, backdrop },
    // a click inside the sheet must not reach whatever row opened it
    onClick: e => e.stopPropagation(),
  };

  if (wide) {
    return <Dialog {...common}>{body}</Dialog>;
  }
  return (
    // above the form dialogs, which a sheet can be opened from
    <Drawer anchor="bottom" {...common} sx={{ zIndex: theme => theme.zIndex.modal }}>
      {body}
    </Drawer>
  );
}

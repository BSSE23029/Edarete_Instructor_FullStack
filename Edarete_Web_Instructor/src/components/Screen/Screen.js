import React from 'react';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import { useWide } from '../../hooks/ui/useWide';
import { useTheme } from '../../theme';
import { usePullToRefresh } from '../../ui/usePullToRefresh';
import { quietScrollbar } from '../style';
import { StateView } from './StateView';

// Screen: the frame every screen is drawn inside. It handles the page background, scrolling,
// and the loading / error / empty states.
//   children  the screen's content
//   header    a Band or TopBar drawn at the top
//   fab       a floating button, drawn on top of everything
//   scroll    true (default) = the content scrolls; false = the screen brings its own
//             scrolling list
//   load      a data hook's result { data, loading, error, reload, refreshing }; until
//             `data` arrives, a StateView (skeleton / error / empty) is shown instead
//   refresh   true = pull down to reload (uses load.reload)
//   testID    an id for tests
export default function Screen({
  children,
  header,
  fab,
  scroll = true,
  load,
  refresh,
  testID,
}) {
  const { colors } = useTheme();
  const wide = useWide();

  // What goes in the body: a StateView while waiting for data, else the children.
  // (Loaded but empty must not leave a blank page, so `empty` is set when nothing came.)
  let body = children;
  if (load && !load.data) {
    body = (
      <StateView
        loading={load.loading}
        error={load.error}
        onRetry={load.reload}
        empty={!load.loading && !load.error}
        emptyTitle="Nothing to show"
        emptyText="The server sent nothing back. Pull down or try again later."
      />
    );
  }

  // Pull-to-refresh, only when asked for and there is something to reload.
  const canRefresh = Boolean(refresh && load);
  const refreshing = Boolean(canRefresh && load.refreshing);
  const pullHandlers = usePullToRefresh(canRefresh ? load.reload : undefined, refreshing);

  // Padding around the body: a little more on top under a header,
  // and extra at the bottom so a floating button never covers the last row.
  const bodyStyle = {
    paddingInline: 16,
    gap: 16,
    paddingTop: header ? 8 : 4,
    paddingBottom: fab ? 84 : 28,
  };
  // A desktop window gets roomier page margins and more space between blocks
  if (wide) {
    bodyStyle.gap = 20;
    bodyStyle.paddingBottom = fab ? 96 : 40;
  }

  let main;
  if (scroll) {
    main = (
      <Stack
        {...pullHandlers}
        style={{
          flex: '1 1 0%',
          minHeight: 0,
          overflowX: 'hidden',
          overflowY: 'auto',
          ...quietScrollbar,
        }}
      >
        {refreshing ? <LinearProgress sx={{ height: '3px', flexShrink: 0 }} /> : null}
        <Stack style={{ flexGrow: 1 }}>
          {header}
          <Stack style={bodyStyle}>{body}</Stack>
        </Stack>
      </Stack>
    );
  } else {
    main = (
      <>
        {header}
        <Stack style={{ flex: 1 }}>{body}</Stack>
      </>
    );
  }

  return (
    <Stack style={{ flex: 1, backgroundColor: colors.page }} data-testid={testID}>
      {main}
      {fab}
    </Stack>
  );
}

// Is the window wide (desktop layout), and does the computer prefer dark?
// Used by: AppRoutes, BottomSheet, ButtonRow, LoginScreen, Screen, theme.
import useMediaQuery from '@mui/material/useMediaQuery';

// true on a desktop-sized window (the theme's `md` breakpoint, 900px)
export function useWide() {
  return useMediaQuery('(min-width: 900px)', { noSsr: true });
}

export function usePrefersDark() {
  return useMediaQuery('(prefers-color-scheme: dark)', { noSsr: true });
}

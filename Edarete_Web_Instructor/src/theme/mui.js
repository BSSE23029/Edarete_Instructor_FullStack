// The MUI theme, built from the tokens in ./index.js. ./index.js stays the source of truth:
// useTheme() there still gives { dark, mode, colors, chooseMode }; MuiRoot turns the same
// light/dark choice into MUI's theme. In sx, the tokens are also reachable as 'app.<name>'.
import React, { useMemo } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import GlobalStyles from '@mui/material/GlobalStyles';
import { ThemeProvider as MuiThemeProvider, createTheme } from '@mui/material/styles';
import { RADIUS, darkColors, lightColors, useTheme } from './index';

const FONT = "'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif";

export function makeMuiTheme(dark) {
  const c = dark ? darkColors : lightColors;
  const tone = (main, light) => ({ main, light, dark: main, contrastText: c.onPrimary });
  const text = { letterSpacing: 0, lineHeight: 'normal' };
  return createTheme({
    palette: {
      mode: dark ? 'dark' : 'light',
      primary: tone(c.primary, c.primaryTint),
      error: tone(c.error, c.errorSoft),
      warning: tone(c.warning, c.warningSoft),
      success: tone(c.success, c.successSoft),
      background: { default: c.page, paper: c.card },
      text: { primary: c.ink, secondary: c.inkMute, disabled: c.faint },
      divider: c.line,
      action: { hover: 'rgba(120,130,160,0.07)', selected: c.fill },
      app: c, // every token by its own name, e.g. sx={{ bgcolor: 'app.fill' }}
    },
    // 900px is where the app turns into its desktop layout (hooks/ui/useWide.js)
    breakpoints: { values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 } },
    shape: { borderRadius: 8 }, // buttons and inputs; cards and lists are 12px (below)
    typography: {
      fontFamily: FONT,
      fontSize: 14,
      allVariants: { letterSpacing: 0 },
      body1: { ...text, fontSize: 14 },
      body2: { ...text, fontSize: 13 },
      caption: { ...text, fontSize: 12 },
      button: { ...text, fontSize: 14, fontWeight: 600, textTransform: 'none' },
    },
    components: {
      MuiButtonBase: { defaultProps: { disableRipple: true } },
      MuiButton: {
        defaultProps: { disableElevation: true, variant: 'contained' },
        styleOverrides: { root: { minWidth: 0, gap: 6 } },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: { root: { backgroundImage: 'none' } }, // no dark-mode overlay
      },
      MuiCard: {
        defaultProps: { variant: 'outlined' },
        styleOverrides: { root: { borderRadius: 12 } },
      },
      // Stack is the app's <View>: these are the defaults React Native gave every View
      MuiStack: {
        defaultProps: { useFlexGap: true },
        styleOverrides: { root: { position: 'relative', minWidth: 0, minHeight: 0, flexShrink: 0 } },
      },
      MuiTypography: { styleOverrides: { root: { overflowWrap: 'break-word' } } },
      MuiDialog: { styleOverrides: { paper: { borderRadius: RADIUS.md } } },
      MuiOutlinedInput: { styleOverrides: { notchedOutline: { borderColor: c.inputLine } } },
    },
  });
}

// The rules for the page itself.
function pageStyles(theme) {
  return {
    'html, body, #root': { height: '100%', margin: 0 },
    body: {
      WebkitFontSmoothing: 'antialiased',
      WebkitTapHighlightColor: 'transparent',
      overscrollBehavior: 'none',
      // CssBaseline would give body a 1.5 line height, which every unstyled text inherits
      lineHeight: 'normal',
      fontSize: 16,
      backgroundColor: theme.palette.background.default,
    },
    '#root': { display: 'flex', flexDirection: 'column' },
    '@media (prefers-reduced-motion: reduce)': {
      '*, *::before, *::after': {
        animationDuration: '0.01ms !important',
        transitionDuration: '0.01ms !important',
      },
    },
  };
}

// MuiRoot: inside the app's ThemeProvider, so Profile > Appearance drives MUI too.
export function MuiRoot({ children }) {
  const { dark } = useTheme();
  const theme = useMemo(() => makeMuiTheme(dark), [dark]);
  return (
    <MuiThemeProvider theme={theme}>
      <CssBaseline enableColorScheme />
      <GlobalStyles styles={pageStyles(theme)} />
      {children}
    </MuiThemeProvider>
  );
}

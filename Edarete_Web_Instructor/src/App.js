import React from 'react';
import { Provider } from 'react-redux';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { store } from './store';
import { ThemeProvider } from './theme';
import { MuiRoot } from './theme/mui';
import { AlertHost } from './ui/alert';
import { ErrorBoundary } from './components/Screen';
import AppRoutes from './shell/AppRoutes';

// A data router, because "Discard changes?" needs useBlocker. The routes themselves are in
// shell/AppRoutes.js. BASE_URL is '/' in development, '/<repo>/' on GitHub Pages
// (scripts/deployPages.sh also publishes index.html as 404.html, so deep links load the app).
const router = createBrowserRouter(
  [
    {
      path: '*',
      element: (
        <ErrorBoundary>
          <AppRoutes />
        </ErrorBoundary>
      ),
    },
  ],
  { basename: import.meta.env.BASE_URL },
);

// The app is a stack of providers around the router:
//   ErrorBoundary - a crash shows a "Try again" screen instead of closing the app
//   Provider      - the Redux store (the signed-in session)
//   ThemeProvider - Edarete colours, light or dark (Lecture 9 Context)
//   MuiRoot       - the same colours as MUI's theme (theme/mui.js)
export default function App() {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <ThemeProvider>
          <MuiRoot>
            <RouterProvider router={router} />
            <AlertHost />
          </MuiRoot>
        </ThemeProvider>
      </Provider>
    </ErrorBoundary>
  );
}

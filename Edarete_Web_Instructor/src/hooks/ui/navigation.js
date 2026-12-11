// Navigation on top of React Router (paths: src/routes.js): back, form dialogs, reload on return,
// unsaved changes.
// Used by: AppRoutes, ComponentFormScreen, CourseActions, CourseScreen, CourseStaffScreen,
// ItemScreen, MarksScreen, NewAssessmentScreen, RolePickerScreen, StudentScreen,
// StudentWorkScreen.
import { paths, tabOf } from '../../routes';
import { useNavigate, useLocation, useResolvedPath, useBlocker } from 'react-router-dom';
import { useCallback, createContext, useContext, useRef, useEffect } from 'react';
import { showAlert } from '../../ui/alert';

// the position of the current entry in this app's history (React Router keeps it)
const historyIndex = () => window.history.state?.idx ?? 0;

// ---------- going back ----------

// history position -> pathname, noted by the shell (AppRoutes) after every navigation
const trail = [];

export function rememberPath(pathname) {
  trail[historyIndex()] = pathname;
}

// the page above `pathname`: marks work -> marks -> item -> course -> the tab
function parentOf(pathname) {
  const parts = pathname.split('/').filter(Boolean);
  if (parts[0] === 'course') return paths.course('courses', parts[1]); // a form
  const last = parts[parts.length - 2];
  if (last === 'marks' && parts.length === 7) parts.pop();
  else if (parts[parts.length - 1] === 'marks') parts.pop();
  else if (parts.length > 2) parts.splice(-2);
  else parts.pop();
  return `/${parts.join('/')}`;
}

// goBack(): one step back. With nothing to go back to (a deep link), or on a page restored by
// switching tabs, it goes to the page above instead.
export function useGoBack() {
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const restored = Boolean(state?.restored);
  return useCallback(() => {
    if (historyIndex() > 0 && !restored) navigate(-1);
    else navigate(parentOf(pathname), { replace: true, state: { restored: true } });
  }, [navigate, pathname, restored]);
}

// popTo(path): back to `path` when it is the page before this one, else put it in this one's place
export function usePopTo() {
  const navigate = useNavigate();
  return useCallback(
    path => {
      const index = historyIndex();
      if (index > 0 && trail[index - 1] === path) navigate(-1);
      else navigate(path, { replace: true });
    },
    [navigate],
  );
}

// ---------- the forms (dialogs over a page) ----------

// openForm(paths.newAssessment(...)): the page underneath stays mounted
export function useOpenForm() {
  const navigate = useNavigate();
  const location = useLocation();
  return useCallback(
    to => navigate(to, { state: { background: location } }),
    [navigate, location],
  );
}

// Inside a form, after saving: finish(tab => path, state) closes the form and shows `path` in
// the tab the user came from.
export function useFinishForm() {
  const navigate = useNavigate();
  const background = useLocation().state?.background;
  return useCallback(
    (pathFor, state) => {
      const to = pathFor(tabOf(background ? background.pathname : '/courses'));
      if (background && background.pathname === to && historyIndex() > 0) navigate(-1);
      else navigate(to, { replace: true, state });
    },
    [navigate, background],
  );
}

// ---------- reload when the page comes back to the front ----------

// false while a form (or a student's work, for the mark list) covers the page
export const ScreenFocused = createContext(true);

export function useReloadOnFocus(reload) {
  const focused = useContext(ScreenFocused);
  const was = useRef(focused);
  useEffect(() => {
    if (focused && !was.current) reload();
    was.current = focused;
  }, [focused, reload]);
}

// ---------- "Discard changes?" ----------

// React Router allows only one blocker, so screens register here and the shell blocks.
const guards = new Set();

// the guard that a move to `next` would lose changes of: its page is left, not just covered
function guardFor(next) {
  for (const guard of guards) {
    const { dirty, path } = guard.current;
    const stays = next.pathname === path || next.pathname.startsWith(`${path}/`);
    if (dirty && !stays && !next.state?.background) return guard.current;
  }
  return null;
}

export function useConfirmLeave(hasChanges, message = 'Your changes are not saved.') {
  const path = useResolvedPath('.').pathname;
  const guard = useRef({});
  // written during render, so a navigation made by an effect after saving already sees it
  guard.current = { dirty: Boolean(hasChanges), path, message };
  useEffect(() => {
    guards.add(guard);
    return () => {
      guards.delete(guard);
    };
  }, []);
}

// Used once, by the shell.
export function useLeaveGuard() {
  const blocker = useBlocker(useCallback(({ nextLocation }) => Boolean(guardFor(nextLocation)), []));
  const asked = useRef(false);
  useEffect(() => {
    if (blocker.state !== 'blocked') {
      asked.current = false;
      return;
    }
    if (asked.current) return;
    asked.current = true;
    const guard = guardFor(blocker.location);
    showAlert('Discard changes?', guard?.message, [
      { text: 'Keep editing', style: 'cancel', onPress: () => blocker.reset() },
      { text: 'Discard', style: 'destructive', onPress: () => blocker.proceed() },
    ]);
  }, [blocker]);

  // closing the tab: the browser's own "Leave site?" question
  useEffect(() => {
    const onLeave = e => {
      if ([...guards].some(g => g.current.dirty)) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onLeave);
    return () => window.removeEventListener('beforeunload', onLeave);
  }, []);
}

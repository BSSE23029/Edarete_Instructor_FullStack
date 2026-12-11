// What is on the page: the auth gate, then the tabs, their detail pages and the forms.
//
// The auth gate (Lecture 8): the store decides which screens exist, so signing in or out
// switches screens without any navigate() call.
//   no token        -> the sign-in screen, at any URL (the URL is kept: deep links work)
//   token, no role  -> "Continue as" (pick a role)
//   token and role  -> the app itself, rebuilt when the role changes
import React, { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { Navigate, Route, Routes, matchPath, useLocation, useNavigate, useOutlet, useParams } from 'react-router-dom';
import Stack from '@mui/material/Stack';
import { ScreenFocused, rememberPath, useLeaveGuard } from '../hooks/navigation';
import { useWide } from '../hooks/useWide';
import { TABS, paths, tabOf } from '../routes';
import LoginScreen from '../screens/LoginScreen';
import RolePickerScreen from '../screens/RolePickerScreen';
import HomeScreen from '../screens/HomeScreen';
import CourseScreen from '../screens/CourseScreen';
import CoursesScreen from '../screens/CoursesScreen';
import MarkTabScreen from '../screens/MarkTabScreen';
import StudentsScreen from '../screens/StudentsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ItemScreen from '../screens/ItemScreen';
import MarksScreen from '../screens/MarksScreen';
import StudentWorkScreen from '../screens/StudentWorkScreen';
import StudentScreen from '../screens/StudentScreen';
import AuthSplit from './AuthSplit';
import FormDialog from './FormDialog';
import { BottomBar, Sidebar } from './TabBars';

const MAIN = {
  home: HomeScreen,
  courses: CoursesScreen,
  mark: MarkTabScreen,
  students: StudentsScreen,
  me: ProfileScreen,
};

// a new URL is a new screen, with fresh state
function Page({ screen: Screen }) {
  return <Screen key={useLocation().pathname} />;
}

// The mark list stays mounted (hidden) under a student's work, so unsaved marks and the
// chosen list survive going there and back.
function MarksLayer() {
  const { courseId, subComponentId } = useParams();
  const work = useOutlet();
  const focused = React.useContext(ScreenFocused);
  return (
    <React.Fragment key={`${courseId}/${subComponentId}`}>
      <Stack style={{ flex: '1 1 0%', display: work ? 'none' : 'flex' }}>
        <ScreenFocused.Provider value={focused && !work}>
          <MarksScreen />
        </ScreenFocused.Provider>
      </Stack>
      {work}
    </React.Fragment>
  );
}

// the student's name and enrolments come with the navigation, not the URL
function StudentPage() {
  const { pathname, state } = useLocation();
  if (!state?.enrolments) return <Navigate to={paths.tab(tabOf(pathname))} replace />;
  return <Page screen={StudentScreen} />;
}

function pageRoutes(tab) {
  const course = `${tab}/course/:courseId`;
  const item = `${course}/item/:subComponentId`;
  return (
    <React.Fragment key={tab}>
      <Route path={tab} element={<Page screen={MAIN[tab]} />} />
      <Route path={course} element={<Page screen={CourseScreen} />} />
      <Route path={item} element={<Page screen={ItemScreen} />} />
      <Route path={`${item}/marks`} element={<MarksLayer />}>
        <Route path=":enrollmentId" element={<Page screen={StudentWorkScreen} />} />
      </Route>
      <Route path={`${tab}/student/:regNo`} element={<StudentPage />} />
    </React.Fragment>
  );
}

// Signed in: the tab bar (a sidebar on a wide window) round the page, and the forms over it.
function Shell() {
  const location = useLocation();
  const navigate = useNavigate();
  const wide = useWide();

  const form = matchPath('/course/:courseId/:form', location.pathname);
  // opened directly (a deep link), a form lies over its course
  const page = form
    ? location.state?.background || { pathname: paths.course('courses', form.params.courseId) }
    : location;
  const tab = tabOf(page.pathname);
  const picker = page.pathname === paths.rolePicker;

  // where each tab was left, so switching back returns there
  const left = useRef({});
  if (!picker) left.current[tab] = page;

  const openTab = next => {
    if (next === tab) {
      if (page.pathname !== paths.tab(next)) navigate(paths.tab(next));
      return;
    }
    const last = left.current[next];
    if (last) navigate(last.pathname + (last.search || ''), { state: { ...last.state, restored: true } });
    else navigate(paths.tab(next));
  };

  if (picker) return <RolePickerScreen />;

  return (
    <Stack direction={wide ? 'row' : 'column'} style={{ flex: '1 1 0%' }}>
      {wide ? <Sidebar tab={tab} onTab={openTab} /> : null}
      <Stack style={{ flex: '1 1 0%', alignItems: 'center' }}>
        <Stack
          style={{
            flex: '1 1 0%',
            width: '100%',
            ...(wide && { maxWidth: 1080, padding: '12px 16px 0' }),
          }}
        >
          <ScreenFocused.Provider value={!form}>
            <Routes location={page}>
              {TABS.map(pageRoutes)}
              <Route path="*" element={<Navigate to={paths.tab('home')} replace />} />
            </Routes>
          </ScreenFocused.Provider>
        </Stack>
      </Stack>
      {wide ? null : <BottomBar tab={tab} onTab={openTab} />}
      {form ? <FormDialog /> : null}
    </Stack>
  );
}

export default function AppRoutes() {
  const { token, role } = useSelector(state => state.auth);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const wide = useWide();
  useLeaveGuard();

  useEffect(() => rememberPath(pathname));

  // signing out leaves the page behind: the next sign-in starts at Home
  const hadToken = useRef(Boolean(token));
  useEffect(() => {
    if (hadToken.current && !token) navigate(paths.tab('home'), { replace: true });
    hadToken.current = Boolean(token);
  }, [token, navigate]);

  let content;
  if (!token) {
    content = wide ? (
      <AuthSplit>
        <LoginScreen />
      </AuthSplit>
    ) : (
      <LoginScreen />
    );
  } else if (!role) {
    content = <RolePickerScreen />;
  } else {
    // the key is the role's id, so switching role rebuilds the app for that role
    content = <Shell key={role.user_role_designation_department_id} />;
  }
  return <Stack style={{ flex: '1 1 0%' }}>{content}</Stack>;
}

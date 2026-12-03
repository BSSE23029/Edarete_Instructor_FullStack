import React from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  View,
} from './native';
import { Provider, useSelector } from 'react-redux';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from './native/safe-area';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from './native/navigation';
import { createNativeStackNavigator } from './native/navigation';
import { createBottomTabNavigator, useWide } from './native/navigation';
import Icon from './components/Icon'; // Lucide icons, looked up by Ionicons-style names
import { store } from './store';
import {
  RADIUS,
  ThemeProvider,
  brandGradient,
  dawnBand,
  useTheme,
} from './theme';
import { ErrorBoundary } from './components/Screen';
// sign in (S1-S4)
import LoginScreen from './screens/LoginScreen';
import RolePickerScreen from './screens/RolePickerScreen';
// tabs: Home, Courses, Mark, Students, Me (Course shares a file with the Courses tab)
import HomeScreen from './screens/HomeScreen';
import CourseScreen from './screens/CourseScreen';
import CoursesScreen from './screens/CoursesScreen';
import MarkTabScreen from './screens/MarkTabScreen';
import StudentsScreen from './screens/StudentsScreen';
import ProfileScreen from './screens/ProfileScreen';
// detail screens
import ItemScreen from './screens/ItemScreen';
import MarksScreen from './screens/MarksScreen';
import StudentWorkScreen from './screens/StudentWorkScreen';
import StudentScreen from './screens/StudentScreen';
// forms (modals, no tab bar - the wireframe forms have none)
import ComponentFormScreen from './screens/ComponentFormScreen';
import NewAssessmentScreen from './screens/NewAssessmentScreen';
import CourseStaffScreen from './screens/CourseStaffScreen';
import Text from './components/Text';
import logoPng from './assets/logo.png'; // WEB CHANGE: an import instead of require()

// Two kinds of navigator:
//   Stack - screens on top of each other (open a screen = push, back = pop)
//   Tab   - the bottom tab bar
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// The options every stack uses: no built-in header (each screen draws its own Band or
// TopBar) and the theme's page colour behind the screens.
function stackOptions(colors) {
  return {
    headerShown: false,
    contentStyle: { backgroundColor: colors.page },
  };
}

// The detail screens. They are added to EVERY tab's stack, so
// navigation.navigate('Course', { courseId }) opens the course inside the current tab
// and the tab bar stays visible with that tab still selected.
// (A React Fragment <>...</> groups several elements without adding a View.)
function detailScreens() {
  return (
    <>
      <Stack.Screen name="Course" component={CourseScreen} />
      <Stack.Screen name="Item" component={ItemScreen} />
      <Stack.Screen name="Marks" component={MarksScreen} />
      <Stack.Screen name="StudentWork" component={StudentWorkScreen} />
      <Stack.Screen name="Student" component={StudentScreen} />
    </>
  );
}

// One stack per tab. The first screen of each is named "<Tab>Main"
// (logic/format.js goTab relies on that name).
function HomeStack() {
  const { colors } = useTheme();
  return (
    <Stack.Navigator screenOptions={stackOptions(colors)}>
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      {detailScreens()}
    </Stack.Navigator>
  );
}

function CoursesStack() {
  const { colors } = useTheme();
  return (
    <Stack.Navigator screenOptions={stackOptions(colors)}>
      <Stack.Screen name="CoursesMain" component={CoursesScreen} />
      {detailScreens()}
    </Stack.Navigator>
  );
}

function MarkStack() {
  const { colors } = useTheme();
  return (
    <Stack.Navigator screenOptions={stackOptions(colors)}>
      <Stack.Screen name="MarkTabMain" component={MarkTabScreen} />
      {detailScreens()}
    </Stack.Navigator>
  );
}

function StudentsStack() {
  const { colors } = useTheme();
  return (
    <Stack.Navigator screenOptions={stackOptions(colors)}>
      <Stack.Screen name="StudentsMain" component={StudentsScreen} />
      {detailScreens()}
    </Stack.Navigator>
  );
}

function ProfileStack() {
  const { colors } = useTheme();
  return (
    <Stack.Navigator screenOptions={stackOptions(colors)}>
      <Stack.Screen name="MeMain" component={ProfileScreen} />
      {detailScreens()}
    </Stack.Navigator>
  );
}

// The icon of one tab. React Navigation calls tabBarIcon with { color, focused }:
// the selected tab (focused) shows its icon filled, the others outlined.
function TabIcon({ name, color, focused }) {
  let weight = 'regular';
  if (focused) {
    weight = 'fill';
  }
  return <Icon name={name} size={22} color={color} weight={weight} />;
}

// One small function per tab, given to tabBarIcon below.
function homeTabIcon({ color, focused }) {
  return <TabIcon name="home-outline" color={color} focused={focused} />;
}
function coursesTabIcon({ color, focused }) {
  return <TabIcon name="library-outline" color={color} focused={focused} />;
}
function markTabIcon({ color, focused }) {
  return <TabIcon name="checkbox-outline" color={color} focused={focused} />;
}
function studentsTabIcon({ color, focused }) {
  return <TabIcon name="people-outline" color={color} focused={focused} />;
}
function profileTabIcon({ color, focused }) {
  return <TabIcon name="person-outline" color={color} focused={focused} />;
}

// WEB ADDITION: the signed-in person at the foot of the desktop sidebar
function SidebarUser({ onPress }) {
  const user = useSelector(state => state.auth.user) || {};
  const name = `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email || '';
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('');
  return (
    <Pressable onPress={onPress} style={styles.sideUser} testID="sidebar-user">
      <View style={styles.sideAvatar}>
        <Text style={styles.sideAvatarText}>{initials}</Text>
      </View>
      <View style={styles.grow}>
        <Text style={styles.sideUserName} numberOfLines={1}>
          {name}
        </Text>
        <Text style={styles.sideUserMail} numberOfLines={1}>
          {user.email}
        </Text>
      </View>
    </Pressable>
  );
}

// The five tabs, in the order they appear. The first one is shown after sign-in.
function Tabs({ navigation }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  // keep the bar above the phone's home indicator (at least 14 points)
  const bottom = Math.max(insets.bottom, 14);

  const screenOptions = {
    headerShown: false,
    // Android resizes the window for the keyboard: hide the bar so it does not ride on it
    tabBarHideOnKeyboard: true,
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.faint,
    tabBarStyle: {
      backgroundColor: colors.card,
      borderTopColor: colors.line,
      borderTopWidth: StyleSheet.hairlineWidth * 2,
      elevation: 0,
      paddingTop: 6,
      paddingHorizontal: 4,
      paddingBottom: bottom,
      height: 50 + bottom,
    },
    tabBarLabelStyle: styles.tabLabel,
    // WEB ADDITION: the desktop sidebar, in the brand's Midnight; dawn amber marks the open page
    webSidebar: {
      background: dawnBand[0],
      border: dawnBand[0],
      text: 'rgba(255,255,255,0.68)',
      activeText: '#FFFFFF',
      activeBackground: 'rgba(255,255,255,0.10)',
      hoverBackground: 'rgba(255,255,255,0.06)',
      marker: dawnBand[3],
    },
  };

  // WEB ADDITION: on a wide window the tab bar is a sidebar: the brand above the tabs, and
  // the signed-in person at the bottom (it opens Profile)
  const sidebarHeader = (
    <View style={styles.sideHead}>
      <Image source={logoPng} style={styles.sideLogo} resizeMode="contain" />
      <View>
        <Text style={styles.sideName}>Edarete</Text>
        <Text style={styles.sideRole}>Instructor</Text>
      </View>
    </View>
  );
  const sidebarFooter = <SidebarUser onPress={() => navigation.navigate('Me')} />;

  return (
    <Tab.Navigator
      screenOptions={screenOptions}
      webSidebarHeader={sidebarHeader}
      webSidebarFooter={sidebarFooter}
    >
      <Tab.Screen
        name="Home"
        component={HomeStack}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: homeTabIcon,
        }}
      />
      <Tab.Screen
        name="Courses"
        component={CoursesStack}
        options={{
          tabBarLabel: 'Courses',
          tabBarIcon: coursesTabIcon,
        }}
      />
      <Tab.Screen
        name="MarkTab"
        component={MarkStack}
        options={{
          tabBarLabel: 'Mark',
          tabBarIcon: markTabIcon,
        }}
      />
      <Tab.Screen
        name="Students"
        component={StudentsStack}
        options={{
          tabBarLabel: 'Students',
          tabBarIcon: studentsTabIcon,
        }}
      />
      <Tab.Screen
        name="Me"
        component={ProfileStack}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: profileTabIcon,
        }}
      />
    </Tab.Navigator>
  );
}

// Signed in: the tabs, the forms that slide up over them (presentation 'modal'),
// and the role picker (opened from Profile).
function AppStack() {
  const { colors } = useTheme();
  return (
    <Stack.Navigator screenOptions={stackOptions(colors)}>
      <Stack.Screen name="Tabs" component={Tabs} />
      <Stack.Screen
        name="ComponentForm"
        component={ComponentFormScreen}
        options={{ presentation: 'modal' }}
      />
      <Stack.Screen
        name="NewAssessment"
        component={NewAssessmentScreen}
        options={{ presentation: 'modal' }}
      />
      <Stack.Screen
        name="CourseStaff"
        component={CourseStaffScreen}
        options={{ presentation: 'modal' }}
      />
      <Stack.Screen name="RolePicker" component={RolePickerScreen} />
    </Stack.Navigator>
  );
}

// The auth gate (Lecture 8): the store decides which screens exist, so signing
// in or out switches screens without any navigate() call.
// No props; the routes Login, ChooseRole and App take no route.params (the store decides).
function RootNavigator() {
  const { colors, dark } = useTheme();
  const { restoring, token, role } = useSelector(state => state.auth);
  const wide = useWide(); // WEB ADDITION: the desktop sign-in layout

  // React Navigation's own theme, filled with our colours
  let baseTheme = DefaultTheme;
  if (dark) {
    baseTheme = DarkTheme;
  }
  const navTheme = {
    dark: baseTheme.dark,
    fonts: baseTheme.fonts,
    colors: {
      primary: colors.primary,
      background: colors.page,
      card: colors.card,
      text: colors.ink,
      border: colors.line,
      notification: colors.error,
    },
  };

  if (restoring) {
    // the cold start looks like S1: the logo on the brand gradient
    return (
      <View
        style={[
          styles.splash,
          {
            backgroundColor: dawnBand[1],
            experimental_backgroundImage: brandGradient,
          },
        ]}
        testID="splash"
      >
        <StatusBar
          barStyle="light-content"
          backgroundColor="transparent"
          translucent
        />
        <Image
          source={logoPng}
          style={styles.logo}
          resizeMode="contain"
        />
        <ActivityIndicator color="#FFFFFF" />
      </View>
    );
  }

  // Which screen to show depends only on the store:
  //   no token        -> the sign-in screen
  //   token, no role  -> "Continue as" (pick a role)
  //   token and role  -> the app itself
  let currentScreen;
  if (!token) {
    currentScreen = <Stack.Screen name="Login" component={LoginScreen} />;
  } else if (!role) {
    currentScreen = (
      <Stack.Screen name="ChooseRole" component={RolePickerScreen} />
    );
  } else {
    // the key is the role's id, so switching role rebuilds the app for that role
    currentScreen = (
      <Stack.Screen
        name="App"
        component={AppStack}
        key={role.user_role_designation_department_id}
      />
    );
  }

  const app = (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {currentScreen}
      </Stack.Navigator>
    </NavigationContainer>
  );

  // WEB ADDITION: signing in on a desktop window: the brand panel beside the form
  if (!token && wide) {
    return (
      <div className="auth-split">
        <div
          className="auth-brand"
          style={{ backgroundColor: dawnBand[0], backgroundImage: brandGradient }}
        >
          <Image source={logoPng} style={styles.authLogo} resizeMode="contain" />
          <View>
            <Text style={styles.authTitle}>
              Mark work, follow CLO attainment and publish grades.
            </Text>
            <Text style={styles.authText}>
              Every course you teach, in one place. Sign in with your university email and we
              will send you a one-time code.
            </Text>
          </View>
          <Text style={styles.authFoot}>Edarete, Educational Excellence Software</Text>
        </div>
        <div className="auth-form">{app}</div>
      </div>
    );
  }
  return app;
}

// The app is a stack of providers around the navigator:
//   ErrorBoundary - a crash shows a "Try again" screen instead of closing the app
//   Provider      - the Redux store (the signed-in session)
//   SafeArea      - notch / status bar insets
//   ThemeProvider - Edarete colours, light or dark (Lecture 9 Context)
export default function App() {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <SafeAreaProvider>
          <ThemeProvider>
            <RootNavigator />
          </ThemeProvider>
        </SafeAreaProvider>
      </Provider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24 },
  logo: {
    width: 168,
    height: 150,
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.xl,
  },
  tabLabel: { fontSize: 10.5, fontWeight: '500' },
  // the wide-window sidebar's heading (web only)
  sideHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 8,
    paddingBottom: 18,
  },
  sideLogo: { width: 40, height: 36, borderRadius: 8, backgroundColor: '#FFFFFF', padding: 2 },
  sideName: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  sideRole: { fontSize: 12, fontWeight: '500', color: 'rgba(255,255,255,0.6)' },
  sideUser: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  sideAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: dawnBand[3],
  },
  sideAvatarText: { fontSize: 13, fontWeight: '700', color: dawnBand[0] },
  sideUserName: { fontSize: 13.5, fontWeight: '600', color: '#FFFFFF' },
  sideUserMail: { fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  grow: { flex: 1, minWidth: 0 },
  // the desktop sign-in brand panel
  authLogo: { width: 72, height: 64, borderRadius: 14, backgroundColor: '#FFFFFF', padding: 6 },
  authTitle: { fontSize: 40, fontWeight: '700', letterSpacing: -1, color: '#FFFFFF', maxWidth: 520, lineHeight: 46 },
  authText: { fontSize: 16, lineHeight: 24, color: 'rgba(255,255,255,0.82)', maxWidth: 460, marginTop: 14 },
  authFoot: { fontSize: 13, color: 'rgba(255,255,255,0.6)' },
});

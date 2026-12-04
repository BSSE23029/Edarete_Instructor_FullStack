import React, {
  Children,
  Fragment,
  createContext,
  isValidElement,
  memo,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

// React Navigation for the browser: @react-navigation/native, native-stack and bottom-tabs
// with the same API, so App.js and the screens keep their navigation code.
//
// How it works:
//   - The whole navigation state is ONE tree, the same shape React Navigation uses:
//       { type: 'stack' | 'tab', index, routes: [{ key, name, params, state? }] }
//     A route that holds a nested navigator keeps that navigator's state in `route.state`.
//   - Every Stack / Tab navigator finds its own part of the tree by the path of route keys
//     from the root, so navigate() / goBack() / popTo() are plain functions on the tree.
//   - Screens under the top of a stack stay mounted (hidden), and get 'focus' / 'blur'
//     events, as on the phone (useReloadOnFocus and FocusStatusBar rely on that).
//   - The tree is saved in the browser history: the Back button and a page refresh work.
//   - usePreventRemove ("Discard changes?") also guards the browser's Back button.
//   - On a wide window the bottom tab bar becomes a sidebar on the left.

// ---------- themes ----------

const FONTS = {
  regular: { fontFamily: 'Inter', fontWeight: '400' },
  medium: { fontFamily: 'Inter', fontWeight: '500' },
  bold: { fontFamily: 'Inter', fontWeight: '600' },
  heavy: { fontFamily: 'Inter', fontWeight: '700' },
};
export const DefaultTheme = {
  dark: false,
  fonts: FONTS,
  colors: { primary: '#007AFF', background: '#F2F2F2', card: '#FFFFFF', text: '#1C1C1E', border: '#D8D8D8', notification: '#FF3B30' },
};
export const DarkTheme = {
  dark: true,
  fonts: FONTS,
  colors: { primary: '#0A84FF', background: '#010101', card: '#121212', text: '#E5E5E7', border: '#272729', notification: '#FF453A' },
};

// ---------- contexts ----------

const ContainerContext = createContext(null);
// The whole tree; a new value after every change, so the navigators draw again
const RootContext = createContext(undefined);
// The route a nested navigator lives in: { path, route } (path = route keys from the root)
const ParentRouteContext = createContext(null);
export const NavigationContext = createContext(undefined);
export const NavigationRouteContext = createContext(undefined);
export const BottomTabBarHeightContext = createContext(undefined);
// true inside a tab: those stacks draw their screens in a centred column on a wide window
const InsideTabsContext = createContext(false);

export const useNavigation = () => useContext(NavigationContext);
export const useRoute = () => useContext(NavigationRouteContext);

// ---------- the tree ----------

let keySeed = 0;
const newKey = name => `${name}-${Date.now().toString(36)}${(keySeed++).toString(36)}`;
const pathId = path => path.join('/');

// the navigator state at `path` (undefined when that navigator has not drawn yet)
function navAt(root, path) {
  let nav = root;
  for (const key of path) {
    if (!nav) return undefined;
    const route = nav.routes.find(r => r.key === key);
    nav = route ? route.state : undefined;
  }
  return nav;
}

// a copy of the tree with the navigator at `path` replaced by change(nav)
function updateAt(root, path, change) {
  if (path.length === 0) return change(root);
  if (!root) return root; // that part of the tree is not there yet
  const [first, ...rest] = path;
  return {
    ...root,
    routes: root.routes.map(r => (r.key === first ? { ...r, state: updateAt(r.state, rest, change) } : r)),
  };
}

function allKeys(nav, out = new Set()) {
  if (!nav) return out;
  for (const r of nav.routes) {
    out.add(r.key);
    allKeys(r.state, out);
  }
  return out;
}

// the focused route at every level: [App, Tabs, Courses, Course]
function focusedChain(nav, out = []) {
  if (!nav) return out;
  const route = nav.routes[nav.index];
  if (!route) return out;
  out.push(route);
  return focusedChain(route.state, out);
}

// the URL for the focused screen, e.g. /courses/course?courseId=30 (only for show; the
// history entry carries the real state)
function urlOf(root) {
  const chain = focusedChain(root);
  const names = chain
    .map(r => r.name)
    .filter(n => n !== 'App' && n !== 'Tabs' && !/Main$/.test(n))
    .map(n => n.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase());
  const leaf = chain[chain.length - 1];
  const query = new URLSearchParams();
  if (leaf && leaf.params)
    for (const [k, v] of Object.entries(leaf.params))
      if (['string', 'number', 'boolean'].includes(typeof v) && k !== 'refresh') query.set(k, String(v));
  const q = query.toString();
  // BASE_URL is '/' in development, '/<repo>/' on GitHub Pages
  return import.meta.env.BASE_URL + names.join('/') + (q ? `?${q}` : '');
}

// A fresh navigator state.
//   info    what the navigator registered: { type, routeNames, initialRouteName, initialParams }
//   nested  the parent route's params: { screen, params } opens that screen first
function initialNav(info, nested) {
  let first = info.initialRouteName || info.routeNames[0];
  let firstParams = info.initialParams[first];
  if (nested && nested.screen && info.routeNames.includes(nested.screen)) {
    first = nested.screen;
    firstParams = nested.params;
  }
  if (info.type === 'tab') {
    return {
      type: 'tab',
      key: newKey('tab'),
      index: info.routeNames.indexOf(first),
      routes: info.routeNames.map(name => ({
        key: newKey(name),
        name,
        params: name === first ? firstParams : info.initialParams[name],
      })),
    };
  }
  return { type: 'stack', key: newKey('stack'), index: 0, routes: [{ key: newKey(first), name: first, params: firstParams }] };
}

// Keep the routes whose screens still exist (signing in / out swaps the root's screens).
function reconcile(nav, info) {
  if (!nav || nav.type !== info.type) return null;
  if (info.type === 'tab') {
    const same = nav.routes.length === info.routeNames.length && nav.routes.every((r, i) => r.name === info.routeNames[i]);
    return same ? nav : null;
  }
  const kept = nav.routes.slice(0, nav.index + 1).filter(r => info.routeNames.includes(r.name));
  if (!kept.length) return null;
  if (kept.length === nav.index + 1) return nav;
  return { ...nav, routes: kept, index: kept.length - 1 };
}

// ---------- actions (pure functions on the tree) ----------

// a route with new params; { screen, params } also navigates its nested navigator
function withParams(container, route, routePath, params) {
  const next = { ...route, params };
  if (params && params.screen && route.state) {
    const changed = navigateOn(container, route.state, routePath, params.screen, params.params);
    if (changed) next.state = changed;
  }
  return next;
}

// navigate inside ONE navigator (nav at navPath); null when it has no such screen
function navigateOn(container, nav, navPath, name, params, mode = 'navigate') {
  const info = container.registry.get(pathId(navPath));
  const names = info ? info.routeNames : nav.routes.map(r => r.name);
  if (!names.includes(name)) return null;
  if (nav.type === 'tab') {
    const i = nav.routes.findIndex(r => r.name === name);
    const routes = nav.routes.slice();
    routes[i] = withParams(container, routes[i], navPath.concat(routes[i].key), params);
    return { ...nav, index: i, routes };
  }
  const live = nav.routes.slice(0, nav.index + 1);
  if (mode === 'popTo') {
    let i = -1;
    live.forEach((r, j) => {
      if (r.name === name) i = j;
    });
    if (i >= 0) {
      const routes = live.slice(0, i + 1);
      routes[i] = withParams(container, routes[i], navPath.concat(routes[i].key), params);
      return { ...nav, routes, index: i };
    }
  }
  const top = live[live.length - 1];
  if (mode !== 'push' && top.name === name) {
    // the screen is already in front: it only gets the new params
    const routes = live.slice();
    routes[routes.length - 1] = withParams(container, top, navPath.concat(top.key), params);
    return { ...nav, routes };
  }
  const route = { key: newKey(name), name, params };
  return { ...nav, routes: [...live, route], index: live.length };
}

// try the caller's navigator, then each parent, until one has the screen
function bubble(container, root, navPath, name, params, mode) {
  let p = navPath;
  for (;;) {
    const nav = navAt(root, p);
    if (nav) {
      const changed = navigateOn(container, nav, p, name, params, mode);
      if (changed) return updateAt(root, p, () => changed);
    }
    if (p.length === 0) {
      if (typeof console !== 'undefined') console.warn(`navigate: no screen named "${name}"`);
      return null;
    }
    p = p.slice(0, -1);
  }
}

// back one step: the nearest stack with something under its top (tabs: back to the first tab)
function backFrom(root, navPath) {
  let p = navPath;
  for (;;) {
    const nav = navAt(root, p);
    if (nav && nav.type === 'stack' && nav.index > 0) {
      return updateAt(root, p, n => ({ ...n, routes: n.routes.slice(0, n.index), index: n.index - 1 }));
    }
    if (nav && nav.type === 'tab' && nav.index > 0) {
      return updateAt(root, p, n => ({ ...n, index: 0 }));
    }
    if (p.length === 0) return null;
    p = p.slice(0, -1);
  }
}

// ---------- NavigationContainer ----------

export function NavigationContainer({ theme = DefaultTheme, children }) {
  const [, redraw] = useReducer(n => n + 1, 0);
  const rootRef = useRef(null);
  const container = useMemo(
    () => ({
      registry: new Map(), // pathId -> { type, routeNames, initialRouteName, initialParams }
      listeners: new Map(), // route key -> { focus: Set, blur: Set }
      preventers: new Map(), // route key -> callback
      lastFocused: new Set(),
      theme,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  container.theme = theme;

  // first draw: the state saved in this history entry (a refresh), else none yet
  if (rootRef.current === null) {
    const saved = window.history.state && window.history.state.nav;
    rootRef.current = saved || undefined;
  }

  // commit: apply a new tree, unless it removes a screen that blocks leaving
  container.getRoot = () => rootRef.current;
  container.commit = (next, { fromHistory = false, force = false, quiet = false } = {}) => {
    if (!next || next === rootRef.current) return;
    const before = rootRef.current;
    if (!force && before) {
      const gone = [...allKeys(before)].filter(k => !allKeys(next).has(k));
      const blocker = gone.find(k => container.preventers.has(k));
      if (blocker) {
        if (fromHistory) window.history.pushState({ nav: before }, '', urlOf(before)); // undo the Back
        container.preventers.get(blocker)({
          data: { action: { type: 'BLOCKED', run: () => container.commit(next, { force: true }) } },
        });
        return;
      }
    }
    rootRef.current = next;
    if (!fromHistory) {
      const leafBefore = before ? focusedChain(before).pop() : null;
      const leafAfter = focusedChain(next).pop();
      const moved = !leafBefore || !leafAfter || leafBefore.key !== leafAfter.key;
      if (moved && !quiet) window.history.pushState({ nav: next }, '', urlOf(next));
      else window.history.replaceState({ nav: next }, '', urlOf(next));
    }
    redraw();
  };

  // the browser's Back / Forward buttons
  useEffect(() => {
    const onPop = e => {
      const nav = e.state && e.state.nav;
      if (nav) container.commit(nav, { fromHistory: true });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [container]);

  // closing the tab with unsaved changes: the browser's own "Leave site?" question
  useEffect(() => {
    const onLeave = e => {
      if (container.preventers.size) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onLeave);
    return () => window.removeEventListener('beforeunload', onLeave);
  }, [container]);

  // after every draw: tell screens that came to the front ('focus') or went behind ('blur')
  useEffect(() => {
    const now = new Set(focusedChain(rootRef.current).map(r => r.key));
    const emit = (key, type) => {
      const l = container.listeners.get(key);
      if (l && l[type]) for (const cb of [...l[type]]) cb({ type });
    };
    for (const key of container.lastFocused) if (!now.has(key)) emit(key, 'blur');
    for (const key of now) if (!container.lastFocused.has(key)) emit(key, 'focus');
    container.lastFocused = now;
  });

  return (
    <ContainerContext.Provider value={container}>
      <RootContext.Provider value={rootRef.current}>
        <div className="rn-view" style={{ flex: '1 1 0%', backgroundColor: theme.colors.background }}>
          {children}
        </div>
      </RootContext.Provider>
    </ContainerContext.Provider>
  );
}

// ---------- the navigation object a screen gets ----------

function makeNavigation(container, navPath, routeKey) {
  const root = () => container.getRoot();
  const nav = {
    navigate(name, params) {
      if (typeof name === 'object') ({ name, params } = name);
      container.commit(bubble(container, root(), navPath, name, params, 'navigate'));
    },
    push(name, params) {
      container.commit(bubble(container, root(), navPath, name, params, 'push'));
    },
    popTo(name, params) {
      container.commit(bubble(container, root(), navPath, name, params, 'popTo'));
    },
    goBack() {
      container.commit(backFrom(root(), navPath));
    },
    canGoBack() {
      return Boolean(backFrom(root(), navPath));
    },
    popToTop() {
      container.commit(updateAt(root(), navPath, n => ({ ...n, routes: n.routes.slice(0, 1), index: 0 })));
    },
    setParams(params) {
      container.commit(
        updateAt(root(), navPath, n => ({
          ...n,
          routes: n.routes.map(r => (r.key === routeKey ? { ...r, params: { ...(r.params || {}), ...params } } : r)),
        })),
        { quiet: true },
      );
    },
    setOptions() {},
    dispatch(action) {
      if (action && typeof action.run === 'function') action.run();
    },
    isFocused() {
      return focusedChain(root()).some(r => r.key === routeKey);
    },
    getState() {
      return navAt(root(), navPath);
    },
    getParent() {
      return undefined;
    },
    addListener(type, callback) {
      if (!container.listeners.has(routeKey)) container.listeners.set(routeKey, {});
      const l = container.listeners.get(routeKey);
      if (!l[type]) l[type] = new Set();
      l[type].add(callback);
      return () => l[type].delete(callback);
    },
  };
  return nav;
}

// One screen: its component with { navigation, route } props and the contexts.
// memo: a navigation elsewhere does not redraw this screen unless its route changed.
const ScreenHost = memo(function ScreenHost({ container, navPath, route, component: Component }) {
  const navigation = useMemo(() => makeNavigation(container, navPath, route.key), [container, navPath, route.key]);
  const parent = useMemo(() => ({ path: navPath.concat(route.key), route }), [navPath, route]);
  return (
    <NavigationContext.Provider value={navigation}>
      <NavigationRouteContext.Provider value={route}>
        <ParentRouteContext.Provider value={parent}>
          <Component navigation={navigation} route={route} />
        </ParentRouteContext.Provider>
      </NavigationRouteContext.Provider>
    </NavigationContext.Provider>
  );
});

// ---------- hooks ----------

export function useIsFocused() {
  const navigation = useNavigation();
  const [, redraw] = useReducer(n => n + 1, 0);
  useEffect(() => {
    if (!navigation) return undefined;
    const a = navigation.addListener('focus', redraw);
    const b = navigation.addListener('blur', redraw);
    return () => {
      a();
      b();
    };
  }, [navigation]);
  return navigation ? navigation.isFocused() : true;
}

// useFocusEffect(useCallback(() => { ...; return cleanup }, [deps])): runs when the screen
// comes to the front, cleans up when it goes behind.
export function useFocusEffect(effect) {
  const navigation = useNavigation();
  useEffect(() => {
    let cleanup;
    const run = () => {
      if (typeof cleanup === 'function') cleanup();
      cleanup = effect();
    };
    const stop = () => {
      if (typeof cleanup === 'function') cleanup();
      cleanup = undefined;
    };
    if (!navigation || navigation.isFocused()) run();
    if (!navigation) return stop;
    const offFocus = navigation.addListener('focus', run);
    const offBlur = navigation.addListener('blur', stop);
    return () => {
      offFocus();
      offBlur();
      stop();
    };
  }, [effect, navigation]);
}

// usePreventRemove(true, ({ data: { action } }) => ...): leaving this screen is stopped and
// the callback decides; navigation.dispatch(action) then leaves after all.
export function usePreventRemove(prevent, callback) {
  const container = useContext(ContainerContext);
  const route = useRoute();
  const latest = useRef(callback);
  latest.current = callback;
  useEffect(() => {
    if (!container || !route || !prevent) return undefined;
    container.preventers.set(route.key, e => latest.current(e));
    return () => container.preventers.delete(route.key);
  }, [container, route, prevent]);
}

// ---------- navigator building blocks ----------

// <Stack.Screen> elements, also inside fragments (App.js groups detail screens in <>...</>)
function screensOf(children, Screen, out = []) {
  Children.forEach(children, child => {
    if (!isValidElement(child)) return;
    if (child.type === Fragment) screensOf(child.props.children, Screen, out);
    else if (child.type === Screen) out.push(child);
  });
  return out;
}

// The navigator's own part of the tree: registered, created when missing, kept in step.
function useNavigatorState(type, screens, initialRouteName) {
  const container = useContext(ContainerContext);
  const root = useContext(RootContext);
  const parent = useContext(ParentRouteContext);
  // the same array while the path is the same (the parent route object changes more often)
  const pathText = parent ? pathId(parent.path) : '';
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const navPath = useMemo(() => (parent ? parent.path : []), [pathText]);
  const info = {
    type,
    routeNames: screens.map(s => s.props.name),
    initialRouteName,
    initialParams: Object.fromEntries(screens.map(s => [s.props.name, s.props.initialParams])),
  };
  container.registry.set(pathId(navPath), info);

  const stored = navAt(root, navPath);
  const pending = useRef(null);
  let nav = reconcile(stored, info);
  if (!nav) {
    if (!pending.current || reconcile(pending.current, info) === null) {
      pending.current = initialNav(info, parent && parent.route.params);
    }
    nav = pending.current;
  }
  // write a new or trimmed state into the tree before the screen paints
  // (React runs a nested navigator's effect BEFORE its parent's: until the parent has saved
  // the route this navigator lives in, wait - the next draw comes right after the parent's.)
  useLayoutEffect(() => {
    const latest = container.getRoot();
    const now = navAt(latest, navPath);
    if (now === nav || reconcile(now, info) === now) return;
    if (navPath.length === 0) {
      container.commit(nav, { force: true, quiet: true });
      return;
    }
    const parentNav = navAt(latest, navPath.slice(0, -1));
    const home = navPath[navPath.length - 1];
    if (!parentNav || !parentNav.routes.some(r => r.key === home)) return;
    container.commit(updateAt(latest, navPath, () => nav), { force: true, quiet: true });
  });
  return { container, navPath, nav };
}

const mergeOptions = (screenOptions, screen, route) => {
  const own = typeof screen.props.options === 'function' ? screen.props.options({ route }) : screen.props.options;
  return { ...(screenOptions || {}), ...(own || {}) };
};

// wide windows get the sidebar and a centred column
const wideQuery = window.matchMedia('(min-width: 900px)');
// useWide(): true on a desktop-sized window (exported so the shared components can lay out
// for a desktop: dialogs instead of bottom sheets, wider padding)
export function useWide() {
  return useSyncExternalStore(
    cb => {
      wideQuery.addEventListener('change', cb);
      return () => wideQuery.removeEventListener('change', cb);
    },
    () => wideQuery.matches,
  );
}

// ---------- createNativeStackNavigator ----------

export function createNativeStackNavigator() {
  function Screen() {
    return null;
  }
  function Group({ children }) {
    return children;
  }
  function Navigator({ children, screenOptions, initialRouteName }) {
    const screens = screensOf(children, Screen);
    const { container, navPath, nav } = useNavigatorState('stack', screens, initialRouteName);
    const wide = useWide();
    const byName = Object.fromEntries(screens.map(s => [s.props.name, s]));
    const routes = nav.routes.slice(0, nav.index + 1);
    const optionsOf = route => mergeOptions(screenOptions, byName[route.name], route);

    // which routes show: the top one, and under a modal the screen it covers
    const top = routes.length - 1;
    let under = -1;
    if (optionsOf(routes[top]).presentation === 'modal') {
      for (let i = top - 1; i >= 0; i--)
        if (optionsOf(routes[i]).presentation !== 'modal') {
          under = i;
          break;
        }
    }
    const background = container.theme.colors.background;
    const insideTabs = useContext(InsideTabsContext);
    const column = wide && insideTabs ? 1080 : undefined;

    return (
      <div className="rn-view" style={{ flex: '1 1 0%', alignSelf: 'stretch' }}>
        {routes.map((route, i) => {
          const screen = byName[route.name];
          if (!screen) return null;
          const options = optionsOf(route);
          const shown = i === top || i === under;
          const modal = options.presentation === 'modal' && i > 0;
          const contentStyle = options.contentStyle || {};
          const host = (
            <ScreenHost container={container} navPath={navPath} route={route} component={screen.props.component} />
          );
          if (modal) {
            return (
              <div key={`${screen.key}:${route.key}`} className="rn-view nav-modal" style={{ display: shown ? 'flex' : 'none' }}>
                <div className="rn-view nav-modal-card" style={{ backgroundColor: contentStyle.backgroundColor || background }}>
                  {host}
                </div>
              </div>
            );
          }
          return (
            <div
              key={`${screen.key}:${route.key}`}
              className={'rn-view nav-card' + (i === top && i > 0 ? ' nav-card-pushed' : '')}
              style={{ display: shown ? 'flex' : 'none', backgroundColor: contentStyle.backgroundColor || background }}
            >
              <div className={'rn-view nav-column' + (column ? ' nav-column-wide' : '')} style={{ maxWidth: column }}>
                {host}
              </div>
            </div>
          );
        })}
      </div>
    );
  }
  return { Navigator, Screen, Group };
}

// ---------- createBottomTabNavigator ----------

export function createBottomTabNavigator() {
  function Screen() {
    return null;
  }
  // Web additions, for a wide window:
  //   webSidebarHeader  drawn above the tabs in the sidebar (the brand)
  //   webSidebarFooter  drawn at the bottom of the sidebar (the signed-in person)
  //   screenOptions.webSidebar  the sidebar's colours:
  //     { background, border, text, activeText, activeBackground, marker }
  function Navigator({ children, screenOptions = {}, initialRouteName, webSidebarHeader, webSidebarFooter }) {
    const screens = screensOf(children, Screen);
    const { container, navPath, nav } = useNavigatorState('tab', screens, initialRouteName);
    const wide = useWide();
    const [visited, setVisited] = useState(() => new Set());
    const current = nav.routes[nav.index];
    if (current && !visited.has(current.key)) setVisited(prev => new Set(prev).add(current.key));

    const {
      tabBarActiveTintColor = container.theme.colors.primary,
      tabBarInactiveTintColor = '#8E8E93',
      tabBarStyle = {},
      tabBarLabelStyle = {},
    } = screenOptions;

    // a tab press: switch tab; pressing the tab you are on goes back to its first screen
    const press = useCallback(
      i => {
        const root = container.getRoot();
        const tabs = navAt(root, navPath);
        if (tabs.index === i) {
          const route = tabs.routes[i];
          if (route.state && route.state.type === 'stack' && route.state.index > 0) {
            container.commit(
              updateAt(root, navPath.concat(route.key), n => ({ ...n, routes: n.routes.slice(0, 1), index: 0 })),
            );
          }
          return;
        }
        container.commit(updateAt(root, navPath, n => ({ ...n, index: i })));
      },
      [container, navPath],
    );

    const side = wide ? screenOptions.webSidebar : null;
    const items = nav.routes.map((route, i) => {
      const screen = screens.find(s => s.props.name === route.name);
      const options = mergeOptions(screenOptions, screen, route);
      const focused = i === nav.index;
      let color = focused ? tabBarActiveTintColor : tabBarInactiveTintColor;
      if (side) color = focused ? side.activeText : side.text;
      const label = options.tabBarLabel ?? options.title ?? route.name;
      const icon = options.tabBarIcon ? options.tabBarIcon({ focused, color, size: 22 }) : null;
      return (
        <div
          key={route.key}
          role="tab"
          aria-selected={focused}
          tabIndex={0}
          data-testid={`tab-${route.name}`}
          className={'nav-tab' + (wide ? ' nav-tab-side' : '') + (focused ? ' nav-tab-on' : '')}
          style={{
            color,
            '--nav-accent': tabBarActiveTintColor,
            ...(side ? { '--nav-on-bg': side.activeBackground, '--nav-marker': side.marker, '--nav-hover-bg': side.hoverBackground } : {}),
          }}
          onClick={() => press(i)}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              press(i);
            }
          }}
        >
          {icon}
          <span style={{ ...tabBarLabelStyle, fontSize: wide ? 14 : tabBarLabelStyle.fontSize, fontWeight: wide ? (focused ? 600 : 500) : tabBarLabelStyle.fontWeight, color }}>{label}</span>
        </div>
      );
    });

    const barColors = {
      backgroundColor: tabBarStyle.backgroundColor,
      borderColor: tabBarStyle.borderTopColor,
    };
    const barHeight = 62;

    return (
      <div className="rn-view" style={{ flex: '1 1 0%', flexDirection: wide ? 'row' : 'column' }}>
        {wide ? (
          <nav
            className="nav-sidebar"
            style={side ? { backgroundColor: side.background, borderColor: side.border } : barColors}
            role="tablist"
          >
            {webSidebarHeader}
            {items}
            {webSidebarFooter ? <div className="nav-sidebar-foot">{webSidebarFooter}</div> : null}
          </nav>
        ) : null}
        <div className="rn-view" style={{ flex: '1 1 0%' }}>
          <BottomTabBarHeightContext.Provider value={wide ? 0 : barHeight}>
           <InsideTabsContext.Provider value={true}>
            {nav.routes.map(route => {
              if (!visited.has(route.key) && route !== current) return null;
              const screen = screens.find(s => s.props.name === route.name);
              return (
                <div
                  key={route.key}
                  className="rn-view nav-card nav-card-tab"
                  style={{ display: route === current ? 'flex' : 'none' }}
                >
                  <ScreenHost container={container} navPath={navPath} route={route} component={screen.props.component} />
                </div>
              );
            })}
           </InsideTabsContext.Provider>
          </BottomTabBarHeightContext.Provider>
        </div>
        {wide ? null : (
          <nav className="nav-bottombar" style={{ ...barColors, height: barHeight }} role="tablist">
            {items}
          </nav>
        )}
      </div>
    );
  }
  return { Navigator, Screen };
}

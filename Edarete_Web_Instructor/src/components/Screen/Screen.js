import React, { useContext, useRef } from 'react';
import { Animated, RefreshControl, StyleSheet, View } from '../../native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from '../../native/safe-area';
import { BottomTabBarHeightContext, useWide } from '../../native/navigation';
import { useTheme } from '../../theme';
import FocusStatusBar from '../FocusStatusBar';
import { StateView } from './StateView';
import { StatusBackdrop } from './StatusBackdrop';

// Screen: the frame every screen is drawn inside. It handles the safe area (notch and home
// indicator), the status bar colour, the page background, scrolling, and the
// loading / error / empty states.
//   children  the screen's content
//   header    a Band or TopBar drawn at the top
//   fab       a floating button, drawn on top of everything
//   scroll    true (default) = the content scrolls; false = the screen brings its own
//             FlatList or SectionList
//   edges     which sides keep clear of the notch / home indicator; default ['top']
//   load      a data hook's result { data, loading, error, reload, refreshing }; until
//             `data` arrives, a StateView (skeleton / error / empty) is shown instead
//   refresh   true = pull down to reload (uses load.reload)
//   testID    an id for tests
export default function Screen({
  children,
  header,
  fab,
  scroll = true,
  edges = ['top'],
  load,
  refresh,
  testID,
}) {
  const { colors, dark } = useTheme();
  const insets = useSafeAreaInsets();
  const wide = useWide();
  // The tab bar's height, or undefined when there is no tab bar under this screen.
  const tabBarHeight = useContext(BottomTabBarHeightContext);

  // Scroll animation: `scrollY` follows how far the page has scrolled, in pixels.
  // StatusBackdrop reads it to fade in a strip behind the status bar.
  const scrollY = useRef(new Animated.Value(0)).current;

  // Dark theme = light status bar icons, light theme = dark icons.
  const barStyle = dark ? 'light-content' : 'dark-content';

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
  let pullToRefresh;
  if (refresh && load) {
    pullToRefresh = (
      <RefreshControl
        refreshing={Boolean(load.refreshing)}
        onRefresh={load.reload}
        tintColor={colors.primary}
        colors={[colors.primary]}
      />
    );
  }

  // Which sides of the safe area to respect:
  // - under a header, drop 'top' (the header already leaves room for the status bar);
  // - with no tab bar below, add 'bottom' to keep clear of the home indicator.
  const safeEdges = [];
  for (let i = 0; i < edges.length; i++) {
    if (header && edges[i] === 'top') {
      continue;
    }
    safeEdges.push(edges[i]);
  }
  if (tabBarHeight === undefined && safeEdges.indexOf('bottom') === -1) {
    safeEdges.push('bottom');
  }

  // Padding around the body: a little more on top under a header,
  // and extra at the bottom so a floating button never covers the last row.
  const bodyPadding = {
    paddingTop: header ? 8 : 4,
    paddingBottom: fab ? 84 : 28,
  };
  // WEB CHANGE: a desktop window gets roomier page margins and more space between blocks
  if (wide) {
    bodyPadding.gap = 20;
    bodyPadding.paddingBottom = fab ? 96 : 40;
  }

  // Only screens with a header need to track scrolling (for StatusBackdrop).
  // Animated.event copies contentOffset.y straight into scrollY on the native side.
  let handleScroll;
  if (header) {
    handleScroll = Animated.event(
      [{ nativeEvent: { contentOffset: { y: scrollY } } }],
      { useNativeDriver: true },
    );
  }

  let main;
  if (scroll) {
    main = (
      <Animated.ScrollView
        keyboardShouldPersistTaps="handled"
        refreshControl={pullToRefresh}
        contentContainerStyle={styles.grow1}
        scrollEventThrottle={16}
        onScroll={handleScroll}
      >
        {header}
        <View style={[styles.body, bodyPadding]}>{body}</View>
      </Animated.ScrollView>
    );
  } else {
    main = (
      <>
        {header}
        <View style={styles.fill}>{body}</View>
      </>
    );
  }

  return (
    <SafeAreaView
      edges={safeEdges}
      style={[styles.fill, { backgroundColor: colors.page }]}
      testID={testID}
    >
      <FocusStatusBar barStyle={barStyle} />
      <View style={styles.fill}>
        {main}
        {header && scroll ? (
          <StatusBackdrop scrollY={scrollY} top={insets.top} />
        ) : null}
        {fab}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  grow1: { flexGrow: 1 },
  body: { paddingHorizontal: 16, gap: 16 },
});

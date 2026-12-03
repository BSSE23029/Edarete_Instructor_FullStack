import React, { useContext, useEffect } from 'react';
import { StatusBar } from '../native';
import { NavigationContext } from '../native/navigation';

// FocusStatusBar: sets the status bar style (dark or light icons) for ONE screen, but only
// while that screen is the one on show.
//
// Why not a plain <StatusBar>? A plain <StatusBar> keeps applying for as long as its screen
// is mounted - and screens under a modal, or in other tabs, stay mounted. So a dark screen
// behind a white form could keep the icons white, giving white icons on a white screen.
//
// How it works: React Native keeps a stack of status bar settings. When this screen gains
// focus we push our setting onto the stack; when it loses focus we pop it off again, so the
// setting of whichever screen is in front always wins.
//
// Outside a navigator (in tests, or on the sign-in screen) there is no focus to follow, so
// it just draws a plain <StatusBar>.
//   barStyle  'dark-content' (dark icons, light theme) | 'light-content' (light icons, dark theme)
export default function FocusStatusBar({ barStyle }) {
  // The screen's navigation object, or undefined when not inside a navigator.
  const navigation = useContext(NavigationContext);

  useEffect(() => {
    if (!navigation) {
      return undefined;
    }

    // The entry we pushed onto the status bar stack (null when none is pushed).
    let stackEntry = null;

    function pushOurStyle() {
      if (!stackEntry) {
        stackEntry = StatusBar.pushStackEntry({
          barStyle: barStyle,
          backgroundColor: 'transparent',
          translucent: true,
        });
      }
    }

    function popOurStyle() {
      if (stackEntry) {
        StatusBar.popStackEntry(stackEntry);
      }
      stackEntry = null;
    }

    // Already in front? Apply our style straight away.
    if (navigation.isFocused()) {
      pushOurStyle();
    }
    // Then follow the screen coming to the front ('focus') and going behind ('blur').
    const removeFocusListener = navigation.addListener('focus', pushOurStyle);
    const removeBlurListener = navigation.addListener('blur', popOurStyle);

    // Clean up when the screen goes away or barStyle changes.
    return () => {
      removeFocusListener();
      removeBlurListener();
      popOurStyle();
    };
  }, [navigation, barStyle]);

  // Inside a navigator the effect above does the work, so nothing is drawn.
  if (navigation) {
    return null;
  }
  return (
    <StatusBar barStyle={barStyle} backgroundColor="transparent" translucent />
  );
}

import React from 'react';
import { View } from './components';

// react-native-safe-area-context for the browser: a web page has no notch or home indicator,
// so every inset is 0 and SafeAreaView is a plain View.
const NO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 };

export function SafeAreaProvider({ children }) {
  return children;
}

export function SafeAreaView({ style, children, testID }) {
  return (
    <View style={style} testID={testID}>
      {children}
    </View>
  );
}

export function useSafeAreaInsets() {
  return NO_INSETS;
}

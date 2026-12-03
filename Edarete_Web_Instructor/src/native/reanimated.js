import React, { useReducer, useRef } from 'react';
import { View } from './components';
import { toCss } from './style';

// react-native-reanimated for the browser (only what Toggle uses):
//   useSharedValue(n)       an object whose .value can be set; setting it redraws
//   withSpring(to)          the target; the browser's CSS transition does the springy slide
//   useAnimatedStyle(fn)    the style fn returns, worked out on every draw
//   Animated.View           a View that animates its transform with a CSS transition
// On the phone these run on the UI thread; a browser runs CSS transitions off the main thread
// in the same way, so the slide stays smooth.

export function useSharedValue(initial) {
  const [, redraw] = useReducer(n => n + 1, 0);
  const box = useRef(null);
  if (box.current === null) {
    let value = initial;
    box.current = {
      get value() {
        return value;
      },
      set value(next) {
        value = next;
        redraw();
      },
    };
  }
  return box.current;
}

export function withSpring(toValue) {
  return toValue;
}

export function withTiming(toValue) {
  return toValue;
}

export function useAnimatedStyle(worklet) {
  return worklet();
}

function AnimatedView({ style, children, testID }) {
  const css = toCss(style);
  // a spring-like curve, close to Toggle's damping 18 / stiffness 220
  css.transition = 'transform 220ms cubic-bezier(0.34, 1.3, 0.64, 1)';
  return (
    <div className="rn-view" style={css} data-testid={testID}>
      {children}
    </div>
  );
}

const Animated = { View: AnimatedView, Text: View };
export default Animated;

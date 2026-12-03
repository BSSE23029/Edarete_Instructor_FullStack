import React, { Component } from 'react';
import { Pressable, StyleSheet, View } from '../../native';
import Text from '../Text';
import { lightColors } from '../../theme';
import shared from './styles';

// ErrorBoundary: if anything inside it crashes while drawing, show a friendly
// "Something went wrong" page with a "Try again" button instead of a blank app.
//
// Why a CLASS component? React can only catch drawing errors with the class methods
// getDerivedStateFromError and componentDidCatch. There is no hook for this, so this is
// the one class component in the app.
//
// It uses the fixed light colours, because the theme itself might be what crashed.
//   children  the app to draw while nothing has crashed (App.js wraps the whole app)
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    // error: null while all is well, or the error that was thrown
    this.state = { error: null };
  }

  // React calls this when a child throws while drawing; what we return goes into state.
  static getDerivedStateFromError(error) {
    return { error: error };
  }

  // React calls this too, so we can log the error and which components it went through.
  componentDidCatch(error, info) {
    const message = error ? error.message : '';
    const stack = info ? info.componentStack : '';
    console.warn('Screen crashed:', message, stack);
  }

  // "Try again": forget the error, so the children are drawn again.
  reset = () => {
    this.setState({ error: null });
  };

  render() {
    const error = this.state.error;
    if (!error) {
      return this.props.children;
    }

    // Show the error's message if it has one, else the error itself as text.
    const errorText = String(error.message || error);

    return (
      <View
        style={[styles.crash, { backgroundColor: lightColors.page }]}
        testID="error-boundary"
      >
        <Text style={[shared.pageTitle, { color: lightColors.ink }]}>
          Something went wrong
        </Text>
        <Text
          style={[
            shared.stateText,
            styles.left,
            { color: lightColors.inkMute },
          ]}
        >
          {errorText}
        </Text>
        <Pressable
          onPress={this.reset}
          style={[styles.crashBtn, { backgroundColor: lightColors.primary }]}
          testID="crash-retry"
        >
          <Text style={styles.crashText}>Try again</Text>
        </Pressable>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  left: { textAlign: 'left' },
  crash: { flex: 1, padding: 20, gap: 12, justifyContent: 'center' },
  crashBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 999,
  },
  crashText: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
});

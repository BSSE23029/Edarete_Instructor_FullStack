import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from '../../native';
import Text from '../Text';
import { useSafeAreaInsets } from '../../native/safe-area';
import { useWide } from '../../native/navigation';
import { useTheme, alpha } from '../../theme';
import shared from './styles';

// BottomSheet: a panel that slides up from the bottom over a darkened screen (.sheet).
// It is built on React Native's own Modal. When it opens, Animated.timing slides the panel up
// while the dark backdrop ("scrim") fades in.
//   visible    true = the sheet is shown
//   onClose    called when the backdrop is tapped or Android's back button is pressed; it
//              should set `visible` back to false
//   title      the heading; left out = no heading row
//   right      an optional element shown to the right of the title
//   children   the body of the sheet; it scrolls when it is long
//   scrollRef  an optional ref to the inner ScrollView (SelectField uses it to scroll)
//   testID     a name tests use to find the sheet; the backdrop gets `${testID}-scrim`
export function BottomSheet({
  visible,
  onClose,
  title,
  right,
  children,
  scrollRef,
  testID,
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  // One animated number that runs from 0 (hidden) to 1 (fully open). The backdrop's opacity
  // and the panel's slide are both driven by it.
  const anim = useRef(new Animated.Value(0)).current;
  // Each time the sheet becomes visible, start from 0 and animate to 1 over 260ms.
  // useNativeDriver runs the animation on the native side, so it stays smooth.
  useEffect(() => {
    if (!visible) return;
    anim.setValue(0);
    Animated.timing(anim, {
      toValue: 1,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [visible, anim]);
  // WEB CHANGE: on a desktop window the sheet is a centred dialog (it rises a little, not
  // from the bottom edge); on a narrow window it stays a bottom sheet.
  const wide = useWide();
  // Turn 0..1 into a slide of 400px..0px: the panel starts below the screen and rises.
  const slide = anim.interpolate({ inputRange: [0, 1], outputRange: [wide ? 16 : 400, 0] });
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        style={shared.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* the dark backdrop: fades in with `anim`, and closes the sheet when tapped */}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: alpha('#000000', 0.32), opacity: anim },
          ]}
        >
          <Pressable
            style={shared.fill}
            onPress={onClose}
            testID={testID ? `${testID}-scrim` : undefined}
          />
        </Animated.View>
        {/* an empty spacer that pushes the panel to the bottom; taps pass through it */}
        <View style={shared.fill} pointerEvents="none" />
        {/* the panel itself: slides up with `slide` */}
        <Animated.View
          testID={testID}
          style={[
            styles.sheet,
            wide && styles.dialog,
            {
              backgroundColor: colors.card,
              paddingBottom: 22 + insets.bottom,
              transform: [{ translateY: slide }],
            },
          ]}
        >
          {/* the small grey handle at the top (a dialog has none) */}
          {wide ? null : (
            <View style={[styles.grab, { backgroundColor: colors.chevron }]} />
          )}
          {title ? (
            <View style={styles.sheetHead}>
              <Text style={[styles.sheetTitle, { color: colors.ink }]}>
                {title}
              </Text>
              {right}
            </View>
          ) : null}
          <ScrollView
            ref={scrollRef}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.sheetBody}
          >
            {children}
          </ScrollView>
        </Animated.View>
        {/* a dialog sits in the middle: the same spacer below it as above */}
        {wide ? <View style={shared.fill} pointerEvents="none" /> : null}
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 8,
    maxHeight: '85%',
    // WEB CHANGE: on a wide window the sheet stays phone-sized, centred (a phone is narrower)
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  // the desktop dialog form of the sheet
  dialog: {
    maxWidth: 560,
    maxHeight: '80%',
    borderRadius: 14,
    paddingTop: 6,
    boxShadow: '0 24px 64px rgba(13,18,34,0.28)',
  },
  grab: { width: 36, height: 5, borderRadius: 3, alignSelf: 'center' },
  sheetHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  sheetTitle: { fontSize: 17, fontWeight: '600' },
  sheetBody: { paddingHorizontal: 16, paddingTop: 14, gap: 12 },
});

// src/native/ : the web layer that stands in for React Native, one entry per file, one note per
// export. The guide's Native view is built from this list. The build stops with `!!` when a file in
// src/native or one of its exports is missing here, or when a line text below is no longer there.
//   items: [name, text on the line that defines it, what it replaces and how, draws]
//   draws: true when it puts elements on the page (the Native view can light them up)

export const NATIVE = [
  {
    file: 'src/native/index.js', replaces: "the 'react-native' package",
    how: "One door: files that imported from 'react-native' on the phone import from here, with the same names. It also loads native.css and builds Animated.View / Text / Image / ScrollView.",
    items: [
      ['components', "} from './components';", 'Re-exports the visual building blocks of components.js.'],
      ['Animated.View ...', 'Animated.View = Animated.createAnimatedComponent(View);', 'Wraps View, Text, Image and ScrollView so they redraw while an Animated value moves.'],
      ['platform APIs', "} from './apis';", 'Re-exports Alert, Linking, Share, StyleSheet and the other non-visual APIs of apis.js.'],
    ],
  },
  {
    file: 'src/native/components.js', replaces: "React Native's core components",
    how: 'Each one takes the props the phone app passes and returns plain HTML. testID becomes data-testid; the style prop goes through toCss() (style.js).',
    items: [
      ['View', 'export function View(', 'A <div> that is a flex column (class rn-view). onLayout is faked with a ResizeObserver.', true],
      ['Text', 'export function Text(', 'A <span>. numberOfLines becomes a CSS line clamp; onPress makes it a focusable button.', true],
      ['TextInput', 'export function TextInput(', 'An <input> or <textarea>. keyboardType becomes inputMode, onChangeText gets the string, Enter calls onSubmitEditing.', true],
      ['Pressable', 'export function Pressable(', 'A <div role="button"> with pressed and hover state, long press and keyboard Enter / Space. With no onPress it is a plain box.', true],
      ['ScrollView', 'export function ScrollView(', 'A scrolling <div> with a content <div>. The ref has scrollTo(); a pull or wheel past the top calls refreshControl.onRefresh.', true],
      ['FlatList', 'export function FlatList(', 'A ScrollView that maps data to rows with keys. No windowing: every row is drawn.', true],
      ['SectionList', 'export function SectionList(', 'The same with section headers; sticky headers use position: sticky.', true],
      ['RefreshControl', 'export function RefreshControl(', 'Draws nothing: ScrollView reads its refreshing and onRefresh props.'],
      ['Image', 'export function Image(', 'An <img>; resizeMode becomes object-fit.', true],
      ['ActivityIndicator', 'export function ActivityIndicator(', 'A CSS spinner.', true],
      ['Modal', 'export function Modal(', 'A fixed layer drawn into document.body with createPortal. Escape plays the part of the Android back button.', true],
      ['KeyboardAvoidingView', 'export function KeyboardAvoidingView(', 'A plain View: the browser moves the page for its keyboard itself.', true],
      ['StatusBar', 'export function StatusBar(', 'Draws nothing: a web page has no phone status bar.'],
    ],
  },
  {
    file: 'src/native/style.js', replaces: "React Native's style system",
    how: 'Turns the style objects the app was written with into CSS. Try both functions in the Logic view.',
    items: [
      ['flattenStyle', 'export function flattenStyle(', 'Merges a nested style array into one object, later entries winning, false and null skipped.'],
      ['toCss', 'export function toCss(', 'paddingHorizontal to two sides, flex: 1 written in full, transform lists to a string, shadow / elevation to box-shadow; phone-only keys dropped.'],
    ],
  },
  {
    file: 'src/native/native.css', replaces: "Yoga's layout defaults",
    how: 'The CSS that makes HTML behave like the phone: flex column everywhere, border-box, Text rules. Also the styles of the tab bar, sidebar, dialogs and desktop sign-in.',
    items: [
      ['.rn-view', '.rn-view {', 'Every View: flex column, no shrink, relative, 0-wide borders.'],
      ['.rn-text', '.rn-text {', 'Every Text: keeps line breaks, breaks long words.'],
      ['.rn-input', '.rn-input {', 'Strips the browser look from inputs.'],
      ['.rn-scroll', '.rn-scroll {', 'The ScrollView box.'],
      ['.rn-modal', '.rn-modal {', 'The Modal layer.'],
      ['.rn-alert', '.rn-alert {', 'The Alert.alert dialog.'],
      ['.nav-modal', '.nav-modal {', 'Screens presented as forms become centred dialogs.'],
      ['.nav-bottombar', '.nav-bottombar {', 'The phone-width tab bar.'],
      ['.nav-sidebar', '.nav-sidebar {', 'The desktop sidebar (900px and wider).'],
      ['.auth-split', '.auth-split {', 'Desktop sign-in: brand panel beside the form.'],
    ],
  },
  {
    file: 'src/native/navigation.js', replaces: 'React Navigation (native, native-stack, bottom-tabs)',
    how: 'The whole navigation state is one tree of { type, index, routes }. navigate() and goBack() are plain functions on that tree, and the tree is saved in the browser history. "Right now" below shows it live.',
    items: [
      ['NavigationContainer', 'export function NavigationContainer(', 'Holds the tree, writes it to window.history, handles the browser Back button and sends focus / blur.', true],
      ['createNativeStackNavigator', 'export function createNativeStackNavigator(', 'Screens on top of each other; those underneath stay mounted but hidden. presentation "modal" draws a dialog.', true],
      ['createBottomTabNavigator', 'export function createBottomTabNavigator(', 'A bottom tab bar under 900px, a sidebar from 900px.', true],
      ['useNavigation', 'export const useNavigation', 'The nearest navigator: navigate, push, popTo, goBack, setParams, addListener (makeNavigation).'],
      ['useRoute', 'export const useRoute', 'This screen\'s { key, name, params }.'],
      ['useIsFocused', 'export function useIsFocused(', 'True while this screen is in front.'],
      ['useFocusEffect', 'export function useFocusEffect(', 'Runs when the screen comes to the front, cleans up when it goes behind.'],
      ['usePreventRemove', 'export function usePreventRemove(', '"Discard changes?": also guards the browser Back button.'],
      ['useWide', 'export function useWide(', 'WEB ONLY: true from 900px, read with matchMedia. Sheets, button rows and sign-in lay out differently.'],
      ['DefaultTheme', 'export const DefaultTheme', 'React Navigation\'s light colours; App.js fills in its own.'],
      ['DarkTheme', 'export const DarkTheme', 'The dark ones.'],
      ['NavigationContext', 'export const NavigationContext', 'The context useNavigation reads.'],
      ['NavigationRouteContext', 'export const NavigationRouteContext', 'The context useRoute reads.'],
      ['BottomTabBarHeightContext', 'export const BottomTabBarHeightContext', 'Tab bar height (0 with the sidebar); Screen.js reads it for its bottom padding.'],
    ],
  },
  {
    file: 'src/native/apis.js', replaces: "React Native's non-visual APIs",
    how: 'Each one is done with a browser feature. Calls to Linking show up in Data > Raw log; the guide does not let them open a page.',
    items: [
      ['StyleSheet', 'export const StyleSheet', 'create() returns the objects unchanged; they become CSS when drawn. flatten is flattenStyle.'],
      ['Platform', 'export const Platform', 'OS is "web"; select() takes the web or default choice.'],
      ['Keyboard', 'export const Keyboard', 'dismiss() blurs the focused field.'],
      ['Linking', 'export const Linking', 'openURL() is window.open in a new tab.'],
      ['Dimensions', 'export const Dimensions', 'The window size, with a resize listener.'],
      ['useColorScheme', 'export function useColorScheme(', 'prefers-color-scheme through useSyncExternalStore.'],
      ['Alert', 'export const Alert', 'alert(title, message, buttons) draws a dialog in its own small React root.', true],
      ['Share', 'export const Share', 'navigator.share, or copy to the clipboard and say so.'],
    ],
  },
  {
    file: 'src/native/animated.js', replaces: "React Native's Animated and Easing",
    how: 'The same API run with requestAnimationFrame; useNativeDriver is accepted and ignored.',
    items: [
      ['Easing', 'export const Easing', 'The easing curves, including a cubic-bezier solver.'],
      ['Animated', 'export const Animated', 'Value, timing, spring, sequence, parallel, loop, delay, event and createAnimatedComponent.'],
    ],
  },
  {
    file: 'src/native/async-storage.js', replaces: '@react-native-async-storage/async-storage',
    how: 'The same promise API over localStorage. In this guide a memory stand-in replaces it (web/shims), so the guide never touches your saved session.',
    items: [['AsyncStorage', 'const AsyncStorage = {', 'getItem, setItem, removeItem, clear, getAllKeys. Calls show in Data > Raw log.']],
  },
  {
    file: 'src/native/image-picker.js', replaces: 'react-native-image-picker',
    how: 'Opens the computer\'s file chooser and answers in the phone library\'s shape, plus the browser File for upload.',
    items: [['launchImageLibrary', 'export function launchImageLibrary(', 'A hidden <input type="file">; resolves { didCancel } or { assets }.']],
  },
  {
    file: 'src/native/safe-area.js', replaces: 'react-native-safe-area-context',
    how: 'A web page has no notch, so every inset is 0.',
    items: [
      ['SafeAreaProvider', 'export function SafeAreaProvider(', 'Returns its children.'],
      ['SafeAreaView', 'export function SafeAreaView(', 'A plain View.', true],
      ['useSafeAreaInsets', 'export function useSafeAreaInsets(', 'Always { top: 0, right: 0, bottom: 0, left: 0 }.'],
    ],
  },
  {
    file: 'src/native/svg.js', replaces: 'react-native-svg',
    how: 'The browser draws SVG itself, so each component is the matching element. The donut chart uses it.',
    items: [
      ['Svg', 'export default function Svg(', '<svg> with width, height and viewBox.', true],
      ['Circle', 'export const Circle', '<circle>.', true],
      ['Rect', 'export const Rect', '<rect>.', true],
      ['Path', 'export const Path', '<path>.', true],
      ['G', 'export const G ', '<g>.', true],
      ['Line', 'export const Line', '<line>.', true],
    ],
  },
  {
    file: 'src/native/reanimated.js', replaces: 'react-native-reanimated',
    how: 'Only what the Toggle switch uses: a value that redraws when set, and a CSS transition for the slide.',
    items: [
      ['useSharedValue', 'export function useSharedValue(', 'An object whose .value redraws the component when set.'],
      ['withSpring', 'export function withSpring(', 'Returns the target; the CSS transition does the springing.'],
      ['withTiming', 'export function withTiming(', 'Returns the target.'],
      ['useAnimatedStyle', 'export function useAnimatedStyle(', 'Calls the function on every draw.'],
      ['Animated', 'const Animated = { View: AnimatedView', 'Animated.View: a <div> with a transform transition.', true],
    ],
  },
];

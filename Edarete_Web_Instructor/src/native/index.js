// 'react-native' for the browser. Files that imported from 'react-native' on the phone import
// from here instead; the names and props are the same, the elements underneath are HTML.
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  SectionList,
  StatusBar,
  Text,
  TextInput,
  View,
} from './components';
import { Animated, Easing } from './animated';
import './native.css';

// Animated.View / Text / Image / ScrollView redraw when an Animated value in their style moves
Animated.View = Animated.createAnimatedComponent(View);
Animated.Text = Animated.createAnimatedComponent(Text);
Animated.Image = Animated.createAnimatedComponent(Image);
Animated.ScrollView = Animated.createAnimatedComponent(ScrollView);

export {
  ActivityIndicator,
  Animated,
  Easing,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  SectionList,
  StatusBar,
  Text,
  TextInput,
  View,
};
export {
  Alert,
  Dimensions,
  Keyboard,
  Linking,
  Platform,
  Share,
  StyleSheet,
  useColorScheme,
} from './apis';

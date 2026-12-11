# React Native to web: how the syntax maps

`M/` is the phone app (`Edarete_Mobile_Instructor`), `W/` is this web app. The web app began as a copy of
the phone code. Redux, hooks, `logic/` and the theme token names carry over; the UI layer is rewritten
with MUI and React Router. It does not use `react-native-web` or any React Native stand-in.

## Components

| Phone | Web |
|---|---|
| `View` | MUI `Stack` (`direction="row"` for `flexDirection: 'row'`) |
| `Text` | `components/Text` (a `Typography` wrapper) or `Typography`; `numberOfLines` is a prop of the wrapper |
| `TextInput` | `OutlinedInput` (`components/Controls/TextField.js`) or `InputBase` |
| `Pressable` | `ButtonBase`, `Button`, `IconButton`, `ListItemButton` |
| `ScrollView` | a `Stack` with `overflowY: 'auto'` |
| `FlatList`, `SectionList` | `data.map` in a `List` with `ListSubheader`; `DataGrid` for mark entry and the roster |
| `RefreshControl` | `ui/usePullToRefresh.js` and `LinearProgress` |
| `Image` | `<Box component="img">` |
| `Modal` | `Dialog` on a wide window, `Drawer anchor="bottom"` on a phone (`BottomSheet.js`) |
| `ActivityIndicator` | `CircularProgress` |
| `react-native-svg` | `<svg>` |
| `lucide-react-native/icons/*` | `lucide-react/icons/*` |

Some shared components keep React Native prop names (`onPress`, `onChangeText`, `keyboardType`,
`numberOfLines`, `testID`), so screens read like the phone's. Each maps them to the DOM; `testID` becomes
`data-testid`.

## Styling

Style objects are plain CSS objects passed as `style`, or `sx` for theme tokens, hover, focus and media queries.

| Phone | Web |
|---|---|
| `StyleSheet.create({...})` | a plain object |
| `paddingHorizontal`, `marginVertical` | `paddingInline`, `marginBlock` |
| `borderWidth: 1` | also needs `borderStyle: 'solid'` |
| `lineHeight: 20` | `'20px'` |
| `shadow*`, `elevation` | `boxShadow` |
| `transform: [{ translateY: 8 }]` | `'translateY(8px)'` |

## Navigation

React Router replaces React Navigation. URLs are built by `paths.*` in `W/src/routes.js`.

| Phone | Web |
|---|---|
| `navigation.navigate('Course', params)` | `navigate(paths.course(tab, id), { state })` |
| `navigation.goBack()` | `navigate(-1)` |
| `route.params` | `useParams()`, `useSearchParams()`, `location.state` |
| `usePreventRemove` | `useConfirmLeave` (`hooks/navigation.js`) |
| modal screens | routes drawn in `shell/FormDialog.js` over the current page |

## Platform APIs

| Phone | Web |
|---|---|
| `Alert.alert(...)` | `showAlert(...)` (`ui/alert.js`), same arguments |
| `AsyncStorage` | `storage` (`ui/web.js`), synchronous, over `localStorage` |
| `Linking.openURL`, `Share.share` | `openUrl`, `shareText` (`ui/web.js`) |
| `launchImageLibrary` | `pickImage()`, which also returns the browser `File` for upload |
| `useColorScheme()` | `usePrefersDark()` (`hooks/useWide.js`) |
| safe-area insets, `StatusBar`, `KeyboardAvoidingView` | nothing |

Sign-in still sends the phone's `device_name: 'Android'` (`screens/LoginScreen.js`).

## Network and config

`fetch` stays. By default requests are plain JSON with `Authorization: Bearer <token>`; the phone's AES sealing
is in `W/src/api/seal.js` and is used only with `VITE_BACKEND=edarete`. `upload()` sends `FormData` for photos.
Config comes from `import.meta.env.VITE_*`. Every `VITE_*` value is visible in the built bundle.

## Entry and build

`createRoot(...).render(<App />)` in `W/src/main.js` replaces `AppRegistry`. Vite replaces Metro and Babel, and
`W/vite.config.js` tells it that `.js` files contain JSX. There are no tests.

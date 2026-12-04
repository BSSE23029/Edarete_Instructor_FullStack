# React Native to web: what changed in the code

Paths: `M/` = `fall-2026-RN-project-group-A/Mobile/`, `W/` = `Edarete_Instructor_FullStack/Edarete_Web_Instructor/`.
Compared with the web working tree, including uncommitted changes. Examples are trimmed.

## The main finding: most syntax did not change

The web app **keeps React Native syntax**. `View`, `Text`, `Pressable`, `StyleSheet.create`, `onPress`,
`onChangeText`, `navigation.navigate`, `Alert.alert` and `AsyncStorage` are written the same way.
What changed is **where they are imported from**: a hand-written shim in `W/src/native/` that draws HTML.

- It does **not** use `react-native-web`, and `vite.config.js` has **no aliases**. Each import path was edited.
- Both apps are plain JavaScript with JSX in `.js` files. No TypeScript on either side.
- Of 98 `src/` files present in both: 20 are identical, 50 differ only in import or comment lines, 28 differ in other ways.

## How the two relate

- The web app is a port of this app's code, but **instructor role only** (`W/src/store/index.js` has
  `APP_ROLES = ['Instructor']`; Mobile also admits TA and Lab Engineer). All screen files exist in both.
- Its README names `../../Edarete_Mobile_Instructor` as the source, not the group A folder. The two Mobile
  trees differ in six screens: ComponentForm, CourseActions, CourseScreen, Item, Login, NewAssessment.
  So some differences from group A are **not web changes**, for example `popTo` in `ItemScreen.js` and the
  shorter route params in `CourseActions.js`.

## Summary

| Kind | Mobile | Web |
|---|---|---|
| Core imports | `'react-native'` | `'../native'` |
| Library imports | npm packages | `'../native/<name>'` |
| Icons | `lucide-react-native/icons/*` | `lucide-react/icons/*` |
| JSX, events, hooks, Redux | RN elements | same; raw `<div>` only in `App.js` |
| Styling | `StyleSheet.create` | same, turned into CSS at render time; some values changed |
| Navigation | React Navigation | same API, own implementation on browser history |
| Storage | AsyncStorage | same API over `localStorage` |
| Images | `require()` | `import` |
| Networking | AES-sealed requests | plain JSON + Bearer token (sealed mode optional) |
| Config | `config/env.js` object | `import.meta.env.VITE_*` |
| Entry / build | `AppRegistry`, Metro, Babel | `createRoot`, Vite |

## 1. Imports

```js
// M/src/hooks/index.js:2-8
import { Alert } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { useFocusEffect, useNavigation, usePreventRemove } from '@react-navigation/native';
```
```js
// W/src/hooks/index.js:2-8
import { Alert } from '../native';
import { launchImageLibrary } from '../native/image-picker';
import { useFocusEffect, useNavigation, usePreventRemove } from '../native/navigation';
```

The same swap applies to `react-native-safe-area-context` (`native/safe-area`), `react-native-svg`
(`native/svg`), `react-native-reanimated` (`native/reanimated`), AsyncStorage (`native/async-storage`)
and both navigator packages (`native/navigation`). The path depth depends on the file (`../../native`).

```js
// M/src/components/Icon.js:4
import ArrowLeftRight from 'lucide-react-native/icons/arrow-left-right';
// W/src/components/Icon.js:4
import ArrowLeftRight from 'lucide-react/icons/arrow-left-right';
```

## 2. Components and JSX

Your JSX stays. The shim decides the HTML: `View` is a `<div>`, `Text` a `<span>`, `TextInput` an
`<input>` or `<textarea>`, `Image` an `<img>`, `Modal` a portal.

The one place with real HTML in app code is the new desktop sign-in layout (no Mobile counterpart):

```js
// W/src/App.js:405-406, 422
<div className="auth-split">
  <div className="auth-brand" /* ... */>
  <div className="auth-form">{app}</div>
```

Desktop layout is switched with a new hook, `useWide()` (900px and wider), not with `Platform` or CSS in screens:

```js
// W/src/components/Controls/ButtonRow.js:9-10   (Mobile has no `wide` branch)
const wide = useWide();
return <View style={[styles.btns, wide && styles.btnsWide]}>{children}</View>;
```

## 3. Styling

The syntax is unchanged, including `paddingVertical`, `elevation` and `shadowOffset`. Only values differ:

```js
// M/src/components/Controls/Fab.js:37-39
paddingVertical: 13, paddingHorizontal: 20, borderRadius: 999,
// W/src/components/Controls/Fab.js:37-39
paddingVertical: 12, paddingHorizontal: 18, borderRadius: 10,
```

`StyleSheet.create` returns the object untouched (`W/src/native/apis.js:11`). `toCss()` in
`W/src/native/style.js:80` converts it on each render (two-sided padding, `flex: 1`, shadows to
`box-shadow`). `native.css` supplies RN's flex-column defaults. `theme/index.js` keeps its names with new colours.

## 4. Events

No change in app code: `onPress`, `onChangeText={value => setField('email', value)}`, `onSubmitEditing`.
The shim maps them to DOM events:

```js
// W/src/native/components.js:186-189 (shim code, no Mobile counterpart)
onChange: e => {
  if (onChange) onChange(e);
  if (onChangeText) onChangeText(e.target.value);
},
```

**Props that are accepted but do nothing on web**, because the shim never reads them: `hitSlop`,
`keyboardShouldPersistTaps`, `showsVerticalScrollIndicator`, `animationType`, and
`KeyboardAvoidingView`'s `behavior`.

## 5. Navigation

`createNativeStackNavigator()`, `<Stack.Screen name component>`, `navigation.navigate/goBack/popTo`
and `usePreventRemove` are written as before.

```js
// M/src/App.js:19-20
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// W/src/App.js:20-21
import { createNativeStackNavigator } from './native/navigation';
import { createBottomTabNavigator, useWide } from './native/navigation';
```

Underneath, `W/src/native/navigation.js` uses `history.pushState` and `popstate`, and builds a URL such as
`/courses/course?courseId=30`. The tab navigator takes two new web-only props:

```js
// W/src/App.js:242-246
<Tab.Navigator
  screenOptions={screenOptions}
  webSidebarHeader={sidebarHeader}
  webSidebarFooter={sidebarFooter}
>
```

## 6. Storage

Only the import changes. The call is identical:

```js
// M/src/store/index.js:2 and :162   (web call is at :163)
import AsyncStorage from '@react-native-async-storage/async-storage';
const text = await AsyncStorage.getItem(SESSION_KEY);
// W/src/store/index.js:2
import AsyncStorage from '../native/async-storage';   // wraps window.localStorage
```

## 7. Platform APIs

**Alerts, links, share:** same calls. On web, `Alert.alert` draws an in-page dialog, `Linking.openURL`
opens a new tab, and `Share.share` uses `navigator.share` or the clipboard.

**Photo picker:** same `launchImageLibrary({ ... })` call, now opening an `<input type="file">`.
The result also carries the browser `File`, which upload needs. The web version ignores `quality`
and never returns `errorCode`.

```js
// M/src/hooks/index.js:281
onPicked({ uri: asset.uri, fileName: asset.fileName || 'Photo' });
// W/src/hooks/index.js:282
onPicked({ uri: asset.uri, fileName: asset.fileName || 'Photo', file: asset.file });
```

**Images:**

```js
// M/src/screens/LoginScreen.js:59
const LOGO = require('../assets/logo.png');
// W/src/screens/LoginScreen.js:34 and :61
import logoPng from '../assets/logo.png';
const LOGO = logoPng;
```

**`Platform`:** `Platform.OS` is `'web'`, but this line was not updated, so by reading the code the web app
reports `device_name: 'Android'`:

```js
// M/src/screens/LoginScreen.js:48 and W/src/screens/LoginScreen.js:50 (identical)
device_name: Platform.OS === 'ios' ? 'iOS' : 'Android',
```

Safe-area insets are all 0 on web, and `StatusBar` renders nothing.

## 8. Networking and env config

`fetch` stays. Headers and body changed:

```js
// M/src/api/client.js:212-221
const headers = { 'Content-Type': 'application/json', accesstoken: String(token) };
if (method === 'GET' || method === 'DELETE') {
  headers.encryptedrequest = sealed;
} else {
  options.body = JSON.stringify({ encryptedRequest: sealed });
}
```
```js
// W/src/api/client.js:176-185 (the default, non-sealed branch)
if (withToken && token) headers.Authorization = 'Bearer ' + token;
if (urdd) headers['x-acting-urdd'] = String(urdd);
if (hasBody) options.body = JSON.stringify(payload);
```

The AES code moved to `W/src/api/seal.js`, used only when `VITE_BACKEND=edarete`. New: `upload()` sends
`FormData`, for photos (`client.js`), and `store/index.js` adds `saveWork` and related calls.

```js
// M/src/config/env.example.js:4 (copied to a gitignored env.js)
BASE_URL: 'https://api-stagging.edarete.com/api',
// W/src/config/env.js:10
BASE_URL: import.meta.env.VITE_API_URL || '/api',
```

`/api` and `/uploads` are proxied by Vite to `API_TARGET` (`W/vite.config.js:25`). Note that every `VITE_*`
value, including the sealed-mode keys, is visible in the built browser bundle.

## 9. Entry point, build and package.json

```js
// M/index.js:9
AppRegistry.registerComponent(appName, () => App);
// W/src/main.js:12   (loaded by W/index.html)
createRoot(document.getElementById('root')).render(<App />);
```

Metro and Babel are replaced by Vite, which must be told that `.js` files contain JSX:

```js
// W/vite.config.js:20-22
plugins: [react({ include: /\.(js|jsx)$/ })],
esbuild: { loader: 'jsx', include: /src\/.*\.jsx?$/, exclude: [] },
optimizeDeps: { esbuildOptions: { loader: { '.js': 'jsx' } } },
```

| package.json | Mobile | Web |
|---|---|---|
| Module type | not set | `"type": "module"` |
| Scripts | `start`, `android`, `ios`, `test`, `lint`, `docs`, `docs:simplified` | `dev`, `build`, `preview` |
| Removed | `react-native`, `@react-navigation/*`, RN libraries, `lucide-react-native` | |
| Added | | `react-dom`, `lucide-react`, `@fontsource/inter`, `vite`, `@vitejs/plugin-react` |
| Unchanged | `react`, `react-redux`, `@reduxjs/toolkit`, `crypto-js`, `dayjs`, `html-to-text`, `validator` | same versions |

## No counterpart

- **Mobile only:** `__tests__/` and Jest config (the web app has no tests), ESLint and Prettier config,
  `index.js`, `app.json`, `babel.config.js`, `metro.config.js`, `.watchmanconfig`, `Gemfile`, `apk_build/`,
  `docs/`, the doc build scripts, and TA / Lab Engineer sign-in.
- **Web only:** `src/native/`, `src/main.js`, `index.html`, `vite.config.js`, `src/api/seal.js`,
  `.env.example`, `scripts/seedLocalDemo.js`, the desktop sidebar and sign-in layout, and saving paper
  photos and comments to the server.

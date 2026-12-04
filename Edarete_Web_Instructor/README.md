# Edarete Instructor — Web

The instructor side of the Edarete phone app (`../../Edarete_Mobile_Instructor`) running in a web browser, with
React and React DOM. It talks to its own Node + MongoDB server (`../Edarete_Node_Instructor`).

The goal was the **smallest possible change from the React Native code**. All 23 screens, the hooks,
the Redux store, the theme and every `logic/` file are the phone app's own code. The only changes in them are
import paths and the few `WEB CHANGE` lines listed below.

## Run it

You need Node 22.11 or newer, and the server running (see `../Edarete_Node_Instructor/README.md`).

```bash
npm install
npm run dev          # http://localhost:5180
```

Sign in as `hina.shah@itu.edu.pk`. The 6-digit code is printed in the server's console; in development it is
`123456`, set by `DEV_FIXED_OTP` in the server's `.env`.

`npm run build` makes a production build in `dist/`.

## Which server (`.env.local`)

Copy `.env.example` to `.env.local` and restart `npm run dev` after a change.

| `VITE_BACKEND` | Server | `API_TARGET` |
|---|---|---|
| `own` (default) | `Edarete_Node_Instructor`, plain JSON | `http://localhost:4000` |
| `edarete` | `Edarete_Node`, encrypted requests | `http://localhost:3002` |

With `edarete`:

- `VITE_SECRET_KEY` is the server's `SECRET_KEY`. `VITE_PLATFORM_KEY` is the "Web App" 1.0 key in
  that server's `platform_versions` table, so a local database and staging need different values.
- Start the server with Node 22: `npx -y -p node@22.23.4 node index.js`.
- Booting it deletes applied files in `data/migrations` and rewrites `schema.sql`. Undo with
  `git restore data/migrations schema.sql`.
- On MySQL 9.6 or newer, `MD5` is no longer built in and the home screen fails with
  "FUNCTION ... MD5 does not exist". Run once:
  `mysql -uroot -e "INSTALL COMPONENT 'file://component_classic_hashing'"`.
- Paper photos and comments do not work: it has no `/uploads` or `/marking/work` endpoints.
- It also listens on port 4000, so do not run it together with `Edarete_Node_Instructor`.

## How React Native became React

React Native draws `View`, `Text`, `Pressable` and so on with phone widgets. A web page has HTML elements
instead. Rather than rewriting every screen, the project adds one small folder, **`src/native/`**. It provides
the same components and APIs, with the same props, built on HTML (the component map from Lecture 1). Each
file that imported `'react-native'` now imports `'../native'`, and nothing else in it changed.

| React Native (phone)                         | `src/native/` (web)            | What it draws / does                                        |
|----------------------------------------------|--------------------------------|-------------------------------------------------------------|
| `View`                                       | `components.js`                | `<div>` with React Native's flex-column defaults (`native.css`) |
| `Text`                                       | `components.js`                | `<span>`; `numberOfLines` → line clamp                      |
| `TextInput`                                  | `components.js`                | `<input>` / `<textarea>`; `onChangeText`, `onSubmitEditing`, `keyboardType` → `inputMode` |
| `Pressable`                                  | `components.js`                | focusable `<div role="button">` (click, Enter/Space, pressed state) |
| `ScrollView`, `FlatList`, `SectionList`      | `components.js`                | scrolling `<div>`, rows mapped with keys, sticky headers, pull-to-refresh |
| `Image`                                      | `components.js`                | `<img>` with `object-fit` from `resizeMode`                 |
| `Modal`, `ActivityIndicator`, `RefreshControl` | `components.js`              | a portal layer, a CSS spinner, a refresh bar               |
| `StyleSheet` styles                          | `style.js`                     | turns React Native style objects into CSS (`paddingHorizontal`, `flex: 1`, shadows, transforms, ...) |
| `Animated`, `Easing`                         | `animated.js`                  | the same API run with `requestAnimationFrame`               |
| `Alert`, `Keyboard`, `Linking`, `Platform`, `Share`, `useColorScheme` | `apis.js` | an in-page dialog, `blur()`, `window.open`, `'web'`, Web Share / clipboard, `matchMedia` |
| `@react-navigation/*` (stack, bottom tabs)   | `navigation.js`                | same API; state saved in browser history, so Back and refresh work; tab bar becomes a sidebar on wide windows |
| `react-native-safe-area-context`             | `safe-area.js`                 | no notch on the web: insets are 0                           |
| `react-native-svg`                           | `svg.js`                       | real `<svg>` elements                                       |
| `react-native-reanimated`                    | `reanimated.js`                | the toggle switch's spring, as a CSS transition             |
| `@react-native-async-storage/async-storage`  | `async-storage.js`             | `localStorage`, same promise API                            |
| `react-native-image-picker`                  | `image-picker.js`              | the browser's file chooser                                  |
| `lucide-react-native/icons/*`                | `lucide-react/icons/*`         | the same icons for React DOM                                |
| `index.js` + `AppRegistry`                   | `index.html` + `src/main.js`   | `createRoot(...).render(<App />)`                           |

### Every change to the app's own code (search for `WEB CHANGE` / `WEB ADDITION`)

| File | Change |
|------|--------|
| 76 files | `import ... from 'react-native'` → `'../native'` (and the same for the 6 native libraries) |
| `api/client.js` | Removed the double AES layer the staging server needed. Sends plain JSON with `Authorization: Bearer <token>`. Added `upload()` for a photo (`FormData`). |
| `config/env.js` | Points at `/api` (our server) instead of staging + AES keys. |
| `store/index.js` | `APP_ROLES = ['Instructor']` (instructor side only). Added `uploadWorkPhoto`, `saveWork` and `removeWorkPhoto`. |
| `App.js`, `screens/LoginScreen.js` | `require('./assets/logo.png')` → `import`. Logo above the sidebar. |
| `hooks/index.js` | `usePhotoPicker` also passes the picked `File`. |
| `screens/StudentWorkScreen.js` | The paper photo and comment are **saved on the server** (the phone kept them on the phone only, because staging had no endpoint for them). |
| `components/Controls/BottomSheet.js` | On a desktop window the sheet is a centred dialog (on a phone it stays a bottom sheet). |
| `theme/index.js` | The colour values only (same names): Edarete's navy-based palette instead of Apple's iOS greys, light and dark. |
| `components/List/*`, `Controls/*`, `Tags/Chip.js`, `Screen/*` | Web shapes: bordered panels with full-width dividers, 8 px buttons instead of capsules, 6 px tags, a desktop type scale. On a desktop window, `ButtonRow` keeps its buttons at the right end. |
| `screens/LoginScreen.js` | One line: a desktop window starts at the email step (the brand panel replaces the phone splash). |

### The desktop frame (web only)

On a window 900 px or wider, the app uses a **navy sidebar** (logo, the five sections, with the open one marked in the brand's dawn amber, and the signed-in person at the bottom) and a **1080 px content column**. Forms such as New assessment and New component open as **centred dialogs**, and **sign-in** is split into a brand panel and the form. Clickable rows show a hover state. Below 900 px it is the phone layout with the bottom tab bar. The frame lives in `App.js`, `native/navigation.js` and `native/native.css`.

## Features (all from the phone app) and how to test each

| # | Feature | How to test |
|---|---------|-------------|
| 1 | Sign in with an emailed code | Open the app → **Sign in** → type the email → **Send code** → type `123456` → **Verify**. A wrong code shows "That code is not right." |
| 2 | Stay signed in | Refresh the page: you stay signed in, on the same screen. |
| 3 | Home: rings and the week | **Home** shows the *To grade / Open / Upcoming* rings and today's lectures. Switch **Day / Week** and step through days with the arrows. |
| 4 | Add lectures | **Home → Add lectures** → **Create**. A lecture that already exists at that time is skipped, and the message says how many. |
| 5 | Courses and one course | **Courses** → a course: *Class result*, *To grade* and *Closed* rings, with **Assessments / Results / OBE** tabs. |
| 6 | Components | Course **⋮ → New component** (name, kind, weightage, best N−k, CLOs, colour) → **Add component**. Open the component → edit to change it; **Delete** works only while it is empty. |
| 7 | New assessment wizard | Course → **New assessment**: Basics → Questions (MCQ / Code / Text answer, marks, CLOs) → Settings → **Create**. **Copy an earlier one** starts from an old one. |
| 8 | Edit / delete an assessment | Open an assessment → **⋮ → Edit assessment** or **Delete assessment**. |
| 9 | Marking | Assessment → **Mark N students**. Items without questions: type marks in the list → **Save**. With questions: tap a student and mark each question → **Save, next**. A mark over the maximum is refused. |
| 10 | Paper photo and comment (now saved) | On a student's work → **Add a photo of the paper** → pick a JPEG/PNG/WebP. It stays after a refresh. **Remove** deletes it. Type a comment → **Save, next**. |
| 11 | Unsaved-changes guard | Change a mark, then press the browser **Back**: "Discard changes?" appears. |
| 12 | CLO re-tagging | Assessment → **Edit question CLOs** → pick → **Review** → **Save**; **Undo** puts the old tags back. |
| 13 | Results | Course → **Results**: grade bands, the spread of each assessment, the student list. |
| 14 | Grades | **Results → Grades**: *Absolute / Relative* → **Publish** → confirm; **Undo** reverts it. |
| 15 | OBE | Course → **OBE**: CLO attainment against the 50% KPI, bars or list. |
| 16 | Course staff | **⋮ → Appoint course staff**: search for a person (or type a new email), choose TA or Lab engineer and their grants → **Appoint**. The pencil changes their grants. |
| 17 | Mark tab | **Mark**: every assessment across courses, by *To grade / Open / Upcoming / Marked / Missed*, with search and filters. |
| 18 | Students | **Students**: everyone you teach, with search. Tap one for their result, rank, assessments and CLOs, per course. |
| 19 | Profile | **Profile**: role, notifications, **Appearance** (light / dark / system), **Sign out**. |
| 20 | Phone and desktop | Narrow the window below 900 px for the bottom tab bar; widen it for the sidebar. |

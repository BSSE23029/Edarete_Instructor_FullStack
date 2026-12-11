# Edarete Instructor — Web

The instructor side of the Edarete phone app (`../../Edarete_Mobile_Instructor`) running in a web browser, with
React and React DOM. It talks to its own Node + MongoDB server (`../Edarete_Node_Instructor`).

It started as the phone app's code and keeps its screens, Redux store, theme tokens and `logic/` files. The UI is now
plain web React: **MUI** components and **React Router** URLs.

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

## How it is built

| Part | Where | What it uses |
|------|-------|--------------|
| Entry | `index.html`, `src/main.js`, `src/App.js` | Vite, Redux `Provider`, theme, `RouterProvider` |
| Theme | `src/theme/index.js` (colour tokens), `src/theme/mui.js` | `makeMuiTheme(dark)`, `CssBaseline`; `useTheme().colors` and `sx` `'app.<token>'` |
| Routes | `src/routes.js`, `src/shell/` | React Router data router; deep links and browser Back work |
| Shell | `src/shell/AppRoutes.js`, `TabBars.js`, `AuthSplit.js`, `FormDialog.js` | auth gate, sidebar or bottom bar, forms as dialogs over the page |
| Shared components | `src/components/` | `Stack`, `Typography`, `ButtonBase`, `Dialog`, `Drawer`, `List`, `OutlinedInput` ... |
| Mark entry and student roster | `MarksScreen`, `StudentsScreen` | MUI X `DataGrid` (MIT: pages of 100, letter headings do not stick) |
| Alerts | `src/ui/alert.js` | `showAlert(title, message?, buttons?)`, drawn by `<AlertHost />` |
| Browser helpers | `src/ui/web.js`, `src/ui/usePullToRefresh.js` | `localStorage`, open and share links, the file chooser |
| Unsaved changes | `src/hooks/navigation.js` | `useConfirmLeave`: React Router's blocker and `beforeunload` |

Layout rules for new code:

- `Stack` is the layout box (flex column, `flex-shrink: 0`; set in `theme/mui.js`). MUI 9 has no system props: use `style` or `sx`.
- In `style` numbers are pixels. In `sx`, `p`, `m`, `gap` and `borderRadius` numbers are multiplied by 8, so write `'12px'`.
- Keep a `data-testid` on anything a test or screenshot script has to find.

### The desktop frame

On a window 900 px or wider, the app uses a **navy sidebar** (logo, the five sections, with the open one marked in the brand's dawn amber, and the signed-in person at the bottom) and a **1080 px content column**. Forms such as New assessment and New component open as **centred dialogs**, bottom sheets become centred dialogs, and **sign-in** is split into a brand panel and the form. Below 900 px it is the phone layout with the bottom tab bar.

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

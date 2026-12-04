// The screens in the guide: how to reach each one in the running app, and its key parts.
//
// start: where a fresh run begins: 'in' (signed in, Home; the default), 'out' (Login),
//        'norole' ("Continue as"). device: 'phone' | 'desktop' forces that frame width.
// flow: the taps after that start (the page replays them in the live app)
//   ['id', 'course-tab-results']    tap the element with this testID
//   ['pre', 'course-', [skip...]]   tap the first element whose testID starts with this
//   ['tab', 'Courses']              tap this tab (data-testid tab-<name>: bottom bar or sidebar)
//   ['text', 'Quiz 1']              tap the first element whose text starts with this
//   ['type', 'email', 'a@b.pk']     type into the field with this testID
//   ['wait', 'item-screen']         wait until this testID is on screen (scrolled into view first)
//   a 4th item 'optional': skip the step when it is not there (it never switches the server state)
// parts: [where, title, built, note, opts]
//   where   'id:<testID>' | 'pre:<testID prefix>' | 'text:<visible text>'
//   built   [file, text that starts the component's definition] - where the part is BUILT - or null
//   opts    { use: [file, text on the line] } when the builder would pick the wrong line;
//           { on: 'desktop' | 'phone' } for a part only that width draws
// The builder finds by itself where each part is USED (the line that sets its testID or text).
// A part below the fold is listed but not boxed until its card is clicked (the app scrolls to it).

const C = 'src/components/';
const S = 'src/screens/';
// one component per file: src/components/<Folder>/<Name>.js, each `export function <Name>`
const at = (file, name) => [C + file, `export function ${name}`];
const SEG = at('Controls/Segmented.js', 'Segmented');
const FIELD = at('Controls/TextField.js', 'TextField');
const SELECT = at('Controls/SelectField.js', 'SelectField');
const BUTTON = at('Controls/Button.js', 'Button');
const FAB = at('Controls/Fab.js', 'Fab');
const SHEET = at('Controls/BottomSheet.js', 'BottomSheet');
const ITEM = at('List/Item.js', 'Item');
const LIST = at('List/List.js', 'List');
const CARD = at('List/Card.js', 'Card');
const BAND = at('Screen/Band.js', 'Band');
const NAV = name => ['src/native/navigation.js', `export function ${name}`];
const ALERT = ['src/native/apis.js', 'export const Alert'];
const BANDICON = at('Screen/BandIcon.js', 'BandIcon');
const TOPBAR = at('Screen/TopBar.js', 'TopBar');
const PAGETITLE = at('Screen/PageTitle.js', 'PageTitle');
const GLANCE = at('Stats/Glance.js', 'Glance');
const RING = at('Stats/GlanceRing.js', 'GlanceRing');
const METER = at('Stats/Meter.js', 'Meter');
const CLOCARD = at('Stats/CloCard.js', 'CloCard');
const CHIPS = at('Tags/ChoiceChips.js', 'ChoiceChips');
const CHIP = at('Tags/Chip.js', 'Chip');
const TXT = at('Tags/Txt.js', 'Txt');
const COLUMNS = at('Charts/ColumnChart.js', 'ColumnChart');
const HISTOGRAM = at('Charts/ClassHistogram.js', 'ClassHistogram');
const SPREAD = at('Charts/SpreadRow.js', 'SpreadRow');
const WEEK = at('Grids.js', 'WeekStrip');
const COURSELIST = at('CourseCard.js', 'CourseList');

// the Courses tab's testIDs that are not a course row
const COURSE_SKIP = ['courses-screen', 'course-list', 'course-screen', 'course-tab', 'course-more', 'course-export',
  'course-actions', 'course-glance', 'course-staff'];
const OPEN_COURSE = [['tab', 'Courses'], ['wait', 'courses-screen'], ['pre', 'course-', COURSE_SKIP], ['wait', 'course-screen']];
const PROFILE = [['tab', 'Me'], ['wait', 'profile-screen']];
const NEW = [...OPEN_COURSE, ['id', 'new-assessment'], ['wait', 'stepper']];
const EMAIL = 'dev.by.raza+guide@gmail.com';
const TO_EMAIL = [['id', 'splash-sign-in', [], 'optional'], ['wait', 'email']];
// a component row opens its sheet (its items, then Edit component); an item row opens the item
const ITEM_OWN = ['item-screen', 'item-more', 'item-release', 'item-q-mode'];
const OPEN_SHEET = [...OPEN_COURSE, ['pre', 'comp-'], ['wait', 'component-items']];
const OPEN_ITEM = [...OPEN_SHEET, ['pre', 'item-', ITEM_OWN], ['wait', 'item-screen']];
const OPEN_MARKS = [...OPEN_ITEM, ['id', 'mark-students'], ['wait', 'marks-screen']];
const RESULTS = [...OPEN_COURSE, ['id', 'course-tab-results'], ['wait', 'result-mode']];
const GRADES = [...RESULTS, ['id', 'results-group-grades'], ['wait', 'grades-scheme']];
const OBE = [...OPEN_COURSE, ['id', 'course-tab-obe'], ['wait', 'clo-mode']];
const ACTIONS = [...OPEN_COURSE, ['id', 'course-more'], ['wait', 'course-actions']];
const STUDENTS = [['tab', 'Students'], ['wait', 'students-list']];
const EDIT_ITEM = [...OPEN_ITEM, ['id', 'item-more'], ['wait', 'alert'], ['id', 'alert-edit-assessment'], ['wait', 'na-next-1']];

export const SCREENS = [
  // ---------------- Sign in ----------------
  {
    key: 'login-splash', title: 'Sign in: splash', route: 'Login (phone width)', file: S + 'LoginScreen.js', start: 'out', device: 'phone',
    flow: [['wait', 'splash-sign-in']],
    parts: [
      ['id:login-screen', 'The splash (Splash)', [S + 'LoginScreen.js', 'function Splash'], 'Logo, one line and one button on the brand gradient. Phone width only: from 900px LoginScreen starts on the email step (useWide).', { use: [S + 'LoginScreen.js', 'testID="login-screen"'] }],
      ['id:splash-sign-in', 'Sign in (Button)', BUTTON, 'Moves to the email step (setStep). No navigation: one screen with three steps.'],
    ],
  },
  {
    key: 'login', title: 'Sign in: email', route: 'Login > email', file: S + 'LoginScreen.js', start: 'out',
    flow: TO_EMAIL,
    parts: [
      ['text:Mark work, follow', 'Brand panel (App.js)', null, 'WEB ONLY: from 900px with nobody signed in, App.js draws the brand beside the form (class auth-split in native.css).', { on: 'desktop', use: ['src/App.js', 'Mark work, follow CLO'] }],
      ['id:email', 'Email (TextField)', FIELD, 'validateLogin (logic/forms.js) checks it is an email address.'],
      ['id:login-submit', 'Send code (Button)', BUTTON, 'POST /login?step=1 through callApi with withToken: false. Here nothing is sent.'],
    ],
  },
  {
    key: 'login-code', title: 'Sign in: code', route: 'Login > code', file: S + 'LoginScreen.js', start: 'out',
    flow: [...TO_EMAIL, ['type', 'email', EMAIL], ['id', 'login-submit'], ['wait', 'otp']],
    parts: [
      ['id:otp', 'The code (hidden TextInput)', null, 'One invisible input holds the 6 characters; the boxes you see only display them.'],
      ['id:otp-verify', 'Verify (Button)', BUTTON, 'POST /login?step=2, then dispatch(loginSuccess). App.js re-draws from the store: no navigate call. Any 6 characters work here.'],
      ['text:Resend in', 'Resend countdown (Text)', null, 'Counts down with setInterval in an effect (with cleanup); then it becomes the "Resend code" link (otp-resend).', { use: [S + 'LoginScreen.js', 'Resend in {formatCountdown(wait)}'] }],
      ['id:otp-back', 'Back (Pressable)', null, 'To the email step.'],
    ],
  },
  {
    key: 'choose-role', title: 'Continue as', route: 'signed in, no role yet', file: S + 'RolePickerScreen.js', start: 'norole',
    flow: [['wait', 'role-picker']],
    parts: [
      ['text:Continue as', 'Title (Text)', null, 'appRoles() in store/index.js keeps only the Instructor roles. One role is picked for you; here there are two departments.'],
      ['pre:role-', 'One role (Item + IconTile)', ITEM, 'dispatch(selectRole(role)); App.js then shows the app for that role.', { use: [S + 'RolePickerScreen.js', 'testID={`role-${id}`}'] }],
      ['text:You can switch later', 'The note under the list (Text)', null, 'With no Instructor role at all, a Sign out button (role-sign-out) takes the list\'s place.'],
    ],
  },
  // ---------------- Home tab ----------------
  {
    key: 'home', title: 'Home', route: 'Tabs > Home', file: S + 'HomeScreen.js',
    flow: [['wait', 'home-screen']],
    parts: [
      ['id:tab-Home', 'Sidebar (createBottomTabNavigator)', NAV('createBottomTabNavigator'), 'WEB ONLY: from 900px the five tabs are a sidebar on the left. App.js gives it the brand header and the colours.', { on: 'desktop', use: ['src/App.js', '<Tab.Navigator'] }],
      ['id:sidebar-user', 'Signed-in person (SidebarUser)', ['src/App.js', 'function SidebarUser'], 'WEB ONLY: name and email at the foot of the sidebar; opens Profile.', { on: 'desktop' }],
      ['id:tab-Home', 'Tab bar (createBottomTabNavigator)', NAV('createBottomTabNavigator'), 'Under 900px the same five tabs sit at the bottom.', { on: 'phone', use: ['src/App.js', '<Tab.Navigator'] }],
      ['text:Good ', 'Large-title header (Band)', BAND, 'Greeting, date and role.',
        { use: [S + 'HomeScreen.js', '<Band'] }],
      ['id:glance', 'Three rings (Glance + GlanceRing)', GLANCE, 'The Mark tab\'s To grade, Open and Upcoming counts (homeModel().totals.work), in its words. Each ring opens that list.'],
      ['id:tile-to_grade', 'To grade ring', RING, 'One slice per course in its colour; opens the Mark tab on To grade.'],
      ['id:tile-open', 'Open ring', RING, 'Items taking submissions now, as a share of all graded items; opens the Mark tab on Open.'],
      ['id:tile-upcoming', 'Upcoming ring', RING, 'Items not open yet; opens the Mark tab on Upcoming.'],
      ['id:tt-view', 'Day / Week (Segmented)', SEG, 'The timetable\'s heading switch (Timetable.js). Each segment gets `tt-view-<key>`.'],
      ['id:week-prev', 'The week strip (WeekStrip)', WEEK, 'Seven days; tap one to pick it. ‹ / › (week-prev / week-next) move a week; each day is `week-<date>`.',
        { use: [C + 'Grids.js', "testID={'week-' + day.key}"] }],
      ['id:tt-day', 'The picked day (List of Items)', LIST, 'Every item of /teaching/home on that day at its own time (logic/schedule.scheduleEntries); a row (`tt-<subComponentId>`) opens the Item.'],
    ],
  },
  {
    key: 'timetable-week', title: 'Home: the week', route: 'Tabs > Home (Week)', file: S + 'Timetable.js',
    flow: [['wait', 'home-screen'], ['id', 'tt-view-week'], ['wait', 'tt-day-2026-10-12']],
    parts: [
      ['id:tt-view-week', 'Week segment', SEG, 'The whole week, day by day; only days with something on.',
        { use: [S + 'Timetable.js', 'testID="tt-view"'] }],
      ['pre:tt-day-', 'A day heading (Pressable + Section)', at('List/Section.js', 'Section'), 'Tap it to open that day in the Day view.'],
      ['text:Lecture ', 'One row, time on the right (Item)', ITEM, 'The short row: name and course, the time as the end text.',
        { use: [S + 'Timetable.js', 'testID={`tt-${a.subComponentId}`}'] }],
    ],
  },
  {
    key: 'add-lectures', title: 'Add lectures', route: 'Home > Add lectures', file: S + 'Timetable.js',
    flow: [['wait', 'home-screen'], ['id', 'add-lectures'], ['wait', 'add-lectures-sheet']],
    parts: [
      ['id:add-lectures-sheet', 'The sheet (BottomSheet)', SHEET, 'A centred dialog on desktop, a bottom sheet on a phone (useWide). A run of dated lectures: POST /teaching/lectures. The course\'s weekly slots (GET /teaching/timetable) pre-fill it.'],
      ['id:al-course', 'Course (ChoiceChips)', CHIPS, 'One chip per course, in the course colour.'],
      ['id:al-day', 'Days (ChoiceChips multi)', CHIPS, 'The weekdays the lectures fall on.'],
      ['id:al-start', 'Starts (SelectField)', SELECT, 'A sheet of times.'],
      ['id:al-weeks', 'Weeks (TextField)', FIELD, 'How many weeks the run lasts.'],
      ['id:al-create', 'Create (Button)', BUTTON, 'Validates (logic/schedule.validateLectures), then posts the sessions.'],
    ],
  },
  // ---------------- Courses tab ----------------
  {
    key: 'courses', title: 'Courses', route: 'Tabs > Courses', file: S + 'CoursesScreen.js',
    flow: [['tab', 'Courses'], ['wait', 'courses-screen']],
    parts: [
      ['text:Courses', 'Page title (PageTitle)', PAGETITLE, 'Title plus "N courses this semester".', { use: [S + 'CoursesScreen.js', '<PageTitle'] }],
      ['id:tile-result', 'Class result ring', RING, 'Class result across all my courses, weighted by students (homeModel().totals.classAvg).'],
      ['id:tile-closed', 'Closed ring', RING, 'Graded assessments closed, of all graded (ofTotal).'],
      ['id:course-list', 'Course rows (CourseList)', COURSELIST, 'Code, name, closed of graded and the class result.'],
      ['id:course-30', 'One course row (Item)', ITEM, 'Opens the course on Assessments (openCourse in logic/format.js).',
        { use: [C + 'CourseCard.js', "testID={'course-' + course.courseId}"] }],
    ],
  },
  {
    key: 'course', title: 'Course: Assessments', route: 'Courses > Course', file: S + 'CourseScreen.js',
    flow: OPEN_COURSE,
    parts: [
      ['id:course-more', 'Three dots (BandIcon)', BANDICON, 'On Assessments: the course actions sheet. On Results the icon shares the class list, on OBE it opens the web.'],
      ['id:course-glance', 'Three rings (Glance)', GLANCE, 'The same on every segment, and only here.',
        { use: [S + 'CourseScreen.js', '<Glance testID="course-glance"'] }],
      ['id:ring-result', 'Class result ring', RING, 'Opens the Results segment.'],
      ['id:ring-mark', 'To grade ring', RING, 'Opens the Mark tab on To grade for this course.'],
      ['id:ring-closed', 'Closed ring', RING, 'Closed of graded; opens Assessments.'],
      ['id:course-tab', 'Assessments / Results / OBE (Segmented)', SEG, 'Bodies: CourseTabs.js, CourseResults.js, CourseObe.js. Each segment gets `course-tab-<key>`.'],
      ['id:assess-view', 'List / Bands / Donut (Segmented compact)', SEG, 'The components as rows, or their weightages as columns or a donut.'],
      ['pre:comp-', 'One component (Item)', ITEM, 'Weight on the right, a chip with how many wait to be graded. Tap opens its items.'],
      ['id:new-assessment', 'New assessment (Fab)', FAB, 'Shown only with the add_subcomponents grant (selectCan).'],
    ],
  },
  {
    key: 'component-items', title: 'Component: its items', route: 'Course > a component', file: S + 'CourseTabs.js',
    flow: OPEN_SHEET,
    parts: [
      ['id:component-items', 'The sheet (BottomSheet)', SHEET, 'The component\'s items, newest state first.'],
      ['pre:item-', 'One item (Item + StatusChip)', ITEM, 'When, marked of handed in, and its state. Tap opens the Item.'],
      ['id:component-edit', 'Edit component (Item)', ITEM, 'With the add_classcomponent grant: opens the component form on this component.'],
    ],
  },
  {
    key: 'edit-component', title: 'Edit component', route: 'Component sheet > Edit component', file: S + 'ComponentFormScreen.js',
    flow: [...OPEN_SHEET, ['id', 'component-edit'], ['wait', 'component-form']],
    parts: [
      ['id:component-name', 'Name (TextField)', FIELD, 'The name decides the kind on the server.'],
      ['id:component-graded', 'Graded (Item with a switch)', ITEM, 'Fixed while the component has items.'],
      ['id:component-weightage', 'Weightage (TextField)', FIELD, 'The Meter under it adds up the course\'s components.'],
      ['id:policy', 'Which items count (ChoiceChips)', CHIPS, 'Every item, or the best N-k (POLICY_CHIPS in logic/forms.js).'],
      ['id:clo', 'CLOs it covers (ChoiceChips multi)', CHIPS, 'From GET /teaching/course/clos.'],
      ['id:save-component', 'Save changes (Button)', BUTTON, 'PUT /teaching/component/update. Delete component shows only while it has no items.'],
    ],
  },
  {
    key: 'course-actions', title: 'Course actions sheet', route: 'Course > three dots', file: S + 'CourseActions.js',
    flow: ACTIONS,
    parts: [
      ['id:course-actions', 'Actions sheet (CourseActions + BottomSheet)', [S + 'CourseActions.js', 'export default function CourseActions'], 'For an instructor: New assessment, New component, Course staff.'],
      ['pre:action-', 'One action row (ActionRow + Item)', [S + 'CourseActions.js', 'function ActionRow'], 'A small component at the bottom of CourseActions.js. Every prop is named: <ActionRow name icon title subtitle onPress locked />; the testID is `action-<name>`.'],
    ],
  },
  {
    key: 'course-results', title: 'Course: Results (Items)', route: 'Course > Results', file: S + 'CourseResults.js',
    flow: RESULTS,
    parts: [
      ['id:results-export', 'Share icon (BandIcon)', BANDICON, 'Shares the ranked class list as text (shareResults).', { use: [S + 'CourseScreen.js', 'testID="results-export"'] }],
      ['id:results-group', 'Items / Grades (Segmented compact)', SEG, 'Two groupings of the same results. Each segment gets `results-group-<key>`.'],
      ['id:result-mode', 'Bands / Spread (Segmented compact)', SEG, 'The class result as a histogram or as one box plot.'],
      ['text:Mean ', 'Class result (Card + ClassHistogram)', HISTOGRAM, 'Students per 10% band (bands under the pass mark are faint), then the mean and the pass rate.',
        { use: [S + 'CourseResults.js', '{`Mean ${formatPercent'] }],
      ['text:Box: middle half', 'One card per component (Card + SpreadRow)', SPREAD, 'Each marked item as a box plot; a row opens the Item.',
        { use: [S + 'CourseResults.js', 'sub="Box: middle half'] }],
    ],
  },
  {
    key: 'course-grades', title: 'Course: Results (Grades)', route: 'Course > Results > Grades', file: S + 'CourseGrades.js',
    flow: GRADES,
    parts: [
      ['id:grades-scheme', 'Absolute / Relative (Segmented compact)', SEG, 'One policy each of POST /course/grading/preview; nothing is saved.'],
      ['id:grades-publish', 'Publish grades (Button)', BUTTON, 'Instructor with publish_obe_grades: a dry run first (the diff sheet).'],
      ['id:grades-mode', 'Bars / Table (Segmented compact)', SEG, 'The grade distribution as columns or as grade, cutoff and count.'],
      ['id:grades-bars', 'Distribution (ColumnChart)', COLUMNS, 'A column per grade with its count; F is faint.'],
      ['id:grades-students', 'Students (List)', LIST, 'Each student\'s letter in the picked scheme.'],
      ['pre:grade-', 'One student (Item)', ITEM, 'Name, registration number and result; the letter on the right.'],
    ],
  },
  {
    key: 'grades-publish', title: 'Publish grades sheet', route: 'Grades > Publish grades', file: S + 'CourseGrades.js',
    flow: [...GRADES, ['id', 'grades-publish'], ['wait', 'grades-sheet'], ['wait', 'grades-confirm']],
    parts: [
      ['id:grades-sheet', 'The diff (BottomSheet)', SHEET, 'The dry run of POST /obe/course/grading/publish: who changes, before → after.'],
      ['pre:diff-', 'One change (Item)', ITEM, 'The student and the grade before → after.'],
      ['id:grades-confirm', 'Publish N grades (Button)', BUTTON, 'Asks once more, then publishes; Undo (grades-undo) sends the reply\'s revert.'],
    ],
  },
  {
    key: 'course-obe', title: 'Course: OBE', route: 'Course > OBE', file: S + 'CourseObe.js',
    flow: OBE,
    parts: [
      ['id:course-export', 'Share icon (BandIcon)', BANDICON, 'Opens the web\'s OBE pages.', { use: [S + 'CourseScreen.js', 'testID="course-export"'] }],
      ['id:clo-mode', 'Bars / List (Segmented compact)', SEG, 'The CLOs against the KPI, or what each one is.'],
      ['text:Class attainment', 'Class attainment (CloCard)', CLOCARD, 'One KpiBar row per CLO from GET /obe/course/clo/attainment, the KPI line at definition.marksKpi.',
        { use: [S + 'CourseObe.js', '<CloCard'] }],
    ],
  },
  {
    key: 'course-obe-list', title: 'Course: OBE (List)', route: 'Course > OBE > List', file: S + 'CourseObe.js',
    flow: [...OBE, ['id', 'clo-mode-list'], ['wait', 'clo-301']],
    parts: [
      ['id:clo-mode-list', 'List segment', SEG, 'What each CLO is.', { use: [S + 'CourseObe.js', 'testID="clo-mode"'] }],
      ['id:clo-301', 'One CLO (Item + Chip)', ITEM, 'Description, Bloom level, PLOs and the questions that assess it (/obe/course/outcomes); the chip is students met of assessed.',
        { use: [S + 'CourseObe.js', 'testID={`clo-${clo.cloId}`}'] }],
    ],
  },
  {
    key: 'item', title: 'Assessment (Item)', route: 'Course > component > item', file: S + 'ItemScreen.js',
    flow: OPEN_ITEM,
    parts: [
      ['id:item-more', 'Three dots (BandIcon)', BANDICON, 'Edit assessment (the wizard) or Delete assessment.'],
      ['text:Marks so far', 'Marks so far (Card + ColumnChart)', CARD, 'How the marked work is spread.'],
      ['id:item-q-mode', 'Questions / CLOs (Segmented compact)', SEG, 'The Questions card: one row per question, or one per CLO.'],
      ['pre:item-q-', 'One question (Item + CLO chips)', ITEM, 'Text, marks, CLO chips and the class average.',
        { use: [S + 'ItemScreen.js', 'testID={`item-q-${q.questionId}`}'] }],
    ],
  },
  {
    key: 'item-menu', title: 'Assessment: three dots', route: 'Item > three dots', file: S + 'ItemScreen.js',
    flow: [...OPEN_ITEM, ['id', 'item-more'], ['wait', 'alert']],
    parts: [
      ['id:alert', 'The menu (Alert.alert)', ALERT, 'The phone\'s dialog, drawn on the page by native/apis.js in its own React root.', { use: [S + 'ItemScreen.js', 'Alert.alert(name, null, ['] }],
      ['id:alert-edit-assessment', 'Edit assessment', ALERT, 'navigation.navigate(\'NewAssessment\', { courseId, editId }).', { use: [S + 'ItemScreen.js', "text: 'Edit assessment'"] }],
      ['id:alert-delete-assessment', 'Delete assessment', ALERT, 'Asks again, then DELETE /crud/subcomponents.', { use: [S + 'ItemScreen.js', "text: 'Delete assessment'"] }],
    ],
  },
  {
    key: 'item-actions', title: 'Assessment: actions', route: 'Item (scrolled down)', file: S + 'ItemScreen.js',
    flow: [...OPEN_ITEM, ['wait', 'item-release']],
    parts: [
      ['id:mark-students', 'Mark N students (Item)', ITEM, 'Opens Marks; locked without the add_subcomponentmarks grant.'],
      ['id:retag-open', 'Edit question CLOs (Item)', ITEM, 'Instructor (or update_subcomponents): opens the CLO sheet; after saving it offers Undo (retag-undo).'],
      ['id:item-release', 'Release marks (Item with a switch)', ITEM, 'Disabled: releasing is set on the web for now.'],
    ],
  },
  {
    key: 'item-clos', title: 'Edit question CLOs', route: 'Item > Edit question CLOs', file: S + 'ItemScreen.js',
    flow: [...OPEN_ITEM, ['id', 'retag-open'], ['wait', 'retag-sheet']],
    parts: [
      ['id:retag-sheet', 'The sheet (BottomSheet)', SHEET, 'Each question with its CLO chips; POST /obe/activity/clos.'],
      ['pre:retag-q', 'One question\'s CLOs (ChoiceChips multi)', CHIPS, 'Several CLOs allowed.'],
      ['id:retag-review-btn', 'Review (Button)', BUTTON, 'A dry run: the changed questions, before → after; then Save.'],
    ],
  },
  {
    key: 'marks', title: 'Marks (quick marking)', route: 'Item > Mark students', file: S + 'MarksScreen.js',
    flow: OPEN_MARKS,
    parts: [
      ['text:Marked', 'Progress (Card + Meter)', METER, 'How many students are marked so far.', { use: [S + 'MarksScreen.js', '<Meter'] }],
      ['id:marks-view', 'To grade / Marked (Segmented)', SEG, 'Switches which students are listed.'],
      ['pre:student-', 'One student (Item)', ITEM, 'The mark so far out of the total; tap opens Student work to mark each question.'],
    ],
  },
  {
    key: 'student-work', title: 'Student work', route: 'Marks > a student', file: S + 'StudentWorkScreen.js',
    flow: [...OPEN_MARKS, ['pre', 'student-'], ['wait', 'student-work']],
    parts: [
      ['id:student-work', 'Header (TopBar)', TOPBAR, 'The student, the registration number and where they are in the list.', { use: [S + 'StudentWorkScreen.js', '<TopBar'] }],
      ['id:work-photo-add', 'Add a photo of the paper (Item)', ITEM, 'WEB CHANGE: opens the file chooser (native/image-picker.js), uploads the photo and saves it on this student\'s work (uploadWorkPhoto). Then the row shows it with Remove.'],
      ['pre:q-', 'One question\'s mark (MarkInput)', at('Controls/MarkInput.js', 'MarkInput'), 'Red when outside 0..max.',
        { use: [S + 'StudentWorkScreen.js', '`q-${q.questionId}`'] }],
      ['id:work-clos', 'Per-CLO line (Txt)', TXT, 'The typed marks summed per CLO of the questions.'],
      ['id:work-comment', 'Comment (TextField)', FIELD, 'WEB CHANGE: saved on the server with the marks, when it changed (saveWork: PUT /marking/work/:item/:student).'],
      ['id:work-save-next', 'Save, next (Button)', BUTTON, 'Saves and opens the next student.'],
    ],
  },
  {
    key: 'new-assessment', title: 'New assessment', route: 'Course > New assessment', file: S + 'NewAssessmentScreen.js',
    flow: [...OPEN_COURSE, ['id', 'new-assessment'], ['wait', 'stepper']],
    parts: [
      ['id:stepper', 'Steps (Stepper)', [S + 'NewAssessmentScreen.js', 'function Stepper'], 'Basics, Questions, Settings; the steps set up on the web are dashed.'],
      ['id:na-course', 'Course (SelectField)', SELECT, 'A sheet of my courses.'],
      ['pre:na-comp-', 'Which component (tiles)', [S + 'NewAssessmentSteps.js', 'export function BasicsStep'], 'In the component shades with their item counts.'],
      ['id:na-name', 'Name (TextField)', FIELD, 'Field adds the label and red asterisk; validation comes from logic/forms.js.'],
      ['id:na-total', 'Total marks (TextField)', FIELD, 'Numbers only.'],
      ['id:na-weightage', 'Weightage (TextField)', FIELD, 'With the live share line under it (na-weight-line).'],
      ['id:na-opens', 'Opens on (SelectField)', SELECT, 'Opens the day and time sheet (na-when-sheet).'],
    ],
  },
  {
    key: 'na-when', title: 'New assessment: opens on', route: 'New assessment > Opens on', file: S + 'NewAssessmentSteps.js',
    flow: [...NEW, ['id', 'na-opens'], ['wait', 'na-when-sheet']],
    parts: [
      ['id:na-when-sheet', 'Day and time (BottomSheet)', SHEET, 'A dialog on desktop, a bottom sheet on a phone.'],
      ['id:na-day', 'Day (SelectField)', SELECT, 'Pick the day it opens.'],
      ['id:na-time', 'Time (SelectField)', SELECT, 'Pick the time.'],
      ['id:na-when-done', 'Done (Button)', BUTTON, 'Closes the sheet.'],
    ],
  },
  {
    key: 'edit-assessment', title: 'Edit assessment', route: 'Item > three dots > Edit', file: S + 'NewAssessmentScreen.js',
    flow: EDIT_ITEM,
    parts: [
      ['id:stepper', 'Steps (Stepper)', [S + 'NewAssessmentScreen.js', 'function Stepper'], 'The same wizard as New assessment, filled from GET /SubcomponentBundleEdit (editId).'],
      ['id:na-name', 'Name (TextField)', FIELD, 'The saved name.'],
      ['id:na-next-1', 'Next (Button)', BUTTON, 'Checks the basics (validateBasics in logic/assessment.js), then Questions.'],
    ],
  },
  {
    key: 'na-questions', title: 'Wizard: Questions', route: 'Edit assessment > Next', file: S + 'NewAssessmentQuestions.js',
    flow: [...EDIT_ITEM, ['id', 'na-next-1'], ['wait', 'na-add-question']],
    parts: [
      ['id:na-q1', 'One question (QuestionCard)', [S + 'NewAssessmentQuestions.js', 'function QuestionCard'], 'Type, text, marks, minutes and the CLO it assesses.', { use: [S + 'NewAssessmentQuestions.js', 'testID={`na-q${n}`}'] }],
      ['id:na-add-question', 'Add question', null, 'Appends an empty question (emptyQuestion in logic/forms.js).'],
      ['id:na-bulk', 'Paste several', null, 'Opens the bulk sheet.'],
      ['id:na-marks-sum', 'Marks sum', null, 'The question marks against the total.'],
      ['id:na-next-2', 'Next (Button)', BUTTON, 'validateQuestions, then Settings.'],
    ],
  },
  {
    key: 'na-bulk', title: 'Wizard: paste questions', route: 'Questions > bulk', file: S + 'NewAssessmentQuestions.js',
    flow: [...EDIT_ITEM, ['id', 'na-next-1'], ['wait', 'na-bulk'], ['id', 'na-bulk'], ['wait', 'na-bulk-sheet']],
    parts: [
      ['id:na-bulk-sheet', 'The sheet (BottomSheet)', SHEET, 'Many questions from pasted text.'],
      ['id:na-bulk-text', 'The text (TextField)', FIELD, 'One question per line.'],
      ['id:na-bulk-add', 'Add (Button)', BUTTON, 'Turns the lines into questions.'],
    ],
  },
  {
    key: 'na-settings', title: 'Wizard: Settings', route: 'Edit assessment > Settings', file: S + 'NewAssessmentSteps.js',
    flow: [...EDIT_ITEM, ['id', 'na-next-1'], ['wait', 'na-next-2'], ['id', 'na-next-2'], ['wait', 'na-create']],
    parts: [
      ['id:na-late', 'Late submissions', null, 'Whether late work is accepted, and the penalty.'],
      ['id:na-visible', 'Visible to students', null, 'A switch row.'],
      ['id:na-review', 'Review (Card)', CARD, 'What will be saved, before you save it.'],
      ['id:na-create', 'Save (Button)', BUTTON, 'PUT /SubcomponentBundleEdit when editing, POST /AddSubcomponentBundle when new.'],
    ],
  },
  {
    key: 'new-component', title: 'New component', route: 'Course actions > New component', file: S + 'ComponentFormScreen.js',
    flow: [...ACTIONS, ['id', 'action-component'], ['wait', 'component-form']],
    parts: [
      ['id:component-name', 'Name (TextField)', FIELD, 'The component name.'],
      ['id:kind', 'Kind (ChoiceChips)', CHIPS, 'Quiz, assignment, lab, exam...: rewrites the name\'s kind word (new only).'],
      ['id:component-graded', 'Graded (Item with a switch)', ITEM, 'Fixed by the kind for some kinds.'],
      ['id:component-weightage', 'Weightage (TextField)', FIELD, 'Checked against the course total (the Meter below it); past 100% is a warning.'],
      ['id:policy', 'Which items count (ChoiceChips)', CHIPS, 'Every item, or the best N-k.'],
      ['id:clo', 'CLOs it covers (ChoiceChips multi)', CHIPS, 'Optional, as on the web.'],
    ],
  },
  {
    key: 'course-staff', title: 'Course staff', route: 'Course actions > Course staff', file: S + 'CourseStaffScreen.js',
    flow: [...ACTIONS, ['id', 'action-staff'], ['wait', 'course-staff']],
    parts: [
      ['id:staff-search', 'Person search (TextField)', FIELD, 'Finds a person to appoint.'],
      ['id:staff-role', 'Role (Segmented)', SEG, 'TA or Lab Engineer.'],
      ['pre:grant-', 'One grant (Item with a switch)', ITEM, 'What they can do in this course only.'],
      ['pre:staff-', 'Current staff (Item + Avatar)', ITEM, 'Tap a person to edit their grants.'],
    ],
  },
  // ---------------- Mark tab ----------------
  {
    key: 'mark', title: 'Mark tab', route: 'Tabs > Mark', file: S + 'MarkTabScreen.js',
    flow: [['tab', 'Mark'], ['wait', 'mark-tab']],
    parts: [
      ['id:mark-filters', 'Filters button (Pressable)', null, 'In the title row (PageTitle right). Opens the Filters sheet; shows how many filters are on.'],
      ['id:mark-search', 'Search (TextField search)', FIELD, '`search` adds the magnifier inside the box.'],
      ['id:f-status', 'Work groups (Segmented)', SEG, 'To grade / Open / Upcoming / Marked / Missed (WORK in logic/teaching), each with its count. Each segment gets `f-status-<key>`.'],
      ['pre:row-', 'One item (SectionList row)', ITEM, 'Grouped by course under sticky headers; a row to grade opens Marks, any other the Item.'],
    ],
  },
  {
    key: 'mark-filters', title: 'Mark: Filters sheet', route: 'Mark > Filters', file: S + 'MarkTabScreen.js',
    flow: [['tab', 'Mark'], ['wait', 'mark-tab'], ['id', 'mark-filters'], ['wait', 'mark-filters-sheet']],
    parts: [
      ['id:mark-filters-sheet', 'The sheet (BottomSheet)', SHEET, 'Everything that is not the work-group switch.'],
      ['id:f-kind', 'Kind (ChoiceChips)', CHIPS, 'Quiz, Lab, Assignment...: only kinds that exist. Tap again to clear. Each chip is `f-kind-<kind>`.'],
      ['id:f-course', 'Course (ChoiceChips)', CHIPS, 'All courses or one, in the course colour (`f-course-<id>`).'],
      ['id:mark-filters-done', 'Show N items (Button)', BUTTON, 'Closes the sheet; the count is what the list now shows.'],
    ],
  },
  {
    key: 'mark-filtered', title: 'Mark: a filter on', route: 'Mark > Filters > Lab', file: S + 'MarkTabScreen.js',
    flow: [['tab', 'Mark'], ['wait', 'mark-tab'], ['id', 'mark-filters'], ['wait', 'mark-filters-sheet'], ['id', 'f-kind-lab'],
      ['id', 'mark-filters-done'], ['wait', 'f-clear-kind']],
    parts: [
      ['id:mark-filters', 'Filters 1 (Pressable)', null, 'Filled while a filter is on, with the count.'],
      ['id:f-clear-kind', 'The filter that is on (Chip with an x)', CHIP, 'Tap it to take that filter off (`f-clear-<key>`).'],
      ['pre:row-', 'What is left (SectionList row)', ITEM, 'Only the labs, in the picked work group.'],
    ],
  },
  // ---------------- Students tab ----------------
  {
    key: 'students', title: 'Students', route: 'Tabs > Students', file: S + 'StudentsScreen.js',
    flow: STUDENTS,
    parts: [
      ['text:Students', 'Page title (PageTitle)', PAGETITLE, 'Title plus how many people.', { use: [S + 'StudentsScreen.js', '<PageTitle'] }],
      ['id:students-search', 'Search (TextField search)', FIELD, 'By name or registration number.'],
      ['id:students-list', 'A to Z (SectionList)', null, 'Every person I teach once (logic/teaching.peopleOf merges the class reports by registration number), under letter headings.'],
      ['pre:student-', 'One person (Item + Avatar)', ITEM, 'Registration number and their courses; opens the student.'],
    ],
  },
  {
    key: 'student', title: 'Student', route: 'Students > a person', file: S + 'StudentScreen.js',
    flow: [...STUDENTS, ['pre', 'student-'], ['wait', 'student-screen']],
    parts: [
      ['id:student-course', 'Course (SelectField)', SELECT, 'With more than one of my courses: picks which one the page shows.'],
      ['id:student-glance', 'Result, Rank, CLOs met (Glance)', GLANCE, 'From GET /teaching/report/student.'],
      ['pre:student-item-', 'One assessment (Item)', ITEM, 'Marks out of the total, or Not marked / Missed; opens the Item.'],
      ['pre:student-clo-', 'One CLO (Item + Chip)', ITEM, 'The student\'s percent; green when met at 50%.'],
    ],
  },
  // ---------------- Profile tab ----------------
  {
    key: 'profile', title: 'Profile', route: 'Tabs > Profile', file: S + 'ProfileScreen.js',
    flow: PROFILE,
    parts: [
      ['id:switch-role', 'Switch role (Item)', ITEM, 'Opens the role picker (RolePickerScreen.js); the tabs rebuild for the new role.'],
      ['id:appearance', 'Appearance (Item)', ITEM, 'System, light or dark (theme-<key>).'],
      ['pre:notify-', 'Notification switches (Item toggle)', ITEM, 'Saved in this browser (AsyncStorage over localStorage).'],
      ['id:open-web', 'Open on the web (Item)', ITEM, 'Linking.openURL: a new browser tab with the full portal.'],
      ['id:sign-out', 'Sign out (Item)', ITEM, 'Dispatches logout(); store.subscribe in store/index.js then removes the saved session from AsyncStorage.'],
    ],
  },
  {
    key: 'appearance', title: 'Appearance sheet', route: 'Profile > Appearance', file: S + 'ProfileScreen.js',
    flow: [...PROFILE, ['id', 'appearance'], ['wait', 'theme-system']],
    parts: [
      ['id:theme-system', 'System', null, 'Follows the computer (useColorScheme: prefers-color-scheme).', { use: [S + 'ProfileScreen.js', 'testID={`theme-${m.key}`}'] }],
      ['id:theme-light', 'Light', null, 'setMode in theme/index.js; saved under themeMode.', { use: [S + 'ProfileScreen.js', 'testID={`theme-${m.key}`}'] }],
      ['id:theme-dark', 'Dark', null, 'Every screen recolours through useTheme().', { use: [S + 'ProfileScreen.js', 'testID={`theme-${m.key}`}'] }],
    ],
  },
  {
    key: 'role-picker', title: 'Switch role', route: 'Profile > Switch role', file: S + 'RolePickerScreen.js',
    flow: [...PROFILE, ['id', 'switch-role'], ['wait', 'role-picker']],
    parts: [
      ['id:role-back', 'Back arrow (Pressable)', null, 'Only when opened from Profile (navigation.canGoBack()); right after sign-in the same screen has nothing to go back to.'],
      ['text:Continue as', 'Title and how many roles (Text)', null, 'appRoles() in store/index.js keeps only the Instructor roles.'],
      ['pre:role-', 'One role (Item + IconTile)', ITEM, 'Tap: dispatch(selectRole(role)), then back to Profile. A tick marks the role in use.',
        { use: [S + 'RolePickerScreen.js', 'testID={`role-${id}`}'] }],
    ],
  },
];

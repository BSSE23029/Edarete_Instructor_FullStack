# Screens and the APIs they call

Traced by reading imports and call sites in `Edarete_Web_Instructor/src` (working tree, including uncommitted changes). Nothing was run. Request details are in the per-API docs linked in each row.

- Routes: [AppRoutes.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/shell/AppRoutes.js:69), [FormDialog.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/shell/FormDialog.js:33), [routes.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/routes.js:20). `:tab` is one of `home`, `courses`, `mark`, `students`, `me`.
- Every request goes through [callApi](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:235), except the multipart upload and the storage PUT. A GET that never reached the server is retried once ([L259](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:259)). A 401 signs the user out.
- `GET` rows marked "on load" use [useApi](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useApi.js:71), which fetches on mount and when path or query change.
- Shell code (`App.js`, `shell/`, `components/`, navigation hooks) calls no API itself. It does keep pages mounted underneath others, see "Mounted together".

## Mounted together

| URL | Also mounted, so its calls also fire |
|---|---|
| `/:tab/course/:courseId/item/:subComponentId/marks/:enrollmentId` | MarksScreen, hidden under StudentWorkScreen ([MarksLayer](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/shell/AppRoutes.js:46)). Each has its own `GET /marking/subcomponent`. |
| `/course/:courseId/new-assessment`, `.../component`, `.../staff` | The page behind the dialog. On a deep link that is CourseScreen ([L94](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/shell/AppRoutes.js:94)). |

## LoginScreen

Any URL while signed out ([AppRoutes.js:157](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/shell/AppRoutes.js:157)). Wide windows wrap it in `AuthSplit` (no API).

| API | When it fires | Call site | Doc |
|---|---|---|---|
| `POST /login?step=1` | "Send code", the email field's submit key, "Resend code" | [LoginScreen.js:194](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/LoginScreen.js:194) -> [LoginScreen.js:178](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/LoginScreen.js:178) | [01-login](apis/01-login.md) |
| `POST /login?step=2` | "Verify" or the code field's done key | [LoginScreen.js:215](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/LoginScreen.js:215) -> [LoginScreen.js:178](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/LoginScreen.js:178) | [01-login](apis/01-login.md) |

## RolePickerScreen

`/me/role`, and any URL when signed in with no role.

Calls no API. Picking a role and signing out only change the Redux store.

## HomeScreen

`/home` (also the fallback for unknown URLs). Renders `Timetable`.

| API | When it fires | Call site | Doc |
|---|---|---|---|
| `GET /teaching/home` | On load; pull to refresh / retry | [HomeScreen.js:52](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/HomeScreen.js:52) -> [useCourses.js:25](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useCourses.js:25) | [02-home](apis/02-home.md) |
| `GET /teaching/timetable?course_id` | `Timetable`: when the "Add lectures" sheet opens, and again when its course changes | [Timetable.js:278](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/Timetable.js:278) | [12-timetable](apis/12-timetable.md) |
| `POST /teaching/lectures` | `Timetable`: the sheet's create button, after validation | [Timetable.js:308](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/Timetable.js:308) | [13-lectures](apis/13-lectures.md) |
| `GET /teaching/home` | After lectures are created (`onAdded`) | [Timetable.js:330](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/Timetable.js:330) -> [HomeScreen.js:140](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/HomeScreen.js:140) | [02-home](apis/02-home.md) |

"Add lectures" is shown only with the `add_subcomponents` permission. `Timetable` is a sub-component, not a route.

## CoursesScreen

`/courses`. Renders `components/CourseCard` (`CourseList`, no API).

| API | When it fires | Call site | Doc |
|---|---|---|---|
| `GET /teaching/home` | On load; pull to refresh | [CoursesScreen.js:18](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CoursesScreen.js:18) -> [useCourses.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useCourses.js:64) | [02-home](apis/02-home.md) |

## MarkTabScreen

`/mark?status&courseId&kind`

| API | When it fires | Call site | Doc |
|---|---|---|---|
| `GET /teaching/home` | On load; pull to refresh | [MarkTabScreen.js:86](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/MarkTabScreen.js:86) -> [useCourses.js:25](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useCourses.js:25) | [02-home](apis/02-home.md) |

The query values filter on the client; they are not sent.

## StudentsScreen

`/students`

| API | When it fires | Call site | Doc |
|---|---|---|---|
| `GET /teaching/home` | On load; pull to refresh | [StudentsScreen.js:114](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentsScreen.js:114) -> [useCourses.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useCourses.js:64) | [02-home](apis/02-home.md) |
| `GET /teaching/report/class?course_id` | One request per course, once courses arrive and when the set of course ids changes; again on pull to refresh | [StudentsScreen.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentsScreen.js:130), [StudentsScreen.js:182](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentsScreen.js:182) -> [StudentsScreen.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentsScreen.js:29) | [08-classReport](apis/08-classReport.md) |

A failed class report is swallowed: that course adds no students.

## ProfileScreen

`/me`

Calls no API. "Open web portal" buttons only open a URL ([L184](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ProfileScreen.js:184)).

## CourseScreen

`/:tab/course/:courseId?tab=assessments|results|obe`. Renders `CourseTabs`, `CourseResults` (which renders `CourseGrades`), `CourseObe` and `CourseActions`.

| API | When it fires | Call site | Doc |
|---|---|---|---|
| `GET /teaching/home` | On load, with `course_ids=:courseId`; again when a form over the page closes | [CourseScreen.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseScreen.js:101) -> [useCourses.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useCourses.js:101); reload [CourseScreen.js:126](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseScreen.js:126) | [02-home](apis/02-home.md) |
| `GET /course/outline?course_id` | On load (staff names in the header) | [CourseScreen.js:110](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseScreen.js:110) | [15-outline](apis/15-outline.md) |
| `GET /teaching/report/class?course_id` | When the Results segment is shown (`?tab=results`); retry | [CourseScreen.js:123](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseScreen.js:123) | [08-classReport](apis/08-classReport.md) |
| `GET /obe/course/clo/attainment?course_id` | `CourseObe`: when the OBE segment is shown; retry | [CourseObe.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseObe.js:31) | [07-attainment](apis/07-attainment.md) |
| `GET /obe/course/outcomes?course_id` | `CourseObe`: when the OBE segment is shown | [CourseObe.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseObe.js:32) | [14-outcomes](apis/14-outcomes.md) |
| `POST /course/grading/preview` | `CourseGrades`: when Results > Grades is shown, when the course changes, "Try again" | [CourseGrades.js:91](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseGrades.js:91) | [21-gradingPreview](apis/21-gradingPreview.md) |
| `POST /obe/course/grading/publish` | `CourseGrades`: publish button (`dryRun: true`) | [CourseGrades.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseGrades.js:152) -> [CourseGrades.js:135](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseGrades.js:135) | [22-gradingPublish](apis/22-gradingPublish.md) |
| `POST /obe/course/grading/publish` | `CourseGrades`: "Publish" confirmed (`dryRun: false`) | [CourseGrades.js:191](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseGrades.js:191) -> [CourseGrades.js:135](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseGrades.js:135) | [22-gradingPublish](apis/22-gradingPublish.md) |
| `POST /obe/course/grading/revert` | `CourseGrades`: "Undo" after a publish | [CourseGrades.js:209](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseGrades.js:209) | [23-gradingRevert](apis/23-gradingRevert.md) |

`CourseTabs`, `CourseActions` and `CourseResults` call no API of their own. `CourseResults` shows the class report fetched by `CourseScreen` ([retry](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseResults.js:93)). Publishing needs `publish_obe_grades` and a non-assistant role.

## ItemScreen

`/:tab/course/:courseId/item/:subComponentId`. Renders `StatTable` (no API).

| API | When it fires | Call site | Doc |
|---|---|---|---|
| `GET /teaching/home` | On load, with `course_ids=:courseId` | [ItemScreen.js:91](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:91) -> [useCourses.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useCourses.js:101) | [02-home](apis/02-home.md) |
| `GET /teaching/item?course_id&sub_component_id` | On load; pull to refresh; on return from the mark list or a form | [ItemScreen.js:98](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:98); reload [ItemScreen.js:122](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:122) | [03-item](apis/03-item.md) |
| `GET /SubcomponentBundleEdit?id` | On load; again after question CLOs are saved or undone | [ItemScreen.js:103](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:103); reload [ItemScreen.js:304](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:304), [ItemScreen.js:314](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:314) | [18-bundle](apis/18-bundle.md) |
| `GET /marking/subcomponent?subComponentId` | On load; on return from the mark list or a form | [ItemScreen.js:104](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:104); reload [ItemScreen.js:122](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:122) | [04-marks](apis/04-marks.md) |
| `GET /teaching/course/clos?course_id` | On load | [ItemScreen.js:105](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:105) | [06-clos](apis/06-clos.md) |
| `DELETE /crud/subcomponents?id` | More menu > "Delete assessment" > "Delete" | [ItemScreen.js:203](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:203) | [24-itemDelete](apis/24-itemDelete.md) |
| `POST /obe/activity/clos` | Re-tag sheet "Review" (`dryRun: true`) | [ItemScreen.js:293](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:293) -> [ItemScreen.js:257](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:257) | [20-activityClos](apis/20-activityClos.md) |
| `POST /obe/activity/clos` | Re-tag sheet "Save" (`dryRun: false`) | [ItemScreen.js:298](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:298) -> [ItemScreen.js:257](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:257) | [20-activityClos](apis/20-activityClos.md) |
| `POST /obe/activity/clos` | "Undo" after a save | [ItemScreen.js:309](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:309) -> [ItemScreen.js:257](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:257) | [20-activityClos](apis/20-activityClos.md) |

## MarksScreen

`/:tab/course/:courseId/item/:subComponentId/marks`

| API | When it fires | Call site | Doc |
|---|---|---|---|
| `GET /marking/subcomponent?subComponentId` | On load; on focus return if nothing is unsaved; after a save | [MarksScreen.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/MarksScreen.js:38) -> [useMarkSheet.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/forms/useMarkSheet.js:32); reload [MarksScreen.js:70](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/MarksScreen.js:70), [MarksScreen.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/MarksScreen.js:101) | [04-marks](apis/04-marks.md) |
| `POST /marking/savemarks` | "Save": all changed students | [MarksScreen.js:87](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/MarksScreen.js:87) -> [useMarkSheet.js:118](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/forms/useMarkSheet.js:118) -> [index.js:285](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:285) | [05-saveMarks](apis/05-saveMarks.md) |

## StudentWorkScreen

`/:tab/course/:courseId/item/:subComponentId/marks/:enrollmentId`. MarksScreen stays mounted underneath.

| API | When it fires | Call site | Doc |
|---|---|---|---|
| `GET /marking/subcomponent?subComponentId` | On load; retry | [StudentWorkScreen.js:85](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:85) -> [useMarkSheet.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/forms/useMarkSheet.js:32) | [04-marks](apis/04-marks.md) |
| `GET /SubcomponentBundleEdit?id` | On load (question text and CLO ids) | [StudentWorkScreen.js:46](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:46) | [18-bundle](apis/18-bundle.md) |
| `GET /teaching/course/clos?course_id` | On load (CLO names) | [StudentWorkScreen.js:51](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:51) | [06-clos](apis/06-clos.md) |
| `POST /marking/savemarks` | "Save, next", if this student's marks changed | [StudentWorkScreen.js:165](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:165) -> [useMarkSheet.js:118](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/forms/useMarkSheet.js:118) -> [index.js:285](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:285) | [05-saveMarks](apis/05-saveMarks.md) |
| `PUT /marking/work/:subComponentId/:enrollmentId` | "Save, next", if the comment changed (`{comment}`) | [StudentWorkScreen.js:173](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:173) -> [index.js:338](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:338) | [29-work](apis/29-work.md) |
| `POST /uploads` | `own` mode: a photo is picked | [StudentWorkScreen.js:107](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:107) -> [index.js:314](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:314) -> [client.js:264](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:264) | [26-upload](apis/26-upload.md) |
| `PUT /marking/work/:subComponentId/:enrollmentId` | `own` mode: right after that upload (`{photoUrl}`) | [index.js:319](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:319) -> [index.js:338](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:338) | [29-work](apis/29-work.md) |
| `POST /uploads/start` | `edarete` mode: a photo is picked | [StudentWorkScreen.js:107](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:107) -> [index.js:325](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:325) | [27-uploadStart](apis/27-uploadStart.md) |
| `POST /uploads/complete` | `edarete` mode: after the bytes are PUT to the signed storage URL | [index.js:333](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:333) | [28-uploadComplete](apis/28-uploadComplete.md) |
| `DELETE /marking/work/:subComponentId/:enrollmentId/photo` | `own` mode only: the photo's Remove chip | [StudentWorkScreen.js:193](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:193) -> [index.js:349](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:349) | [29-work](apis/29-work.md) |

In `edarete` mode the signed storage `PUT {uploadUrl}` ([client.js:284](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:284), called at [store/index.js:332](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:332)) is not a `PATHS` entry, and the photo is not linked to the work. The pick control is at [L424](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:424).

## StudentScreen

`/:tab/student/:regNo`, with `{title, enrolments}` in navigation state; without it the URL redirects to the tab. Renders `StatTable` (no API).

| API | When it fires | Call site | Doc |
|---|---|---|---|
| `GET /teaching/home` | On load (course names and colours) | [StudentScreen.js:60](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentScreen.js:60) -> [useCourses.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useCourses.js:64) | [02-home](apis/02-home.md) |
| `GET /teaching/report/student?course_id&enrollment_id` | On load and when another course is picked; pull to refresh | [StudentScreen.js:82](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentScreen.js:82) | [19-studentReport](apis/19-studentReport.md) |
| `GET /obe/course/clo/attainment?course_id` | Only if the report has a CLO without `met` (to read the KPI) | [StudentScreen.js:90](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentScreen.js:90) | [07-attainment](apis/07-attainment.md) |

## NewAssessmentScreen

Dialog at `/course/:courseId/new-assessment?componentId&editId`. Renders `NewAssessmentSteps` and `NewAssessmentQuestions` (neither calls an API).

| API | When it fires | Call site | Doc |
|---|---|---|---|
| `GET /teaching/home` | On open, all courses (course picker); retry | [NewAssessmentScreen.js:194](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:194) -> [useCourses.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useCourses.js:101) | [02-home](apis/02-home.md) |
| `GET /teaching/course/clos?course_id` | Once a course is chosen, and when it changes | [NewAssessmentScreen.js:195](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:195) | [06-clos](apis/06-clos.md) |
| `GET /teaching/suggest?course_id` | Once a course is chosen, and when it changes (Bloom verb hints) | [NewAssessmentScreen.js:199](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:199) | [25-suggest](apis/25-suggest.md) |
| `GET /SubcomponentBundleEdit?id` | On open when editing (`editId`) | [NewAssessmentScreen.js:202](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:202) | [18-bundle](apis/18-bundle.md) |
| `GET /SubcomponentBundleEdit?id` | "Copy an earlier one" sheet: tapping an assessment | [NewAssessmentScreen.js:557](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:557) | [18-bundle](apis/18-bundle.md) |
| `POST /AddSubcomponentBundle` | "Create assessment" | [NewAssessmentScreen.js:336](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:336) (request [NewAssessmentScreen.js:330](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:330)) | [17-addBundle](apis/17-addBundle.md) |
| `PUT /SubcomponentBundleEdit?id` | "Save changes" when editing | [NewAssessmentScreen.js:336](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:336) (request [NewAssessmentScreen.js:323](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:323)) | [18-bundle](apis/18-bundle.md) |

## ComponentFormScreen

Dialog at `/course/:courseId/component?componentId` (no id = add).

| API | When it fires | Call site | Doc |
|---|---|---|---|
| `GET /teaching/home` | On open, with `course_ids=:courseId`; retry | [ComponentFormScreen.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ComponentFormScreen.js:97) -> [useCourses.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useCourses.js:101) | [02-home](apis/02-home.md) |
| `GET /teaching/course/clos?course_id` | On open; retry | [ComponentFormScreen.js:98](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ComponentFormScreen.js:98) | [06-clos](apis/06-clos.md) |
| `POST /teaching/component` | "Add component" | [ComponentFormScreen.js:229](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ComponentFormScreen.js:229) -> [ComponentFormScreen.js:202](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ComponentFormScreen.js:202) | [09-component](apis/09-component.md) |
| `PUT /teaching/component/update` | "Save changes" | [ComponentFormScreen.js:227](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ComponentFormScreen.js:227) -> [ComponentFormScreen.js:202](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ComponentFormScreen.js:202) | [10-componentUpdate](apis/10-componentUpdate.md) |
| `DELETE /teaching/component/delete?component_id` | "Delete component" > "Delete" (only for a component with no items) | [ComponentFormScreen.js:239](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ComponentFormScreen.js:239) -> [ComponentFormScreen.js:202](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ComponentFormScreen.js:202) | [11-componentDelete](apis/11-componentDelete.md) |

## CourseStaffScreen

Dialog at `/course/:courseId/staff`

| API | When it fires | Call site | Doc |
|---|---|---|---|
| `GET /teaching/home` | On open, with `course_ids=:courseId` (course code) | [CourseStaffScreen.js:135](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseStaffScreen.js:135) -> [useCourses.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useCourses.js:101) | [02-home](apis/02-home.md) |
| `GET /course/staff?courseId` | On open; after an appoint or update | [CourseStaffScreen.js:136](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseStaffScreen.js:136); reload [CourseStaffScreen.js:306](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseStaffScreen.js:306) | [16-staff](apis/16-staff.md) |
| `PUT /course/staff?id` | Save button while editing someone's grants | [CourseStaffScreen.js:281](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseStaffScreen.js:281) | [16-staff](apis/16-staff.md) |
| `POST /course/staff` | Save button while appointing | [CourseStaffScreen.js:299](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseStaffScreen.js:299) | [16-staff](apis/16-staff.md) |

## Files in `screens/` that are only sub-components

| File | Rendered by | Calls |
|---|---|---|
| `CourseTabs.js` | CourseScreen | none |
| `CourseResults.js` | CourseScreen | none itself (shows CourseScreen's class report; renders `CourseGrades`) |
| `CourseGrades.js` | CourseResults | grading preview, publish, revert (listed under CourseScreen) |
| `CourseObe.js` | CourseScreen | attainment, outcomes (listed under CourseScreen) |
| `CourseActions.js` | CourseScreen | none |
| `Timetable.js` | HomeScreen | timetable, lectures (listed under HomeScreen) |
| `NewAssessmentSteps.js`, `NewAssessmentQuestions.js` | NewAssessmentScreen | none |
| `StatTable.js` | ItemScreen, StudentScreen, CourseObe | none |
| `Tappable.js` | several screens | none |

# API -> screens

| # | API | Screens | Doc |
|---|---|---|---|
| 01 | `POST /login` | LoginScreen | [01-login](apis/01-login.md) |
| 02 | `GET /teaching/home` | HomeScreen, CoursesScreen, MarkTabScreen, StudentsScreen, CourseScreen, ItemScreen, StudentScreen, NewAssessmentScreen, ComponentFormScreen, CourseStaffScreen | [02-home](apis/02-home.md) |
| 03 | `GET /teaching/item` | ItemScreen | [03-item](apis/03-item.md) |
| 04 | `GET /marking/subcomponent` | ItemScreen, MarksScreen, StudentWorkScreen | [04-marks](apis/04-marks.md) |
| 05 | `POST /marking/savemarks` | MarksScreen, StudentWorkScreen | [05-saveMarks](apis/05-saveMarks.md) |
| 06 | `GET /teaching/course/clos` | ItemScreen, StudentWorkScreen, NewAssessmentScreen, ComponentFormScreen | [06-clos](apis/06-clos.md) |
| 07 | `GET /obe/course/clo/attainment` | CourseScreen, StudentScreen | [07-attainment](apis/07-attainment.md) |
| 08 | `GET /teaching/report/class` | StudentsScreen, CourseScreen | [08-classReport](apis/08-classReport.md) |
| 09 | `POST /teaching/component` | ComponentFormScreen | [09-component](apis/09-component.md) |
| 10 | `PUT /teaching/component/update` | ComponentFormScreen | [10-componentUpdate](apis/10-componentUpdate.md) |
| 11 | `DELETE /teaching/component/delete` | ComponentFormScreen | [11-componentDelete](apis/11-componentDelete.md) |
| 12 | `GET /teaching/timetable` | HomeScreen | [12-timetable](apis/12-timetable.md) |
| 13 | `POST /teaching/lectures` | HomeScreen | [13-lectures](apis/13-lectures.md) |
| 14 | `GET /obe/course/outcomes` | CourseScreen | [14-outcomes](apis/14-outcomes.md) |
| 15 | `GET /course/outline` | CourseScreen | [15-outline](apis/15-outline.md) |
| 16 | `GET /course/staff` | CourseStaffScreen | [16-staff](apis/16-staff.md) |
| 16 | `POST /course/staff` | CourseStaffScreen | [16-staff](apis/16-staff.md) |
| 16 | `PUT /course/staff` | CourseStaffScreen | [16-staff](apis/16-staff.md) |
| 17 | `POST /AddSubcomponentBundle` | NewAssessmentScreen | [17-addBundle](apis/17-addBundle.md) |
| 18 | `GET /SubcomponentBundleEdit` | ItemScreen, StudentWorkScreen, NewAssessmentScreen | [18-bundle](apis/18-bundle.md) |
| 18 | `PUT /SubcomponentBundleEdit` | NewAssessmentScreen | [18-bundle](apis/18-bundle.md) |
| 19 | `GET /teaching/report/student` | StudentScreen | [19-studentReport](apis/19-studentReport.md) |
| 20 | `POST /obe/activity/clos` | ItemScreen | [20-activityClos](apis/20-activityClos.md) |
| 21 | `POST /course/grading/preview` | CourseScreen | [21-gradingPreview](apis/21-gradingPreview.md) |
| 22 | `POST /obe/course/grading/publish` | CourseScreen | [22-gradingPublish](apis/22-gradingPublish.md) |
| 23 | `POST /obe/course/grading/revert` | CourseScreen | [23-gradingRevert](apis/23-gradingRevert.md) |
| 24 | `DELETE /crud/subcomponents` | ItemScreen | [24-itemDelete](apis/24-itemDelete.md) |
| 25 | `GET /teaching/suggest` | NewAssessmentScreen | [25-suggest](apis/25-suggest.md) |
| 26 | `POST /uploads` | StudentWorkScreen | [26-upload](apis/26-upload.md) |
| 27 | `POST /uploads/start` | StudentWorkScreen | [27-uploadStart](apis/27-uploadStart.md) |
| 28 | `POST /uploads/complete` | StudentWorkScreen | [28-uploadComplete](apis/28-uploadComplete.md) |
| 29 | `DELETE /marking/work/:subComponentId/:enrollmentId/photo` | StudentWorkScreen | [29-work](apis/29-work.md) |
| 29 | `PUT /marking/work/:subComponentId/:enrollmentId` | StudentWorkScreen | [29-work](apis/29-work.md) |

## APIs no screen calls

None: all 29 `PATHS` entries have at least one caller. Some calls depend on the mode: `upload` and the photo `DELETE` happen only in `own` mode, `uploadStart` and `uploadComplete` only in `edarete` mode.

`01-endpoints.md` also describes `POST`, `PUT` and `DELETE /teaching/course/clos`. The web app only sends the `GET`.

## Screens that call no API

`RolePickerScreen` and `ProfileScreen`. Among sub-components: `CourseTabs`, `CourseResults`, `CourseActions`, `NewAssessmentSteps`, `NewAssessmentQuestions`, `StatTable`, `Tappable`.

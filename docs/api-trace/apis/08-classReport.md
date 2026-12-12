# `GET /api/teaching/report/class`

The class report: every student's overall percent, rank, attendance and hand-ins, the distribution, per-item spread, attendance by day and the course CLO block. Called by the course Results tab and the cross-course Students screen.

All backend references are `Edarete_Node` `b8306b5e`; web references are the working tree. Static reading only: nothing was run. Sealed (`VITE_BACKEND=edarete`) mode is assumed. The 19 shared middleware stages are in [00-request-lifecycle.md](../00-request-lifecycle.md) and are not repeated here.

## Web side

| Screen | Call | Fields read |
|---|---|---|
| Course, Results segment | [CourseScreen.js:123](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseScreen.js:123) `useApi(PATHS.classReport, {course_id})`, only while `tab=results`; rendered by [CourseResults.js:76](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseResults.js:76) `ResultsTab` / [CourseResults.js:141](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseResults.js:141) `ByAssessment` | `overall[].percent` (and its length); `assessments[]`: `marked, componentName, componentId, subComponentId, name, min, q1, median, q3, max, avg` |
| Students | [StudentsScreen.js:27](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentsScreen.js:27) `loadClassReports`: one request per course, a failure adds nobody | `overall[].enrollmentId, name, regNo` (`peopleOf`, [people.js:15](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/course/people.js:15)) |

Chain: screen -> [index.js:235](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:235) `callApi` (adds token and URDD, retries a GET once if the server was never reached, signs out on 401) -> [client.js:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:144) `send` (adds `actionPerformerURDD`, seals, `version=1.0`; throws `ApiError` on non-2xx or on `return.error`). Sent: `GET ?version=1.0&course_id=N`.

## API object

`global.TeachingReportClass_object`, [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportClass.js:49-79](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportClass.js:49).
- `parameters: true`, `pagination: false`; encryption and access token on; no OTP; `queryPayload: ""`.
- `requestMethod: "GET"`, `permission: null` (so no actor guard and no course scope step).
- Params: `course_id` number, query, `required: false` (checked by the handler).
- `preProcessFunction: [staffCoursesContextStep, superAdminContextStep]`, `postProcessFunction: teachingReportClass`.

The object is not used as written. At boot the framework adapter rewrites it ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:312-417](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:312)): the singular `preProcessFunction` is copied to `preProcessFunctions` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:325-328](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:325)), `database: "mainDb"` is removed ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:336-338](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:336)), the post-process is wrapped ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:344-368](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:344)) and, when a `permission` is declared, two guard steps are put first ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371-377](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371)). With `permission: null` no guard steps are added.

## Execution order

1. **Declared reads** (`contextRead`): `staffCoursesContextStep.contextRead` [Src/HelperFunctions/Authz/staffCourses.js:112-119](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:112) and `superAdminContextStep.contextRead` [Src/HelperFunctions/Authz/superAdmin.js:53-61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:53) return their SQL and a key; the shared caller statement runs them ([Services/SysFunctions/callerContext.project.js:208](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/callerContext.project.js:208)).
2. **Pre-process** `staffCoursesContext` ([Src/HelperFunctions/Authz/staffCourses.js:112](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:112)) and `superAdminContext` ([Src/HelperFunctions/Authz/superAdmin.js:53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:53)): both wrapped by `withSscStatus` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:69-84](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:69); they return undefined.
3. **Query step.** `queryPayload` is `""`: the framework resolver runs no endpoint SQL (the adapter wraps the empty value, still empty).
4. **Post-process wrapper** (adapter) [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349-366](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349): `restoreEscapedValues(dp)` [Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61), clears the (empty) query output, calls the handler, then `installEnvelope` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124-156](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124), which re-shapes the outgoing body so the handler's `return` / `total_count` / `message` sit at payload level and runs `stripSecrets` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111-122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111) (drops `*password` keys). A handler throw carrying `SSC: Exx` is turned into its status by `answerSscError` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56-66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56).
5. **`teachingReportClass`** [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportClass.js:31-47](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportClass.js:31). Messages [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportClass.js:23-29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportClass.js:23).
   1. `claimedUrdd(req, dp)` [Src/HelperFunctions/TeachingHome/teachingAccess.js:26-29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:26): body then query `actionPerformerURDD`, or null. `tokenUserId(dp)` [Src/HelperFunctions/TeachingHome/teachingAccess.js:20-23](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:20): `decodedToken.userId ?? id ?? dp.userId`. `coerceCourseId(value)` [Src/HelperFunctions/Authz/courseReadAccess.js:50-57](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseReadAccess.js:50): digits-only positive safe integer, else null (used for every id here). Refusals "No caller identity", "course_id is required".
   2. `callerOwnsUrdd(urdd, userId, dp)` [Src/HelperFunctions/Authz/urddOwnership.js:147-150](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147) -> `ownershipVerified` [Src/HelperFunctions/Authz/urddOwnership.js:133-139](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133) else `urddBelongsToUser` [Src/HelperFunctions/Authz/urddOwnership.js:58-79](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58) -> `lookupUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:38-53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38). Not owned (or no user id) -> "That role does not belong to you."
   3. `runsCourse({urdd, userId, courseId, req})` [Src/HelperFunctions/TeachingHome/teachingAccess.js:32-36](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:32): true for course staff or a super admin.
   - `courseIdsForUrdd(urdd, conn, req)` [Src/HelperFunctions/Authz/staffCourses.js:153-155](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:153) -> `staffSourceRows` [Src/HelperFunctions/Authz/staffCourses.js:95-101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:95) (takes the rows the pre-process declared, via `contextRowsFor` [Services/SysFunctions/callerContext.project.js:359](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/callerContext.project.js:359), else reads) -> `courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147-150](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147) -> `scopedFrom` / `assignedFrom` [Src/HelperFunctions/Authz/staffCourses.js:121-122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:121) -> `scopeCourseIds` [Src/HelperFunctions/Authz/staffCourses.js:58-63](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:58) -> `parseScope` ([Src/HelperFunctions/CourseStaff/courseStaff.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:130), tolerant parser of `included_id`).
   - Not staff: `isSuperAdmin({userId, urdd, req})` [Src/HelperFunctions/Authz/superAdmin.js:64-75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:64) (SQL: super admin); any query error answers false. False -> "You do not teach that course."
   4. `R.buildClassReport(courseId)`; null -> "That course does not exist."; any throw -> "Could not load the class report." `fail` [Src/HelperFunctions/TeachingHome/teachingAccess.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:73).

### 6. `buildClassReport(courseId)` [Src/HelperFunctions/TeachingHome/teachingReports.js:251-285](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:251)
a. `read = early(readCourse(courseId, {trend: true}))`. `early` [Src/HelperFunctions/Obe/load/parallel.js:28-32](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/parallel.js:28). `readCourse` [Src/HelperFunctions/TeachingHome/teachingReports.js:117-129](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:117) builds nine arms and sends one statement with `unionRead` [Src/HelperFunctions/Schema/unionRead.js:126-130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/unionRead.js:126) -> `unionQuery` [Src/HelperFunctions/Schema/unionRead.js:84-118](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/unionRead.js:84) -> `check` [Src/HelperFunctions/Schema/unionRead.js:51-59](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/unionRead.js:51), `unionSql` [Src/HelperFunctions/Schema/unionRead.js:65-76](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/unionRead.js:65), then splits rows per arm. Arms: `courseHeadArm` [Src/HelperFunctions/TeachingHome/courseMarks.js:48-55](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:48), `itemsArm` [Src/HelperFunctions/TeachingHome/courseMarks.js:75-91](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:75), `componentsArm` [Src/HelperFunctions/TeachingHome/courseMarks.js:100-109](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:100), `courseCloIdsArm` [Src/HelperFunctions/TeachingHome/teachingClo.js:322-332](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:322), `attendanceByStudentArm` [Src/HelperFunctions/TeachingHome/courseMarks.js:301-309](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:301), `attendanceTrendArm` [Src/HelperFunctions/TeachingHome/courseMarks.js:316-325](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:316), `submissionsArm` [Src/HelperFunctions/TeachingHome/courseMarks.js:261-274](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:261), `rosterArm({obe:true})` [Src/HelperFunctions/TeachingHome/courseMarks.js:148-158](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:148), `courseMarksArm` [Src/HelperFunctions/TeachingHome/courseMarks.js:216-229](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:216). SQL builders: `studentOfCourseSql` [Src/HelperFunctions/Student/courseStudents.js:48-58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/courseStudents.js:48), `lectureSql` [Src/HelperFunctions/Attendance/lectureRoster.js:38-41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Attendance/lectureRoster.js:38).

b. `startClo(courseId, read)` [Src/HelperFunctions/TeachingHome/teachingReports.js:149-154](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:149): CLO figures from the same rows (step d).

c. `classModel(courseId, read)` [Src/HelperFunctions/TeachingHome/teachingReports.js:160-225](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:160):
   - `headFrom` = `courseHeadFrom` [Src/HelperFunctions/TeachingHome/courseMarks.js:57-60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:57); not active -> null.
   - `itemsFrom` [Src/HelperFunctions/TeachingHome/courseMarks.js:93](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:93), `componentsFrom` [Src/HelperFunctions/TeachingHome/courseMarks.js:110](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:110) (`kindOf` [Src/HelperFunctions/Student/assessmentAnalytics.js:42-48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:42)), `rosterFrom` [Src/HelperFunctions/TeachingHome/courseMarks.js:161-164](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:161).
   - `latestMarksFrom` [Src/HelperFunctions/TeachingHome/courseMarks.js:242-259](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:242) -> `latestMarkRows` [Src/HelperFunctions/Marks/latestMark.js:56-69](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marks/latestMark.js:56), `hasRubric` [Src/HelperFunctions/TeachingHome/courseMarks.js:38-42](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:38).
   - Per graded item per student: `releasedPercent` [Src/HelperFunctions/TeachingHome/teachingReports.js:134-143](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:134) -> `markRowFor` [Src/HelperFunctions/TeachingHome/courseMarks.js:358-362](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:358), `isReleased` [Src/HelperFunctions/Student/assessmentAnalytics.js:67-73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:67) -> `hasGradingResult` [Src/HelperFunctions/Marking/sheetStore.js:189-202](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetStore.js:189), `num` [Src/HelperFunctions/Student/assessmentAnalytics.js:21-25](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:21); `isHandedIn` [Src/HelperFunctions/Submission/handedIn.js:21-24](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Submission/handedIn.js:21); `key` [Src/HelperFunctions/TeachingHome/teachingReports.js:131](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:131).
   - Per student: `buildAssessment` [Src/HelperFunctions/Student/assessmentAnalytics.js:121-205](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:121) -> `parseLateConfig` [Src/HelperFunctions/Github/lateSubmission.js:95-102](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/lateSubmission.js:95), `parseRubricResult` [Src/HelperFunctions/Student/assessmentAnalytics.js:76-101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:76), `parseBestPolicy` [Src/HelperFunctions/ComponentTypes/bestPolicy.js:24-31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/ComponentTypes/bestPolicy.js:24), `weightageOut` [Src/HelperFunctions/Weightage/itemWeightage.js:183-185](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Weightage/itemWeightage.js:183), `rankAmong` [Src/HelperFunctions/Student/assessmentAnalytics.js:104-111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:104).
   - `summarizeCourse(assessments, now)` [Src/HelperFunctions/Student/assessmentAnalytics.js:261-292](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:261) -> `componentSums` [Src/HelperFunctions/Student/assessmentAnalytics.js:229-259](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:229) -> `courseItemWeightages` [Src/HelperFunctions/Weightage/itemWeightage.js:103-119](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Weightage/itemWeightage.js:103), `keptCount` [Src/HelperFunctions/ComponentTypes/bestPolicy.js:46-50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/ComponentTypes/bestPolicy.js:46), `weightedFraction` [Src/HelperFunctions/Weightage/itemWeightage.js:130-142](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Weightage/itemWeightage.js:130); `statusOf` [Src/HelperFunctions/Student/assessmentAnalytics.js:298-311](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:298).
   - `denseRanks` [Src/HelperFunctions/TeachingHome/teachingReports.js:75-88](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:75); `pct2` [Src/HelperFunctions/TeachingHome/teachingReports.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:50) -> `roundHalfUp` [Src/HelperFunctions/Obe/calc/numbers.js:60-66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/numbers.js:60).

d. `courseCloData(courseId, {head, marksRows})` [Src/HelperFunctions/TeachingHome/teachingClo.js:462-509](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:462) (runs beside c):
   - `courseInfo` [Src/HelperFunctions/Obe/load/course.js:75-82](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:75) (`hasPolicyTable` [Src/HelperFunctions/Obe/load/policyStore.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:31) -> `hasColumn` [Src/HelperFunctions/Schema/hasColumn.js:29-38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:29) -> `probeColumn` [Src/HelperFunctions/Schema/hasColumn.js:40-61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:40); `shapeInfo` [Src/HelperFunctions/Obe/load/course.js:106-130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:106), `streamOf` [Src/HelperFunctions/Obe/calc/courseStream.js:35](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/courseStream.js:35), `parseCreditHours` [Src/HelperFunctions/Obe/calc/gpa.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/gpa.js:31)).
   - `gradedFor([courseId], {withQuestions: true})` [Src/HelperFunctions/Obe/load/marks.js:77-119](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:77).
   - `loadEvidence` [Src/HelperFunctions/TeachingHome/teachingClo.js:259-266](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:259) -> `courseEvidence` [Src/HelperFunctions/TeachingHome/teachingClo.js:144-205](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:144): `obeRosterFrom` [Src/HelperFunctions/TeachingHome/courseMarks.js:167-170](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:167) -> `mapStudent` [Src/HelperFunctions/Obe/load/course.js:183-206](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:183); `storedOptionsForCourse(course,"CLO")` [Src/HelperFunctions/Obe/load/policyStore.js:134-137](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:134) (`byType`, `storedFromRows`, `rowToOptions` [Src/HelperFunctions/Obe/load/policyStore.js:93-127](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:93)); `courseClos` [Src/HelperFunctions/Obe/load/outcomes.js:69-73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:69) -> `closFromRows` [Src/HelperFunctions/Obe/load/outcomes.js:51-62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:51); `evidenceStructure` [Src/HelperFunctions/Obe/load/evidence.js:33-35](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:33) -> `evidenceStructures` [Src/HelperFunctions/Obe/load/evidence.js:49-61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:49) -> `cloMapFrom` [Src/HelperFunctions/Obe/load/outcomes.js:136-152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:136), `closById` [Src/HelperFunctions/Obe/load/outcomes.js:104-113](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:104) (foreign tags), `buildStructure` [Src/HelperFunctions/Obe/load/evidence.js:64-174](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:64); question marks via `marksFor([], qIds)` [Src/HelperFunctions/Obe/load/marks.js:152-183](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:152); `evidenceScores` [Src/HelperFunctions/Obe/load/evidence.js:244-246](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:244) -> `scoreItems` [Src/HelperFunctions/Obe/load/evidence.js:259-313](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:259) (`toMark` [Src/HelperFunctions/Obe/calc/numbers.js:33-55](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/numbers.js:33), `visible`, `activityScore` [Src/HelperFunctions/Obe/load/marks.js:235-247](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:235)); `inOrder` [Src/HelperFunctions/Obe/load/parallel.js:15-20](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/parallel.js:15). Then `evidenceRows` [Src/HelperFunctions/TeachingHome/teachingClo.js:218-251](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:218) -> `itemWeight` [Src/HelperFunctions/Obe/calc/cloAttainment.js:50-60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/cloAttainment.js:50).
   - `cloHeadFrom` [Src/HelperFunctions/TeachingHome/teachingClo.js:341-350](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:341); students not in OBE are left out of `sums`.
   - `cloMetaFor` [Src/HelperFunctions/TeachingHome/teachingClo.js:283-300](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:283) -> `loadCloMeta` [Src/HelperFunctions/TeachingHome/teachingClo.js:303-311](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:303) only for ids not already carried.
   - `cloRows` [Src/HelperFunctions/TeachingHome/teachingClo.js:379-426](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:379) (`cloCode` [Src/HelperFunctions/Obe/load/shape.js:249-254](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:249), `meets` [Src/HelperFunctions/Obe/calc/numbers.js:108-112](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/numbers.js:108), `ratioPercent` [Src/HelperFunctions/TeachingHome/teachingClo.js:68-73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:68), `cloOrder` [Src/HelperFunctions/TeachingHome/teachingClo.js:76-79](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:76)) for the course, each component and each item; `summarise` [Src/HelperFunctions/TeachingHome/teachingClo.js:429-437](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:429).

e. `inOrder([read, cloP])`; builds `overall`, `distribution` (`bucketCounts` [Src/HelperFunctions/TeachingHome/teachingReports.js:59-63](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:59), `bandOf` [Src/HelperFunctions/TeachingHome/teachingReports.js:55-57](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:55), `BANDS` [Src/HelperFunctions/TeachingHome/teachingReports.js:52](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:52)), `assessments` via `assessmentStats` [Src/HelperFunctions/TeachingHome/teachingReports.js:227-248](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:227) (`mean`, `median` [Src/HelperFunctions/TeachingHome/teachingReports.js:65-72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:65), `spread` [Src/HelperFunctions/Obe/calc/spread.js:25-36](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/spread.js:25)), `attendanceTrend`, `clo`.

## SQL

[Src/HelperFunctions/Authz/urddOwnership.js:39-49](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:39), run by `lookupUrdd`, only when the pipeline did not already prove ownership. Bound: `urdd`.

```sql
SELECT urdd.user_id AS userId,
            r.role_name  AS role
       FROM user_roles_designations_department urdd
       JOIN roles_designations_department rdd
         ON rdd.role_designation_department_id = urdd.role_designation_department_id
       JOIN roles r
         ON r.role_id = rdd.role_id
      WHERE urdd.user_role_designation_department_id = ?
        AND urdd.status != 'inactive'
      LIMIT 1
```
### Staff and super admin (declared reads; same SQL if read directly)
[Src/HelperFunctions/Authz/staffCourses.js:66-70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:66), run by `staffCoursesContext / staffSourceRows`, arm 1, `UNION ALL` with the next. Bound: `urdd`.

```sql
SELECT 'scope' AS kind, included_id, NULL AS course_id
       FROM user_role_designation_permissions
      WHERE user_role_designation_department_id = ?
        AND status != 'inactive'
        AND included_id IS NOT NULL
```
[Src/HelperFunctions/Authz/staffCourses.js:73-79](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:73), run by `staffCoursesContext / staffSourceRows`, arm 2. Bound: `urdd`.

```sql
SELECT 'assigned' AS kind, NULL AS included_id, ra.scope_id AS course_id
       FROM role_assignments ra
       JOIN courses c ON c.course_id = ra.scope_id
      WHERE ra.urdd_id = ?
        AND ra.scope_type = 'course'
        AND ra.status != 'inactive'
        AND c.status = 'active'
```
[Src/HelperFunctions/Authz/superAdmin.js:31-43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:31), run by `superAdminContext / isSuperAdmin`, declared on every request (wrapped as `SELECT 1 AS is_super FROM (...) s`, [Src/HelperFunctions/Authz/superAdmin.js:59](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:59)); read directly only if not carried. Bound: `"super_admin_access"`, `urdd`, `userId`.

```sql
SELECT 1
         FROM user_role_designation_permissions x
         JOIN permissions p
           ON p.permission_id = x.permission_id
          AND p.permission_name = ?
          AND p.status != 'inactive'
         JOIN user_roles_designations_department urdd
           ON urdd.user_role_designation_department_id = x.user_role_designation_department_id
          AND urdd.status != 'inactive'
        WHERE x.user_role_designation_department_id = ?
          AND urdd.user_id = ?
          AND x.status != 'inactive'
        LIMIT 1
```
### `readCourse`: one `UNION ALL`
Each arm is `{columns, from, values, orderSql}`; `unionSql` renders the statement below. An arm with `orderSql` also selects `ROW_NUMBER() OVER (ORDER BY ...)`.

[Src/HelperFunctions/Schema/unionRead.js:67-76](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/unionRead.js:67), run by `unionSql`, template. Bound: arm values concatenated.

```sql
  const parts = arms.map((a, i) => {
    const cols = [`${i} AS u_arm`, a.orderSql ? `ROW_NUMBER() OVER (ORDER BY ${a.orderSql}) AS u_ord` : "NULL AS u_ord"];
    arms.forEach((b, j) => b.columns.forEach(([expr], k) => cols.push(i === j ? `${expr} AS ${slots[j][k][0]}` : `NULL AS ${slots[j][k][0]}`)));
    return `SELECT ${cols.join(", ")}
       ${a.from}`;
  });
  return { sql: parts.join(`
       UNION ALL
       `), values: arms.flatMap((a) => a.values || []), slots };
}
```
[Src/HelperFunctions/TeachingHome/courseMarks.js:51-53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:51), run by `courseHeadArm`, always. Bound: `courseId`.

```sql
    columns: [["NOW()", "now"], ["EXISTS (SELECT 1 FROM courses WHERE course_id = ? AND status = 'active')", "active"]],
    from: "FROM DUAL",
    values: [courseId],
```
[Src/HelperFunctions/TeachingHome/courseMarks.js:78-89](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:78), run by `itemsArm`, always. Bound: `courseId`.

```sql
    columns: [
      ["sc.sub_component_id", "sub_component_id"], ["sc.sub_component_num", "sub_component_num"], ["sc.total_marks", "total_marks"],
      ["sc.start_time", "start_time"], ["sc.end_time", "end_time"], ["sc.config", "config"],
      ["sc.github_template_repo_url", "github_template_repo_url"], ["sc.weightage", "item_weightage"],
      ["cc.component_id", "component_id"], ["cc.component_name", "component_name"], ["cc.component_type", "component_type"],
      ["cc.weightage", "weightage"], ["cc.component_policy", "component_policy"], ["cc.course_id", "course_id"],
    ],
    from: `FROM subcomponents sc
         JOIN classcomponent cc ON cc.component_id = sc.component_id AND cc.status = 'active'
        WHERE cc.course_id = ? AND sc.status = 'active'`,
    values: [courseId],
    orderSql: "sc.end_time IS NULL, sc.end_time ASC, sc.sub_component_id ASC",
```
[Src/HelperFunctions/TeachingHome/courseMarks.js:103-107](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:103), run by `componentsArm`, always. Bound: `courseId`.

```sql
    columns: [["component_id", "component_id"], ["component_name", "component_name"], ["component_type", "component_type"], ["weightage", "weightage"]],
    from: `FROM classcomponent
        WHERE course_id = ? AND status = 'active'`,
    values: [courseId],
    orderSql: "component_id",
```
[Src/HelperFunctions/TeachingHome/teachingClo.js:324-331](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:324), run by `courseCloIdsArm`, always. Bound: `courseId`.

```sql
    kind: "courseCloIds",
    columns: [["k.cloid", "cloid"]],
    from: `FROM (SELECT DISTINCT cc.cloid
                 FROM course_clos cc
                 JOIN clo ON clo.cloid = cc.cloid AND clo.status = 'active'
                WHERE cc.course_id = ? AND cc.status = 'active') k`,
    values: [courseId],
  };
```
[Src/HelperFunctions/TeachingHome/courseMarks.js:290-298](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:290), run by `ATTENDANCE_FROM / PRESENT_SQL`, shared by the two attendance arms. Bound: none.

```sql
const ATTENDANCE_FROM = `
         FROM lecturesattendance la
         JOIN subcomponents sc ON sc.sub_component_id = la.sub_component_id AND sc.status = 'active'
         JOIN classcomponent cc ON cc.component_id = sc.component_id AND cc.status = 'active'
         JOIN enrollements e ON e.enrollement_id = la.enrollement_id
                            AND e.course_id = cc.course_id AND ${studentOfCourseSql("e")}
        WHERE cc.course_id = ? AND la.status = 'active' AND la.is_present IS NOT NULL AND ${lectureSql("cc")}`;

const PRESENT_SQL = "SUM(CASE WHEN la.is_present = 1 THEN 1 ELSE 0 END)";
```
[Src/HelperFunctions/TeachingHome/courseMarks.js:304-307](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:304), run by `attendanceByStudentArm`, always. Bound: `courseId`.

```sql
    columns: [["la.enrollement_id", "enrollement_id"], ["COUNT(*)", "marked"], [PRESENT_SQL, "present"]],
    from: `${ATTENDANCE_FROM.trim()}
        GROUP BY la.enrollement_id`,
    values: [courseId],
```
[Src/HelperFunctions/TeachingHome/courseMarks.js:319-323](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:319), run by `attendanceTrendArm`, class report (`trend: true`). Bound: `courseId`.

```sql
    columns: [["DATE_FORMAT(la.date, '%Y-%m-%d')", "day"], ["COUNT(*)", "marked"], [PRESENT_SQL, "present"]],
    from: `${ATTENDANCE_FROM.trim()} AND la.date IS NOT NULL
        GROUP BY DATE_FORMAT(la.date, '%Y-%m-%d')`,
    values: [courseId],
    orderSql: "DATE_FORMAT(la.date, '%Y-%m-%d')",
```
[Src/HelperFunctions/TeachingHome/courseMarks.js:267-272](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:267), run by `submissionsArm`, always, with `subIds = null` and no enrolment: `items` and the trailing filter are empty. Bound: `courseId`.

```sql
    columns: [["sub.enrollment_id", "enrollment_id"], ["sub.sub_component_id", "sub_component_id"], ["sub.submission_state", "submission_state"],
      ["sub.github_submitted_at", "github_submitted_at"], ["sub.github_repo_url", "github_repo_url"]],
    from: `FROM studentsubmissions sub
         JOIN enrollements e ON e.enrollement_id = sub.enrollment_id AND e.course_id = ? AND ${studentOfCourseSql("e")}
        WHERE ${items}sub.status <> 'inactive'${oneStudent ? " AND sub.enrollment_id = ?" : ""}`,
    values: [courseId, ...(everyItem ? [] : [subIds]), ...(oneStudent ? [enrollmentId] : [])],
```
[Src/HelperFunctions/TeachingHome/courseMarks.js:130-146](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:130), run by `ROSTER_JOINS / ROSTER_ORDER_SQL / OBE_ROSTER_COLUMNS`, used by rosterArm. Bound: none.

```sql
const ROSTER_JOINS = `FROM enrollements e
         LEFT JOIN studentsemesters ss ON ss.student_semester_id = e.student_semester_id AND ss.status <> 'inactive'
         LEFT JOIN students s ON s.student_user_id = ss.student_user_id
         LEFT JOIN user_roles_designations_department urdd
                ON urdd.user_role_designation_department_id = s.urdd_id AND urdd.status <> 'inactive'
         LEFT JOIN users u ON u.user_id = urdd.user_id AND u.status <> 'inactive'`;
/** The marks sheet roster's order: by reg no (none last), then enrolment. */
const ROSTER_ORDER_SQL = "s.reg_num IS NULL, s.reg_num, e.enrollement_id";
/** What obeRosterFrom reads, over ROSTER_JOINS (see rosterArm). */
const OBE_ROSTER_COLUMNS = [
  ["e.course_id", "course_id"], ["e.status", "enrolment_status"], ["e.group_name", "group_name"], ["e.grade", "grade"],
  ["e.enrolled_date", "enrolled_date"], ["e.use_in_obe", "use_in_obe"], ["s.student_user_id", "student_user_id"], ["s.urdd_id", "urdd_id"],
  ["s.batch", "batch"], ["s.program_id", "program_id"], ["NULLIF(TRIM(CONCAT_WS(' ', u.first_name, u.last_name)), '')", "name"],
  [`CASE WHEN ss.student_semester_id IS NOT NULL AND s.student_user_id IS NOT NULL AND s.status != 'inactive'
                  AND urdd.user_role_designation_department_id IS NOT NULL AND u.user_id IS NOT NULL THEN 1 ELSE 0 END`, "in_obe_roster"],
  ["ROW_NUMBER() OVER (ORDER BY s.reg_num, e.enrollement_id)", "obe_o"],
];
```
[Src/HelperFunctions/TeachingHome/courseMarks.js:151-156](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:151), run by `rosterArm`, always, `obe: true`. Bound: `courseId`.

```sql
    columns: [["e.enrollement_id", "enrollement_id"], ["s.reg_num", "reg_num"], ["u.first_name", "first_name"], ["u.last_name", "last_name"],
      ...(obe ? OBE_ROSTER_COLUMNS : [])],
    from: `${ROSTER_JOINS}
        WHERE e.course_id = ? AND ${studentOfCourseSql("e")}`,
    values: [courseId],
    orderSql: ROSTER_ORDER_SQL,
```
[Src/HelperFunctions/TeachingHome/courseMarks.js:219-227](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:219), run by `courseMarksArm`, always. Bound: `courseId`.

```sql
    columns: [["m.sub_component_mark_id", "sub_component_mark_id"], ["m.sub_component_id", "sub_component_id"], ["m.enrollment_id", "enrollment_id"],
      ["m.obtained_marks", "obtained_marks"], ["m.out_of_marks", "out_of_marks"], ["m.rubric_result", "rubric_result"], ["m.excluded", "excluded"],
      ["m.absent", "absent"], ["m.updated_at", "updated_at"]],
    from: `FROM subcomponentmarks m
        WHERE m.status = 'active'
          AND m.sub_component_id IN (SELECT sc.sub_component_id FROM subcomponents sc
                                       JOIN classcomponent cc ON cc.component_id = sc.component_id
                                      WHERE cc.course_id = ?)`,
    values: [courseId],
```
[Src/HelperFunctions/Student/courseStudents.js:50-57](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/courseStudents.js:50), run by `studentOfCourseSql`, embedded in submissions, roster and attendance arms. Bound: none.

```sql
  return `${e}.status = 'active'
          AND NOT EXISTS (
                SELECT 1
                  FROM studentsemesters sofc_ss
                  JOIN students sofc_s ON sofc_s.student_user_id = sofc_ss.student_user_id
                 WHERE sofc_ss.student_semester_id = ${e}.student_semester_id
                   AND sofc_ss.status <> 'inactive'
                   AND sofc_s.status = 'inactive')`;
```
[Src/HelperFunctions/Attendance/lectureRoster.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Attendance/lectureRoster.js:40), run by `lectureSql`, embedded in the attendance arms. Bound: none.

```sql
  return `LOWER(${cc}.component_name) LIKE '%lecture%'`;
```
### CLO reads
[Src/HelperFunctions/Schema/hasColumn.js:48-51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:48), run by `probeColumn`, cold cache, `obe_policies.obe_policy_id`. Bound: `table`, `column`.

```sql
SELECT 1 AS present
         FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?
        LIMIT 1
```
[Src/HelperFunctions/Obe/load/course.js:41-42](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:41), run by `courseInfo`, fragment `CLO_JSON`. Bound: none.

```sql
const CLO_JSON = (alias, linkId) => `JSON_OBJECT('o', ${linkId}, 'cloid', ${alias}.cloid, 'clonum', cl.clonum, 'clodomain_name', cl.clodomain_name,
                 'description', cl.description, 'clo_status', cl.status)`;
```
[Src/HelperFunctions/Obe/load/course.js:43-62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:43), run by `courseInfo`, always; `policy_json` only when `obe_policies` exists. Bound: see tail.

```sql
SELECT c.course_id, c.course_code, c.cloid, c.planned_course_id, c.status,
            pc.course_name, pc.semester_id, pc.type AS planned_type, pc.credit_hours,
            s.semester_name, s.start_date, s.end_date, s.program_id,
            lc.cloid AS legacy_found, lc.clonum AS legacy_clonum, lc.clodomain_name AS legacy_clodomain_name,
            lc.description AS legacy_description, lc.status AS legacy_clo_status,
            (SELECT JSON_ARRAYAGG(${CLO_JSON("cc", "cc.course_clo_id")})
               FROM course_clos cc LEFT JOIN clo cl ON cl.cloid = cc.cloid
              WHERE cc.course_id = c.course_id AND cc.status = 'active') AS course_clos_json,
            (SELECT JSON_ARRAYAGG(${CLO_JSON("pcc", "pcc.plannedcourse_clo_id")})
               FROM plannedcourse_clos pcc LEFT JOIN clo cl ON cl.cloid = pcc.cloid
              WHERE pcc.planned_course_id = c.planned_course_id AND pcc.status = 'active') AS planned_clos_json${withPolicy ? `,
            (SELECT JSON_ARRAYAGG(JSON_OBJECT('obe_policy_id', op.obe_policy_id, 'department_id', op.department_id, 'outcome_type', op.outcome_type,
                      'method', op.method, 'marks_kpi', op.marks_kpi, 'student_kpi', op.student_kpi, 'comparator', op.comparator, 'status', op.status,
                      'created_by', op.created_by, 'updated_by', op.updated_by, 'created_at', op.created_at, 'updated_at', op.updated_at))
               FROM programs pp JOIN obe_policies op ON op.department_id = pp.department_id AND op.status = 'active'
              WHERE pp.program_id = s.program_id) AS policy_json` : ""}
       FROM courses c
       LEFT JOIN plannedcourses pc ON pc.planned_course_id = c.planned_course_id
       LEFT JOIN semesters s ON s.semester_id = pc.semester_id
       LEFT JOIN clo lc ON lc.cloid = c.cloid
```
[Src/HelperFunctions/Obe/load/course.js:76-78](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:76), run by `courseInfo`, the select above plus this tail. Bound: `courseId`.

```sql
${COURSE_INFO_SELECT(await PS.hasPolicyTable())}
      WHERE c.course_id = ?
      LIMIT 1
```
[Src/HelperFunctions/Obe/load/marks.js:64-65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:64), run by `gradedFor`, fragment `CLO_TAGS_SQL("q")`. Bound: none.

```sql
const CLO_TAGS_SQL = (alias) => `(SELECT GROUP_CONCAT(qc.cloid ORDER BY qc.question_clo_id SEPARATOR ',')
            FROM question_clos qc WHERE qc.question_id = ${alias}.question_id AND qc.status = 'active')`;
```
[Src/HelperFunctions/Obe/load/marks.js:83-92](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:83), run by `gradedFor`, always; `withQuestions` branch taken. Bound: `[courseId]`.

```sql
SELECT cc.course_id, cc.component_id, cc.component_name, cc.component_type, cc.weightage, cc.component_policy,
            sc.sub_component_id, sc.sub_component_num, sc.total_marks, sc.weightage AS item_weightage, sc.date, sc.start_time, sc.end_time,
            sc.is_public, sc.config${withQuestions ? `,
            q.question_id, q.sub_component_id AS q_sub_component_id, q.question_num, q.question_marks, q.cloid AS q_cloid, q.config AS q_config,
            ${CLO_TAGS_SQL("q")} AS clo_tags` : ""}
       FROM classcomponent cc
       LEFT JOIN subcomponents sc ON sc.component_id = cc.component_id AND sc.status = 'active'${withQuestions ? `
       LEFT JOIN questions q ON q.sub_component_id = sc.sub_component_id AND q.status = 'active'` : ""}
      WHERE cc.course_id IN (?) AND cc.status != 'inactive' AND ${gradedComponentSql("cc")}
      ORDER BY cc.course_id, cc.component_id, COALESCE(sc.date, sc.start_time), sc.sub_component_id${withQuestions ? ", q.question_id" : ""}
```
[Src/HelperFunctions/ComponentTypes/componentTypes.js:145-148](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/ComponentTypes/componentTypes.js:145), run by `gradedComponentSql`, expands inside `gradedFor`. Bound: none.

```sql
function gradedComponentSql(alias = "classcomponent") {
  const values = [norm(GRADED), ...GRADED_KINDS].map((v) => `'${v}'`).join(", ");
  return `LOWER(TRIM(${alias}.component_type)) IN (${values})`;
}
```
[Src/HelperFunctions/Obe/load/outcomes.js:107-110](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:107), run by `closById`, only when a question tag names a CLO outside the course list. Bound: CLO ids.

```sql
SELECT cloid, clonum, clodomain_name, description, status AS clo_status FROM clo WHERE cloid IN (${ph(ids)})
```
[Src/HelperFunctions/Obe/load/marks.js:166-170](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:166), run by `marksFor`, question arm only, when any graded question exists (activity marks come from `courseMarksArm`). Bound: question ids.

```sql
SELECT 'q' AS kind, qe.question_evaluation_id AS row_id, NULL AS sub_component_id, qe.enrollement_id AS enrollment_id, qe.question_id, qe.obtained_marks, NULL AS out_of_marks,
            NULL AS rubric_result, NULL AS excluded, NULL AS absent, NULL AS updated_at
       FROM questionevaluations qe
      WHERE qe.status = 'active' AND qe.question_id IN (${ph(qIds)})
        AND ${latestEvaluationFilter("qe")}
```
[Src/HelperFunctions/Evaluations/questionEvaluationStore.js:224-232](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Evaluations/questionEvaluationStore.js:224), run by `latestEvaluationFilter`, spliced into the query above. Bound: none.

```sql
${alias}.question_evaluation_id = (
      SELECT MAX(latest_qe.question_evaluation_id)
        FROM questionevaluations latest_qe
       WHERE latest_qe.enrollement_id = ${alias}.enrollement_id
         AND latest_qe.question_id = ${alias}.question_id
         AND latest_qe.status = 'active'
    )
```
[Src/HelperFunctions/TeachingHome/teachingClo.js:307-308](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:307), run by `loadCloMeta`, only for CLO ids not found on `courseInfo` or the foreign rows. Bound: `[ids]`.

```sql
SELECT cloid, clonum, description, clodomain_name FROM clo WHERE cloid IN (?) AND status = 'active'
```
[Src/HelperFunctions/Obe/load/policyStore.js:60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:60), run by `departmentOfProgram`, only if `courseInfo` carried no `_policyRows`. Bound: `programId`.

```sql
SELECT department_id FROM programs WHERE program_id = ? LIMIT 1
```
[Src/HelperFunctions/Obe/load/policyStore.js:68](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:68), run by `departmentPolicyRows`, same fallback; `${COLUMNS}` at [Src/HelperFunctions/Obe/load/policyStore.js:54-55](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:54). Bound: `departmentId`.

```sql
SELECT ${COLUMNS} FROM obe_policies WHERE department_id = ? AND status = 'active'
```

No writes, emails, notifications, files or websocket events.

**Tables read:** `courses`, `subcomponents`, `classcomponent`, `course_clos`, `plannedcourse_clos`, `clo`, `lecturesattendance`, `enrollements`, `studentsubmissions`, `studentsemesters`, `students`, `users`, `user_roles_designations_department`, `roles_designations_department`, `roles`, `user_role_designation_permissions`, `permissions`, `role_assignments`, `subcomponentmarks`, `questions`, `question_clos`, `questionevaluations`, `plannedcourses`, `semesters`, `programs`, `obe_policies`, `information_schema.COLUMNS`.

## Response, refusals, mismatches

Success `return`: `{courseId, now, students, overall:[{enrollmentId, regNo, name, percent, rank, attendanceRate, submitted, missed, notGraded}], distribution:[{band, from, to, count}], assessments:[{subComponentId, componentId, componentName, kind, name, endTime, totalMarks, marked, submitted, avg, median, q1, q3, min, max, buckets}], attendanceTrend:[{date, present, marked, rate}], clo:{clos, scored, met}}`; `total_count` = number of students.

Refusals: 401 (session gate); everything else is HTTP 200 `return: {error, message}`. There is no 403.

Notes and mismatches:
- No contract break. The web does not read `distribution`, `attendanceTrend`, `clo`, `students`, `now` (it recomputes the bands from `overall`).
- The CLO block is computed on every call, including the Students screen's one call per course, which reads only names.
- A failure in the CLO computation fails the whole report with "Could not load the class report."; the cause is not logged here ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportClass.js:44-46](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportClass.js:44)).

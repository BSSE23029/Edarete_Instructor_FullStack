# GET /api/teaching/home

Summary of the courses the instructor teaches (or the ones asked for): components, assessments, class result, attendance. The server object accepts GET only.

Shared middleware: [00-request-lifecycle.md](../00-request-lifecycle.md). Static reading of Edarete_Node `b8306b5e`; nothing was run.

## 1. Web side

- `useHome(courseIds)` [useCourses.js:20](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useCourses.js:20) -> `useApi` [useApi.js:24](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useApi.js:24) -> `callApi` [index.js:235](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:235) -> `send` [client.js:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:144) (a GET that never reached the server is retried once).
- Wrappers: `useCourses` [useCourses.js:63](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useCourses.js:63) (all courses), `useCourse(courseId, loadAll)` [useCourses.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useCourses.js:95) (one course, or all when `loadAll`).
- Screens: Home [HomeScreen.js:52](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/HomeScreen.js:52), Mark tab [MarkTabScreen.js:86](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/MarkTabScreen.js:86), Courses [CoursesScreen.js:18](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CoursesScreen.js:18), Students [StudentsScreen.js:114](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentsScreen.js:114), Student [StudentScreen.js:60](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentScreen.js:60), Course [CourseScreen.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseScreen.js:101), Course staff [CourseStaffScreen.js:135](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseStaffScreen.js:135), Component form [ComponentFormScreen.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ComponentFormScreen.js:97), New assessment [NewAssessmentScreen.js:194](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:194) (all courses), Item [ItemScreen.js:91](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:91).
- Sent: optional query `course_ids` (one id from `useCourse`; omitted otherwise), plus the acting URDD.
- Read: `homeModel` [home.js:103](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/course/home.js:103) reads `now`, `courses[]`, drops entries with `error`; `courseModel` [home.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/course/home.js:40) reads `courseId`, `courseCode`, `students`, `assessments[]`, `components[]` (`componentId`, `graded`, `weightage`), `classResult.percent/students`; `useCourse` reads `color` and the `error` entry of the asked course. `coursesTaught` and `truncated` are not read.

## 2. API object

`global.TeachingHome_object` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:111).

- features: parameters yes, pagination no, multistep no. encryption `platformEncryption` + `accessToken`. verification: access token, no OTP.
- `requestMethod: "GET"`, `permission: null` (access is checked in the handler).
- Params: `course_ids`, string, optional, `req.query` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:125](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:125).
- `query.queryPayload` is `""` (no object query). preProcess: `staffCoursesContextStep`, `superAdminContextStep` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:129](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:129). postProcess: `teachingHome` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:130).

## 3. Execution order

### Pre-process

Both functions return `undefined`; their purpose is the `contextRead` hook, which `callerContext` [Services/SysFunctions/callerContext.project.js:212](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/callerContext.project.js:212) asks for so the two reads ride on the pipeline's own caller statement (Q1, Q2). If that does not happen the handler reads them itself.

1. `staffCoursesContext` / `contextRead` [Src/HelperFunctions/Authz/staffCourses.js:112](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:112): takes `req.query.actionPerformerURDD`; returns `{kind:"staffCourses", sql: STAFF_SOURCE_SQL, values:[urdd,urdd]}`.
2. `superAdminContext` / `contextRead` [Src/HelperFunctions/Authz/superAdmin.js:53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:53): returns `{kind:"superAdmin", sql, values:["super_admin_access", urdd, userId]}`.

### Post-process

3. `teachingHome(req, decryptedPayload)` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:62). Takes URDD and `course_ids`. Returns `{return, total_count, message}`; every refusal is `fail(message)` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:34) (HTTP 200, `return.error`). Any exception is caught and its message is returned to the client.
   1. `courseIdsOmitted(raw)` [Src/HelperFunctions/TeachingHome/teachingHome.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:73); when ids were sent `parseCourseIds(raw)` [Src/HelperFunctions/TeachingHome/teachingHome.js:55](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:55) -> `coerceCourseId` [Src/HelperFunctions/Authz/courseReadAccess.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseReadAccess.js:50) (digits only, positive; at most 20).
   2. `tokenUserId` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:37](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:37).
   3. In parallel:
      - `callerOwnsUrdd(urdd, userId, payload)` [Src/HelperFunctions/Authz/urddOwnership.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147) -> `ownershipVerified` [Src/HelperFunctions/Authz/urddOwnership.js:133](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133) -> `getActingUrdd` [Services/Middlewares/PermissionCheck/actionPerformer.js:134](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/PermissionCheck/actionPerformer.js:134); else `urddBelongsToUser` [Src/HelperFunctions/Authz/urddOwnership.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58) -> `lookupUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38) (Q3). Returns `{ok, reason, role}`.
      - `isSuperAdmin({userId, urdd, req})` [Src/HelperFunctions/Authz/superAdmin.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:64): carried row from `contextRowsFor` [Services/SysFunctions/callerContext.project.js:359](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/callerContext.project.js:359), else Q2; errors give `false`.
      - `courseIdsForUrdd(urdd, undefined, req)` [Src/HelperFunctions/Authz/staffCourses.js:153](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:153) -> `staffSourceRows` [Src/HelperFunctions/Authz/staffCourses.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:95) (carried rows, else Q1) -> `courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147) -> `scopeCourseIds` [Src/HelperFunctions/Authz/staffCourses.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:58) -> `parseScope` [Src/HelperFunctions/CourseStaff/courseStaff.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:130).
   4. Not owned -> `That role does not belong to you.`
   5. All-courses form: `taughtCourseIds(staffIds)` [Src/HelperFunctions/TeachingHome/teachingHome.js:87](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:87) (Q4): active courses, ascending, keeps the **highest 20 ids**; returns `{ids, taught, truncated}`.
   6. `authorise(superAdmin, staffIds, ids)` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:50) -> `{allowed, forbidden}`.
   7. `buildCourses(allowed, null, {clock:true})` [Src/HelperFunctions/TeachingHome/teachingHome.js:486](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:486) when anything is allowed (below); else `dbNow()` [Src/HelperFunctions/Timetable/courseItems.js:23](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Timetable/courseItems.js:23) (Q5).
   8. Maps each asked id to its block, `{courseId, error:"forbidden"}` or `{courseId, error:"not_found"}`.

### Inside `buildCourses`

4. `colorColumns()` [Src/HelperFunctions/Timetable/courseItems.js:33](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Timetable/courseItems.js:33) -> `hasColorColumn()` [Src/HelperFunctions/TeachingHome/componentColor.js:30](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/componentColor.js:30) (Q6) and `hasColumn("courses","color")` [Src/HelperFunctions/Schema/hasColumn.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:29) -> `probeColumn` [Src/HelperFunctions/Schema/hasColumn.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:40) (Q7). Both cache.
5. In parallel:
   - `loadCourseSet` [Src/HelperFunctions/TeachingHome/teachingHome.js:118](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:118): `hasComponentClos()` [Src/HelperFunctions/CourseOutline/componentClos.js:28](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/componentClos.js:28) (`hasColumn`, Q7), then builds the arms `clockArm` [Src/HelperFunctions/Timetable/courseItems.js:121](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Timetable/courseItems.js:121), `courseArm` [Src/HelperFunctions/Timetable/courseItems.js:45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Timetable/courseItems.js:45), `componentArm` [Src/HelperFunctions/Timetable/courseItems.js:70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Timetable/courseItems.js:70), `itemArm` [Src/HelperFunctions/Timetable/courseItems.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Timetable/courseItems.js:99), `attendanceArm` [Src/HelperFunctions/TeachingHome/teachingHome.js:242](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:242) (with `lectureSql` [Src/HelperFunctions/Attendance/lectureRoster.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Attendance/lectureRoster.js:38)), `studentCountArm` [Src/HelperFunctions/TeachingHome/teachingHome.js:100](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:100), `ticksOfCoursesArm` [Src/HelperFunctions/CourseOutline/componentClos.js:140](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/componentClos.js:140), and runs them as one statement with `unionRead` [Src/HelperFunctions/Schema/unionRead.js:126](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/unionRead.js:126) -> `unionQuery` [Src/HelperFunctions/Schema/unionRead.js:84](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/unionRead.js:84) -> `check` [Src/HelperFunctions/Schema/unionRead.js:51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/unionRead.js:51), `unionSql` [Src/HelperFunctions/Schema/unionRead.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/unionRead.js:65), `armSql` [Src/HelperFunctions/Schema/unionRead.js:45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/unionRead.js:45) (Q8). Splits with `clockFrom` [Src/HelperFunctions/Timetable/courseItems.js:123](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Timetable/courseItems.js:123), `ticksFrom` [Src/HelperFunctions/CourseOutline/componentClos.js:153](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/componentClos.js:153), `attendanceFrom` [Src/HelperFunctions/TeachingHome/teachingHome.js:267](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:267) / `atRiskRow` [Src/HelperFunctions/TeachingHome/teachingHome.js:278](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:278).
   - `loadClassMarks(ids)` [Src/HelperFunctions/TeachingHome/teachingHome.js:159](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:159) (Q9) -> `studentOfCourseSql` [Src/HelperFunctions/Student/courseStudents.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/courseStudents.js:48), `latestMarkRows` [Src/HelperFunctions/Marks/latestMark.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marks/latestMark.js:56); drops null and excluded marks.
   - `loadSubmittedCounts(ids)` [Src/HelperFunctions/TeachingHome/teachingHome.js:198](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:198) (Q10) -> `handedInSql` [Src/HelperFunctions/Submission/handedIn.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Submission/handedIn.js:29).
   - `loadQuestionTexts` [Src/HelperFunctions/TeachingHome/teachingHome.js:149](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:149) -> `questionTextCountsForCourses` [Src/HelperFunctions/Questions/questionText.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Questions/questionText.js:111) -> `positiveIds` [Src/HelperFunctions/Questions/questionText.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Questions/questionText.js:73), Q11, `countsFromPrints` [Src/HelperFunctions/Questions/questionText.js:76](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Questions/questionText.js:76) (Q12 only for questions not in the process cache) -> `remember`.
6. `classBySubcomponent(markRows)` [Src/HelperFunctions/TeachingHome/teachingHome.js:306](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:306): percents per assessment, released marks only: `kindOf` [Src/HelperFunctions/Student/assessmentAnalytics.js:42](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:42), `isReleased` [Src/HelperFunctions/Student/assessmentAnalytics.js:67](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:67) -> `hasGradingResult` [Src/HelperFunctions/Marking/sheetStore.js:189](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetStore.js:189) (lab and assignment need a grading result), `num` [Src/HelperFunctions/Student/assessmentAnalytics.js:21](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:21), `pct2` -> `roundHalfUp` [Src/HelperFunctions/Obe/calc/numbers.js:60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/numbers.js:60).
7. `classResults(subs, markRows, classBySub, now)` [Src/HelperFunctions/TeachingHome/teachingHome.js:338](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:338): for each student with at least one mark, `buildAssessment` [Src/HelperFunctions/Student/assessmentAnalytics.js:121](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:121) per assessment then `summarizeCourse(...).aggregate.percent` [Src/HelperFunctions/Student/assessmentAnalytics.js:261](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:261); course percent is the mean. `classResultsByGroup` [Src/HelperFunctions/TeachingHome/teachingHome.js:448](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:448) is not run (no `groupOf`).
   - `buildAssessment` calls `kindOf`, `parseLateConfig` [Src/HelperFunctions/Github/lateSubmission.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/lateSubmission.js:95), `parseRubricResult` [Src/HelperFunctions/Student/assessmentAnalytics.js:76](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:76), `isReleased`, `rankAmong` [Src/HelperFunctions/Student/assessmentAnalytics.js:104](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:104), `weightageOut` [Src/HelperFunctions/Weightage/itemWeightage.js:183](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Weightage/itemWeightage.js:183), `parseBestPolicy` [Src/HelperFunctions/ComponentTypes/bestPolicy.js:24](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/ComponentTypes/bestPolicy.js:24).
   - `summarizeCourse` calls `componentSums` [Src/HelperFunctions/Student/assessmentAnalytics.js:229](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:229) -> `courseItemWeightages` [Src/HelperFunctions/Weightage/itemWeightage.js:103](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Weightage/itemWeightage.js:103), `keptCount` [Src/HelperFunctions/ComponentTypes/bestPolicy.js:46](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/ComponentTypes/bestPolicy.js:46), `weightedFraction` [Src/HelperFunctions/Weightage/itemWeightage.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Weightage/itemWeightage.js:130); and `statusOf` [Src/HelperFunctions/Student/assessmentAnalytics.js:298](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:298) -> `isHandedIn` [Src/HelperFunctions/Submission/handedIn.js:21](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Submission/handedIn.js:21).
8. Per course: `readColor` [Src/HelperFunctions/TeachingHome/componentColor.js:62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/componentColor.js:62), `shapeComponent` [Src/HelperFunctions/TeachingHome/teachingHome.js:281](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:281) (`kindOf`), `shapeAssessment` [Src/HelperFunctions/TeachingHome/teachingHome.js:375](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:375) (`buildAssessment`, `linkOfConfig` [Src/HelperFunctions/SubcomponentLink.js:62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentLink.js:62) -> `parseConfig` [Src/HelperFunctions/SubcomponentConfigPreserve.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentConfigPreserve.js:66), `readConfigSettings` [Src/HelperFunctions/SubcomponentConfigPreserve.js:81](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentConfigPreserve.js:81), `webLinkOrNull` [Src/HelperFunctions/SubcomponentLink.js:26](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentLink.js:26); `designOfConfig` [Src/HelperFunctions/SubcomponentDocument/itemDesign.js:41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentDocument/itemDesign.js:41) -> `idOrNull` [Src/HelperFunctions/SubcomponentDocument/itemDesign.js:33](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentDocument/itemDesign.js:33)), `shapeAttendance` [Src/HelperFunctions/TeachingHome/teachingHome.js:415](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:415) (at most 50 at-risk students, rate below 75).

No writes, emails, files or sockets. Every query runs through `executeQuery` [Services/Integrations/Database/queryExecution.project.js:5](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Integrations/Database/queryExecution.project.js:5).

## 4. SQL

### Q1. [Src/HelperFunctions/Authz/staffCourses.js:87](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:87), `STAFF_SOURCE_SQL`, carried on the caller statement or run by `staffSourceRows`. Bound: `[urdd, urdd]`
```sql
SELECT 'scope' AS kind, included_id, NULL AS course_id
       FROM user_role_designation_permissions
      WHERE user_role_designation_department_id = ?
        AND status != 'inactive'
        AND included_id IS NOT NULL
```

`UNION ALL`

```sql
SELECT 'assigned' AS kind, NULL AS included_id, ra.scope_id AS course_id
       FROM role_assignments ra
       JOIN courses c ON c.course_id = ra.scope_id
      WHERE ra.urdd_id = ?
        AND ra.scope_type = 'course'
        AND ra.status != 'inactive'
        AND c.status = 'active'
```

### Q2. [Src/HelperFunctions/Authz/superAdmin.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:31), `SUPER_ADMIN_SQL`, carried (wrapped as `SELECT 1 AS is_super FROM (...) s`, [Src/HelperFunctions/Authz/superAdmin.js:59](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:59)) or run by `isSuperAdmin`. Bound: `["super_admin_access", urdd, userId]`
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

### Q3. [Src/HelperFunctions/Authz/urddOwnership.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:40), `lookupUrdd`, only when the middleware has not already verified the URDD. Bound: `[urdd]`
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

### Q4. [Src/HelperFunctions/TeachingHome/teachingHome.js:91](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:91), `taughtCourseIds`, all-courses form with at least one staff course. Bound: `[ids]`
```js
const active = rows(
  await executeQuery(`SELECT course_id FROM courses WHERE course_id IN (?) AND status = 'active'`, [wanted]),
)
```

### Q5. [Src/HelperFunctions/Timetable/courseItems.js:23](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Timetable/courseItems.js:23), `dbNow`, only when no course is allowed
Built from the clock arm; renders as `SELECT NOW() AS now FROM DUAL`:
```js
const clockArm = () => ({ kind: "clock", columns: [["NOW()", "now"]], from: "FROM DUAL", values: [] });
```

### Q6. [Src/HelperFunctions/TeachingHome/componentColor.js:35](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/componentColor.js:35), `hasColorColumn`, first call per process (and every 5 minutes while absent). Bound: `["classcomponent", "color"]`
```sql
SELECT 1 AS present
         FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = ?
          AND COLUMN_NAME = ?
        LIMIT 1
```

### Q7. [Src/HelperFunctions/Schema/hasColumn.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:48), `probeColumn`, same caching. Bound: `["courses","color"]` and `["classcomponent_clos","cloid"]`
```sql
SELECT 1 AS present
         FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?
        LIMIT 1
```

### Q8. The course set, one `UNION ALL` statement, run by `loadCourseSet`. Every `?` list is the allowed course ids

The union builder wraps each arm: [Src/HelperFunctions/Schema/unionRead.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/unionRead.js:65)
```js
function unionSql(arms) {
  const slots = arms.map((a, i) => a.columns.map(([, name]) => [`u${i}_${name}`, name]));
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

Arm `clock` is the one in Q5. Arm `courses` [Src/HelperFunctions/Timetable/courseItems.js:45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Timetable/courseItems.js:45) (adds `c.color` when the column exists):
```js
function courseArm(ids, withCourseColor = false) {
  return {
    kind: "courses",
    columns: [["c.course_id", "course_id"], ["c.course_code", "course_code"], ["pc.course_name", "course_name"], ["pc.credit_hours", "credit_hours"], ...(withCourseColor ? [["c.color", "color"]] : [])],
    from: `FROM courses c
         LEFT JOIN plannedcourses pc ON pc.planned_course_id = c.planned_course_id
        WHERE c.course_id IN (?) AND c.status = 'active'`,
    values: [ids],
    // Course id: the order the IN (?) primary-key read returns them in, now written down.
    orderSql: "c.course_id",
  };
```

Arm `components` [Src/HelperFunctions/Timetable/courseItems.js:70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Timetable/courseItems.js:70):
```js
function componentArm(ids, withColor = false) {
  return {
    kind: "components",
    columns: [["cc.component_id", "component_id"], ["cc.course_id", "course_id"], ["cc.component_name", "component_name"], ["cc.component_type", "component_type"],
      ["cc.weightage", "weightage"], ["cc.component_policy", "component_policy"], ...(withColor ? [["cc.color", "color"]] : [])],
    from: `FROM classcomponent cc
        WHERE cc.course_id IN (?) AND cc.status = 'active'`,
    values: [ids],
    orderSql: "cc.course_id, cc.component_id",
  };
```

Arm `items` [Src/HelperFunctions/Timetable/courseItems.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Timetable/courseItems.js:99):
```js
function itemArm(ids) {
  return {
    kind: "items",
    columns: [["sc.sub_component_id", "sub_component_id"], ["sc.sub_component_num", "sub_component_num"], ["sc.total_marks", "total_marks"], ["sc.start_time", "start_time"],
      ["sc.end_time", "end_time"], ["sc.config", "config"], ["sc.github_template_repo_url", "github_template_repo_url"], ["sc.weightage", "item_weightage"],
      ["cc.component_id", "component_id"], ["cc.component_name", "component_name"], ["cc.component_type", "component_type"], ["cc.weightage", "weightage"],
      ["cc.component_policy", "component_policy"], ["cc.course_id", "course_id"]],
    from: `FROM subcomponents sc
         JOIN classcomponent cc ON cc.component_id = sc.component_id AND cc.status = 'active'
        WHERE cc.course_id IN (?) AND sc.status = 'active'`,
    values: [ids],
    orderSql: "sc.end_time IS NULL, sc.end_time ASC, sc.sub_component_id ASC",
  };
```

Arm `attendance` [Src/HelperFunctions/TeachingHome/teachingHome.js:242](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:242), bound `[ids, 1, 75]`:
```js
return {
  kind: "attendance",
  columns: [["t.course_id", "course_id"], ["t.enrollement_id", "enrollement_id"], ["t.is_total", "is_total"], ["t.lectures_held", "lectures_held"], ["t.marked", "marked"], ["t.present", "present"],
    ["s.reg_num", "reg_num"], ["u.first_name", "first_name"], ["u.last_name", "last_name"]],
  from: `FROM (
             SELECT cc.course_id, la.enrollement_id, GROUPING(la.enrollement_id) AS is_total,
                    COUNT(DISTINCT la.sub_component_id) AS lectures_held,
                    COUNT(*) AS marked,
                    SUM(CASE WHEN la.is_present = 1 THEN 1 ELSE 0 END) AS present
             ${ATTENDANCE_FROM}
              GROUP BY cc.course_id, la.enrollement_id WITH ROLLUP
            ) t
       LEFT JOIN enrollements e ON e.enrollement_id = t.enrollement_id AND t.is_total = 0
                               AND t.marked >= ? AND t.present * 100 < ? * t.marked
       LEFT JOIN studentsemesters ss ON ss.student_semester_id = e.student_semester_id
       LEFT JOIN students s ON s.student_user_id = ss.student_user_id
       LEFT JOIN user_roles_designations_department urdd ON urdd.user_role_designation_department_id = s.urdd_id
       LEFT JOIN users u ON u.user_id = urdd.user_id
      WHERE t.course_id IS NOT NULL`,
  values: [ids, AT_RISK_MIN_MARKED, AT_RISK_BELOW_RATE],
};
```

with `${ATTENDANCE_FROM}` [Src/HelperFunctions/TeachingHome/teachingHome.js:225](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:225):
```sql
 FROM lecturesattendance la
 JOIN subcomponents sc ON sc.sub_component_id = la.sub_component_id AND sc.status = 'active'
 JOIN classcomponent cc ON cc.component_id = sc.component_id AND cc.status = 'active'
 JOIN enrollements e ON e.enrollement_id = la.enrollement_id
                    AND e.course_id = cc.course_id AND ${studentOfCourseSql("e")}
WHERE cc.course_id IN (?) AND la.status = 'active' AND la.is_present IS NOT NULL AND ${lectureSql("cc")}
```

and `${lectureSql("cc")}`:
```js
function lectureSql(cc = "cc") {
  if (!ALIAS_RE.test(cc)) throw new Error(`lectureSql: bad alias ${cc}`);
  return `LOWER(${cc}.component_name) LIKE '%lecture%'`;
}
```

Arm `counts` [Src/HelperFunctions/TeachingHome/teachingHome.js:100](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:100), bound `[ids]`:
```js
const studentCountArm = (ids) => ({
  kind: "counts",
  columns: [["e.course_id", "course_id"], ["COUNT(*)", "students"]],
  from: `FROM enrollements e
        WHERE e.course_id IN (?) AND ${studentOfCourseSql("e")}
        GROUP BY e.course_id`,
  values: [ids],
});
```

Arm `ticks` [Src/HelperFunctions/CourseOutline/componentClos.js:140](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/componentClos.js:140), only when `classcomponent_clos.cloid` exists:
```js
function ticksOfCoursesArm(courseIds) {
  return {
    kind: "ticks",
    columns: [["x.component_id", "component_id"], ["x.cloid", "cloid"]],
    from: `FROM classcomponent_clos x
         JOIN classcomponent cc ON cc.component_id = x.component_id AND cc.status = 'active'
        WHERE cc.course_id IN (?) AND x.status = 'active'`,
    values: [courseIds],
    orderSql: "x.cloid",
  };
```

`${studentOfCourseSql("e")}`, used in the arms above and Q9, Q10:
```sql
${e}.status = 'active'
          AND NOT EXISTS (
                SELECT 1
                  FROM studentsemesters sofc_ss
                  JOIN students sofc_s ON sofc_s.student_user_id = sofc_ss.student_user_id
                 WHERE sofc_ss.student_semester_id = ${e}.student_semester_id
                   AND sofc_ss.status <> 'inactive'
                   AND sofc_s.status = 'inactive')
```

### Q9. [Src/HelperFunctions/TeachingHome/teachingHome.js:171](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:171), `loadClassMarks`. Bound: `[ids]`
```sql
SELECT scm.sub_component_mark_id, scm.updated_at, scm.excluded,
              scm.sub_component_id, scm.enrollment_id, scm.obtained_marks, scm.out_of_marks,
              CASE WHEN scm.rubric_result IS NULL
                     OR JSON_TYPE(scm.rubric_result) = 'NULL'
                     OR (JSON_TYPE(scm.rubric_result) = 'STRING' AND TRIM(JSON_UNQUOTE(scm.rubric_result)) = '')
                   THEN 0 ELSE 1 END AS has_rubric,
              sc.total_marks, cc.component_name, cc.component_type
         FROM subcomponentmarks scm
         JOIN subcomponents sc ON sc.sub_component_id = scm.sub_component_id
         JOIN classcomponent cc ON cc.component_id = sc.component_id
         JOIN enrollements e ON e.enrollement_id = scm.enrollment_id
                            AND e.course_id = cc.course_id AND ${studentOfCourseSql("e")}
        WHERE cc.course_id IN (?) AND cc.status = 'active' AND sc.status = 'active' AND scm.status = 'active'
        ORDER BY scm.sub_component_id, scm.sub_component_mark_id
```

### Q10. [Src/HelperFunctions/TeachingHome/teachingHome.js:202](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:202), `loadSubmittedCounts`. Bound: `[ids]`. `${handedInSql(...)}` renders `sub.submission_state IN ('submitted', 'completed', 'locked')`
```sql
SELECT sub.sub_component_id, COUNT(DISTINCT sub.enrollment_id) AS submitted
         FROM studentsubmissions sub
         JOIN subcomponents sc ON sc.sub_component_id = sub.sub_component_id
         JOIN classcomponent cc ON cc.component_id = sc.component_id
         JOIN enrollements e ON e.enrollement_id = sub.enrollment_id
                            AND e.course_id = cc.course_id AND ${studentOfCourseSql("e")}
        WHERE cc.course_id IN (?) AND cc.status = 'active' AND sc.status = 'active'
          AND sub.status <> 'inactive'
          AND ${handedInSql("sub.submission_state")}
        GROUP BY sub.sub_component_id
```

### Q11. [Src/HelperFunctions/Questions/questionText.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Questions/questionText.js:56), `questionTextCountsForCourses`. Bound: `[ids]`
```sql
SELECT q.question_id, q.sub_component_id, MD5(q.description) AS fp
         FROM questions q
         JOIN subcomponents sc ON sc.sub_component_id = q.sub_component_id AND sc.status = 'active'
         JOIN classcomponent cc ON cc.component_id = sc.component_id AND cc.status = 'active'
        WHERE cc.course_id IN (?) AND q.status = 'active'`;
```

### Q12. [Src/HelperFunctions/Questions/questionText.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Questions/questionText.js:34), `countsFromPrints`, only for new or changed questions. Bound: `[staleQuestionIds]`
```sql
SELECT /*+ NO_MERGE(t) */ t.question_id, t.fp, ${STATEMENT_HAS_TEXT_SQL} AS with_text
         FROM (
           SELECT q.question_id, MD5(q.description) AS fp,
                  CASE WHEN ${IS_OBJECT}
                       THEN COALESCE(JSON_LENGTH(JSON_EXTRACT(q.description, '$.code')), 0) > 0 ELSE 0 END AS has_code,
                  TRIM(REGEXP_REPLACE(
                    CASE WHEN ${IS_OBJECT}
                         THEN CONCAT(COALESCE(JSON_UNQUOTE(JSON_EXTRACT(q.description, '$.pre.style')), ''), ' ',
                                     COALESCE(JSON_UNQUOTE(JSON_EXTRACT(q.description, '$.post.style')), ''))
                         ELSE COALESCE(q.description, '') END,
                    '<[^>]*>|&nbsp;', '')) AS words
             FROM questions q
            WHERE q.question_id IN (?)
         ) t
```

with
```js
const IS_OBJECT = `JSON_VALID(q.description) AND JSON_TYPE(q.description) = 'OBJECT'`;
const STATEMENT_HAS_TEXT_SQL = `CASE WHEN t.has_code = 1 OR (t.words <> '' AND NOT REGEXP_LIKE(t.words, '^(q|question){0,1}[ ._-]*[0-9]+[ ]{0,1}[a-z]{0,1}[ ]{0,1}[.:)]{0,1}$', 'i'))
                   THEN 1 ELSE 0 END`;
```

### Tables read (none written)

`courses`, `plannedcourses`, `classcomponent`, `subcomponents`, `subcomponentmarks`, `studentsubmissions`, `enrollements`, `studentsemesters`, `students`, `users`, `user_roles_designations_department`, `roles_designations_department`, `roles`, `user_role_designation_permissions`, `permissions`, `role_assignments`, `lecturesattendance`, `questions`, `classcomponent_clos`, `information_schema.COLUMNS`.

## 5. Response, refusals, mismatches

- `{ now, courses[] }`; the all-courses form adds `coursesTaught`, `truncated` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:104](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:104). `total_count` = number of entries.
- Course [Src/HelperFunctions/TeachingHome/teachingHome.js:532](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:532): `courseId, courseCode, courseName, creditHours, color, students, components[], assessments[], classResult{percent,students,values}, attendance{lecturesHeld,marked,present,rate,atRisk[]}`.
- Component [Src/HelperFunctions/TeachingHome/teachingHome.js:283](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:283): `componentId, name, type, kind, graded, weightage, policy, color, subcomponents, cloIds`.
- Assessment [Src/HelperFunctions/TeachingHome/teachingHome.js:377](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:377): `subComponentId, componentId, name, kind, graded, totalMarks, startTime, endTime, allowLate, lateUntil, marked, avgPercent, minPercent, maxPercent, weightage, submitted, link, design, questions{total,withText}`.
- Refusals (HTTP 200, `return.error`): no caller identity, bad or too many `course_ids`, role not yours, any caught error message (raw exception text reaches the client). The web turns these into `ApiError` [client.js:228](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:228).
- Mismatch: the all-courses form is cut to 20 courses and the web does not read `truncated`, so older courses disappear without notice.
- The class result loop is students x assessments in application code on every load.

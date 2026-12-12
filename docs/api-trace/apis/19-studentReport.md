# GET /api/teaching/report/student

One student's result on one course. Called by the Student screen ([StudentScreen.js:82](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentScreen.js:82)). The server object accepts GET only; the web calls it.

The shared 19-stage middleware runs around these steps: [request lifecycle](../00-request-lifecycle.md). Backend references are `Edarete_Node-trace` at `b8306b5e`. This is static reading: nothing was run.

## Web side

`StudentScreen` -> `useApi(PATHS.studentReport, {course_id, enrollment_id})` -> `callApi` ([index.js:235](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:235)) -> `send` ([client.js:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:144)). `send` adds `actionPerformerURDD`. Path constant [client.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:38).

Read from the reply: `student.name`, `student.regNum || student.regNo`, `overall.*`, `assessments[]`, `clos[]` (`met` if present). The server sends no `clos[].met`, so the screen also calls `/obe/course/clo/attainment` ([StudentScreen.js:89](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentScreen.js:89)).

## API object

`TeachingReportStudent_object` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportStudent.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportStudent.js:50). `features`: parameters on, pagination off. `encryption`: platform and access token. `verification.accessToken: true`, `otp: false`. `permission: null`, no `courseScope` key, `queryPayload: ""` (no object query). Because `permission` is null the adapter adds no actor guard and no course scope.

Parameters ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportStudent.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportStudent.js:64)): `course_id` number, `enrollment_id` number, both `req.query`, `required: false`, no validations; the handler checks them.

## Execution order

1. Pre-process functions: none (`preProcessFunction: []`).
2. Query payload: empty string, wrapped by [Src/HelperFunctions/QuerySafety/placeholderEscaping.js:72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:72); nothing runs.
3. **Adapter post-process wrapper** [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349): calls `restoreEscapedValues` ([Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61)), then `teachingReportStudent`; if it throws, `answerSscError` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56)) answers an `SSC:` code with its own status and rethrows; else `installEnvelope` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124)) hooks `res.json` so the handler result is merged into `payload` (not nested under `payload.return`), strips password keys with `stripSecrets` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111)), and re-encrypts.
4. `teachingReportStudent` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportStudent.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportStudent.js:29): takes `(req, decryptedPayload)`. Returns `{return: report, total_count: assessments.length, message}` or `fail(message)`; any thrown error becomes "Could not load the student report.".
5. `claimedUrdd` ([Src/HelperFunctions/TeachingHome/teachingAccess.js:26](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:26)): URDD from payload then query; none -> "No caller identity on the request.".
6. `coerceCourseId` ([Src/HelperFunctions/Authz/courseReadAccess.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseReadAccess.js:50)), used for both ids: positive integer or null.
7. `tokenUserId` ([Src/HelperFunctions/TeachingHome/teachingAccess.js:20](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:20)) then `callerOwnsUrdd` ([Src/HelperFunctions/Authz/urddOwnership.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147)) -> `ownershipVerified` / `urddBelongsToUser` ([Src/HelperFunctions/Authz/urddOwnership.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58)) -> `lookupUrdd` (S-1). Not owned -> "That role does not belong to you.".
8. `runsCourse` [Src/HelperFunctions/TeachingHome/teachingAccess.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:32): takes `{urdd, userId, courseId}`; true when `courseIdsForUrdd` contains the course, else `isSuperAdmin`.
9. `courseIdsForUrdd` ([Src/HelperFunctions/Authz/staffCourses.js:153](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:153)) -> `staffSourceRows` ([Src/HelperFunctions/Authz/staffCourses.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:95), SQL staff sources) -> `courseIdsFromRows` ([Src/HelperFunctions/Authz/staffCourses.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147)): scoped grants (`scopeCourseIds` [Src/HelperFunctions/Authz/staffCourses.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:58), `parseScope`) plus active `role_assignments`.
10. `isSuperAdmin` ([Src/HelperFunctions/Authz/superAdmin.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:64)), only if the course was not found: SQL super admin; any DB error returns false.
11. `buildStudentReport` [Src/HelperFunctions/TeachingHome/teachingReports.js:298](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:298): takes `(courseId, enrollmentId)`; returns the report, `{error:"not_found"}` or `{error:"not_student"}`.
12. `early` ([Src/HelperFunctions/Obe/load/parallel.js:28](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/parallel.js:28)) starts `readCourse` ([Src/HelperFunctions/TeachingHome/teachingReports.js:117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:117)) without awaiting: `unionRead` ([Src/HelperFunctions/Schema/unionRead.js:126](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/unionRead.js:126)) -> `unionQuery` / `unionSql` ([Src/HelperFunctions/Schema/unionRead.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/unionRead.js:65)) glues the arms into one `UNION ALL` (S-2). Arms: `courseHeadArm` ([Src/HelperFunctions/TeachingHome/courseMarks.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:48)), `itemsArm` ([Src/HelperFunctions/TeachingHome/courseMarks.js:75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:75)), `componentsArm` ([Src/HelperFunctions/TeachingHome/courseMarks.js:100](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:100)), `courseCloIdsArm` ([Src/HelperFunctions/TeachingHome/teachingClo.js:322](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:322)), `attendanceByStudentArm` ([Src/HelperFunctions/TeachingHome/courseMarks.js:301](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:301)), `submissionsArm` ([Src/HelperFunctions/TeachingHome/courseMarks.js:261](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:261)), `rosterArm` with `obe:true` ([Src/HelperFunctions/TeachingHome/courseMarks.js:148](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:148)), `courseMarksArm` ([Src/HelperFunctions/TeachingHome/courseMarks.js:216](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:216)).
13. `startClo` ([Src/HelperFunctions/TeachingHome/teachingReports.js:149](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:149)) -> `courseCloData` ([Src/HelperFunctions/TeachingHome/teachingClo.js:462](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:462)), in parallel: `courseInfo`, `gradedFor` with questions, `loadEvidence` ([Src/HelperFunctions/TeachingHome/teachingClo.js:259](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:259)), `cloHeadFrom` ([Src/HelperFunctions/TeachingHome/teachingClo.js:341](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:341)), `obeRosterFrom` ([Src/HelperFunctions/TeachingHome/courseMarks.js:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:167)), then `cloMetaFor` ([Src/HelperFunctions/TeachingHome/teachingClo.js:283](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:283)) -> `loadCloMeta` ([Src/HelperFunctions/TeachingHome/teachingClo.js:303](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:303), S-3, only CLOs not already carried), `cloRows` ([Src/HelperFunctions/TeachingHome/teachingClo.js:379](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:379), uses `cloCode`, `meets`) and `summarise` ([Src/HelperFunctions/TeachingHome/teachingClo.js:429](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:429)). Returns `{block, sums, meta}` or null.
14. `loadEvidence` -> `courseEvidence` + `evidenceRows` ([Src/HelperFunctions/TeachingHome/teachingClo.js:218](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:218), using `itemWeight`). The steps below are inside it.
15. `courseEvidence` [Src/HelperFunctions/TeachingHome/teachingClo.js:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:144): takes `(courseId, subIds, pre)`. Loads course info, stored CLO policy, the course CLO set, the question evidence structure, the roster and the marks, and returns `{items, roster, scores, weighting, policy, notCounted}`. Throws `COURSE_NOT_FOUND`.
16. `courseInfo` ([Src/HelperFunctions/Obe/load/course.js:75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:75)): `PS.hasPolicyTable` ([Src/HelperFunctions/Obe/load/policyStore.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:31)) -> `hasColumn` ([Src/HelperFunctions/Schema/hasColumn.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:29), S-E1), then S-E2; `shapeInfo` ([Src/HelperFunctions/Obe/load/course.js:106](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:106)) with `streamOf` ([Src/HelperFunctions/Obe/calc/courseStream.js:35](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/courseStream.js:35)), `parseCreditHours`, `attachCarried` ([Src/HelperFunctions/Obe/load/course.js:94](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:94)) keeps the CLO and policy rows on the object.
17. `storedOptionsForCourse` ([Src/HelperFunctions/Obe/load/policyStore.js:134](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:134)): from the carried policy rows (`byType`, `storedFromRows` [Src/HelperFunctions/Obe/load/policyStore.js:116](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:116), `rowToOptions` [Src/HelperFunctions/Obe/load/policyStore.js:93](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:93)). Without them it falls back to `storedOptions` -> `programPolicyRows` -> `departmentOfProgram` + `departmentPolicyRows` (S-E3).
18. `courseClos` ([Src/HelperFunctions/Obe/load/outcomes.js:69](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:69)) -> `closFromRows` ([Src/HelperFunctions/Obe/load/outcomes.js:51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:51)) -> `mapClo`: course CLOs, else legacy `courses.cloid`, else planned-course CLOs.
19. `evidenceStructure` ([Src/HelperFunctions/Obe/load/evidence.js:33](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:33)) -> `evidenceStructures` ([Src/HelperFunctions/Obe/load/evidence.js:49](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:49)): `gradedFor` ([Src/HelperFunctions/Obe/load/marks.js:77](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:77), S-E4, unless passed in), `cloMapFrom` ([Src/HelperFunctions/Obe/load/outcomes.js:136](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:136)), `closById` ([Src/HelperFunctions/Obe/load/outcomes.js:104](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:104), S-E5, only for CLO ids the course does not list), `buildStructure` ([Src/HelperFunctions/Obe/load/evidence.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:64)) with `questionObeWeight`, `questionInObe`, `courseItemWeightages`, `countsByClo`, `notInObeWarnings`.
20. `roster` ([Src/HelperFunctions/Obe/load/course.js:220](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:220), S-E6, unless the caller passes the roster) -> `mapStudent` ([Src/HelperFunctions/Obe/load/course.js:183](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:183)).
21. `evidenceMarks` ([Src/HelperFunctions/Obe/load/evidence.js:249](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:249)) or `marksFor` ([Src/HelperFunctions/Obe/load/marks.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:152), S-E7); then `evidenceScores` ([Src/HelperFunctions/Obe/load/evidence.js:244](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:244)) -> `scoreItems` ([Src/HelperFunctions/Obe/load/evidence.js:259](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:259)): `marksIndex`, `visible` ([Src/HelperFunctions/Obe/load/marks.js:235](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:235)) -> `isReleased` ([Src/HelperFunctions/Student/assessmentAnalytics.js:67](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:67)), `toMark` ([Src/HelperFunctions/Obe/calc/numbers.js:33](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/numbers.js:33)), `activityScore` ([Src/HelperFunctions/Obe/load/marks.js:240](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:240)), `duplicateWarning`, `overMaxWarning`.
22. `courseHeadFrom` ([Src/HelperFunctions/TeachingHome/courseMarks.js:57](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:57)) and `rosterFrom` ([Src/HelperFunctions/TeachingHome/courseMarks.js:161](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:161)): not an active course -> not_found; enrolment not in the roster -> not_student.
23. `loadLectureRows` [Src/HelperFunctions/TeachingHome/courseMarks.js:332](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:332) (S-4, only if the course has lecture items; `itemsFrom` -> `kindOf` [Src/HelperFunctions/Student/assessmentAnalytics.js:42](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:42) picks them).
24. `classModel` [Src/HelperFunctions/TeachingHome/teachingReports.js:160](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:160): whole-class model from the same read: `latestMarksFrom` ([Src/HelperFunctions/TeachingHome/courseMarks.js:242](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:242) -> `latestMarkRows` [Src/HelperFunctions/Marks/latestMark.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marks/latestMark.js:56)), `releasedPercent` ([Src/HelperFunctions/TeachingHome/teachingReports.js:134](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:134): `markRowFor`, `isReleased`), `isHandedIn` ([Src/HelperFunctions/Submission/handedIn.js:21](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Submission/handedIn.js:21)), `buildAssessment` ([Src/HelperFunctions/Student/assessmentAnalytics.js:121](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:121)), `summarizeCourse` ([Src/HelperFunctions/Student/assessmentAnalytics.js:261](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:261)), `componentSums` ([Src/HelperFunctions/Student/assessmentAnalytics.js:229](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:229)), `statusOf` ([Src/HelperFunctions/Student/assessmentAnalytics.js:298](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:298)), `denseRanks` ([Src/HelperFunctions/TeachingHome/teachingReports.js:75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:75)).
25. `inOrder` ([Src/HelperFunctions/Obe/load/parallel.js:15](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/parallel.js:15)) awaits the lecture and CLO reads; `assessmentStats` ([Src/HelperFunctions/TeachingHome/teachingReports.js:227](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:227): `spread` [Src/HelperFunctions/Obe/calc/spread.js:25](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/spread.js:25), `median`, `mean`, `bucketCounts`), `componentPercents` ([Src/HelperFunctions/TeachingHome/teachingReports.js:288](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:288)), `ratioPercent` ([Src/HelperFunctions/TeachingHome/teachingClo.js:68](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:68)) build the response. No writes, emails, notifications, files or sockets.

## SQL

### S-1 ownership

[Src/HelperFunctions/Authz/urddOwnership.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:40), run by `lookupUrdd`, when `actionPerformerValidator` did not already prove ownership. Bound: `urdd`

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
### Course access

[Src/HelperFunctions/Authz/staffCourses.js:87](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:87), run by `staffSourceRows`. Bound: `urdd`, `urdd`. The two fragments are S-F1 and S-F2

```sql
${SCOPE_ROWS_SQL}
     UNION ALL
     ${ASSIGNED_ROWS_SQL}
```
[Src/HelperFunctions/Authz/staffCourses.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:66), run by fragment S-F1. Bound: `urdd`

```sql
SELECT 'scope' AS kind, included_id, NULL AS course_id
       FROM user_role_designation_permissions
      WHERE user_role_designation_department_id = ?
        AND status != 'inactive'
        AND included_id IS NOT NULL
```
[Src/HelperFunctions/Authz/staffCourses.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:73), run by fragment S-F2. Bound: `urdd`

```sql
SELECT 'assigned' AS kind, NULL AS included_id, ra.scope_id AS course_id
       FROM role_assignments ra
       JOIN courses c ON c.course_id = ra.scope_id
      WHERE ra.urdd_id = ?
        AND ra.scope_type = 'course'
        AND ra.status != 'inactive'
        AND c.status = 'active'
```
[Src/HelperFunctions/Authz/superAdmin.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:31), run by `isSuperAdmin`, when the caller is not on the course. Bound: `'super_admin_access'`, `urdd`, `userId`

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
### S-2 `readCourse`: one `UNION ALL` of the arms below

`unionSql` wraps each arm as `SELECT <i> AS u_arm, <ROW_NUMBER() OVER (ORDER BY orderSql) or NULL> AS u_ord, <this arm's columns, NULL for the others>` + the arm's `FROM`. Every `?` is `courseId`.

[Src/HelperFunctions/Schema/unionRead.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/unionRead.js:65), run by `unionRead`. Bound: none. Source template, verbatim:

```sql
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
[Src/HelperFunctions/TeachingHome/courseMarks.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:48), run by `readCourse` (arm `courseHeadArm`). Bound: `courseId`. Source template, verbatim:

```sql
function courseHeadArm(courseId) {
  return {
    kind: "head",
    columns: [["NOW()", "now"], ["EXISTS (SELECT 1 FROM courses WHERE course_id = ? AND status = 'active')", "active"]],
    from: "FROM DUAL",
    values: [courseId],
  };
}
```
[Src/HelperFunctions/TeachingHome/courseMarks.js:75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:75), run by `readCourse` (arm `itemsArm`). Bound: `courseId`. Source template, verbatim:

```sql
function itemsArm(courseId) {
  return {
    kind: "items",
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
  };
}
```
[Src/HelperFunctions/TeachingHome/courseMarks.js:100](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:100), run by `readCourse` (arm `componentsArm`). Bound: `courseId`. Source template, verbatim:

```sql
function componentsArm(courseId) {
  return {
    kind: "components",
    columns: [["component_id", "component_id"], ["component_name", "component_name"], ["component_type", "component_type"], ["weightage", "weightage"]],
    from: `FROM classcomponent
        WHERE course_id = ? AND status = 'active'`,
    values: [courseId],
    orderSql: "component_id",
  };
}
```
[Src/HelperFunctions/TeachingHome/teachingClo.js:322](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:322), run by `readCourse` (arm `courseCloIdsArm`). Bound: `courseId`. Source template, verbatim:

```sql
function courseCloIdsArm(courseId) {
  return {
    kind: "courseCloIds",
    columns: [["k.cloid", "cloid"]],
    from: `FROM (SELECT DISTINCT cc.cloid
                 FROM course_clos cc
                 JOIN clo ON clo.cloid = cc.cloid AND clo.status = 'active'
                WHERE cc.course_id = ? AND cc.status = 'active') k`,
    values: [courseId],
  };
}
```
[Src/HelperFunctions/TeachingHome/courseMarks.js:301](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:301), run by `readCourse` (arm `attendanceByStudentArm`). Bound: `courseId`. Source template, verbatim:

```sql
function attendanceByStudentArm(courseId) {
  return {
    kind: "attendanceByStudent",
    columns: [["la.enrollement_id", "enrollement_id"], ["COUNT(*)", "marked"], [PRESENT_SQL, "present"]],
    from: `${ATTENDANCE_FROM.trim()}
        GROUP BY la.enrollement_id`,
    values: [courseId],
  };
}
```
[Src/HelperFunctions/TeachingHome/courseMarks.js:261](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:261), run by `readCourse` (arm `submissionsArm`). Bound: `courseId`. Source template, verbatim:

```sql
function submissionsArm(courseId, subIds = null, { enrollmentId = null } = {}) {
  const everyItem = subIds === null;
  const oneStudent = enrollmentId !== null && enrollmentId !== undefined;
  const items = everyItem ? "" : "sub.sub_component_id IN (?) AND ";
  return {
    kind: "submissions",
    columns: [["sub.enrollment_id", "enrollment_id"], ["sub.sub_component_id", "sub_component_id"], ["sub.submission_state", "submission_state"],
      ["sub.github_submitted_at", "github_submitted_at"], ["sub.github_repo_url", "github_repo_url"]],
    from: `FROM studentsubmissions sub
         JOIN enrollements e ON e.enrollement_id = sub.enrollment_id AND e.course_id = ? AND ${studentOfCourseSql("e")}
        WHERE ${items}sub.status <> 'inactive'${oneStudent ? " AND sub.enrollment_id = ?" : ""}`,
    values: [courseId, ...(everyItem ? [] : [subIds]), ...(oneStudent ? [enrollmentId] : [])],
  };
}
```
[Src/HelperFunctions/TeachingHome/courseMarks.js:148](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:148), run by `readCourse` (arm `rosterArm`). Bound: `courseId`. Source template, verbatim:

```sql
function rosterArm(courseId, { obe = false } = {}) {
  return {
    kind: "roster",
    columns: [["e.enrollement_id", "enrollement_id"], ["s.reg_num", "reg_num"], ["u.first_name", "first_name"], ["u.last_name", "last_name"],
      ...(obe ? OBE_ROSTER_COLUMNS : [])],
    from: `${ROSTER_JOINS}
        WHERE e.course_id = ? AND ${studentOfCourseSql("e")}`,
    values: [courseId],
    orderSql: ROSTER_ORDER_SQL,
  };
}
```
[Src/HelperFunctions/TeachingHome/courseMarks.js:216](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:216), run by `readCourse` (arm `courseMarksArm`). Bound: `courseId`. Source template, verbatim:

```sql
function courseMarksArm(courseId) {
  return {
    kind: "marks",
    columns: [["m.sub_component_mark_id", "sub_component_mark_id"], ["m.sub_component_id", "sub_component_id"], ["m.enrollment_id", "enrollment_id"],
      ["m.obtained_marks", "obtained_marks"], ["m.out_of_marks", "out_of_marks"], ["m.rubric_result", "rubric_result"], ["m.excluded", "excluded"],
      ["m.absent", "absent"], ["m.updated_at", "updated_at"]],
    from: `FROM subcomponentmarks m
        WHERE m.status = 'active'
          AND m.sub_component_id IN (SELECT sc.sub_component_id FROM subcomponents sc
                                       JOIN classcomponent cc ON cc.component_id = sc.component_id
                                      WHERE cc.course_id = ?)`,
    values: [courseId],
  };
}
```
[Src/HelperFunctions/TeachingHome/courseMarks.js:290](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:290), run by fragment of the attendance arm. Bound: `courseId`. Source template, verbatim:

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
[Src/HelperFunctions/TeachingHome/courseMarks.js:298](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:298), run by fragment of the attendance arm; the line before is `PRESENT_SQL`. Bound: none. Source template, verbatim:

```sql
const PRESENT_SQL = "SUM(CASE WHEN la.is_present = 1 THEN 1 ELSE 0 END)";

/** Per enrolment: marked / present (no order: read into a map). */
```
[Src/HelperFunctions/TeachingHome/courseMarks.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:130), run by fragment of the roster arm. Bound: none. Source template, verbatim:

```sql
const ROSTER_JOINS = `FROM enrollements e
         LEFT JOIN studentsemesters ss ON ss.student_semester_id = e.student_semester_id AND ss.status <> 'inactive'
         LEFT JOIN students s ON s.student_user_id = ss.student_user_id
         LEFT JOIN user_roles_designations_department urdd
                ON urdd.user_role_designation_department_id = s.urdd_id AND urdd.status <> 'inactive'
         LEFT JOIN users u ON u.user_id = urdd.user_id AND u.status <> 'inactive'`;
/** The marks sheet roster's order: by reg no (none last), then enrolment. */
const ROSTER_ORDER_SQL = "s.reg_num IS NULL, s.reg_num, e.enrollement_id";
```
[Src/HelperFunctions/TeachingHome/courseMarks.js:139](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:139), run by extra roster columns (`obe: true`). Bound: none. Source template, verbatim:

```sql
const OBE_ROSTER_COLUMNS = [
  ["e.course_id", "course_id"], ["e.status", "enrolment_status"], ["e.group_name", "group_name"], ["e.grade", "grade"],
  ["e.enrolled_date", "enrolled_date"], ["e.use_in_obe", "use_in_obe"], ["s.student_user_id", "student_user_id"], ["s.urdd_id", "urdd_id"],
  ["s.batch", "batch"], ["s.program_id", "program_id"], ["NULLIF(TRIM(CONCAT_WS(' ', u.first_name, u.last_name)), '')", "name"],
  [`CASE WHEN ss.student_semester_id IS NOT NULL AND s.student_user_id IS NOT NULL AND s.status != 'inactive'
                  AND urdd.user_role_designation_department_id IS NOT NULL AND u.user_id IS NOT NULL THEN 1 ELSE 0 END`, "in_obe_roster"],
  ["ROW_NUMBER() OVER (ORDER BY s.reg_num, e.enrollement_id)", "obe_o"],
];
```
[Src/HelperFunctions/Student/courseStudents.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/courseStudents.js:50), run by fragment `studentOfCourseSql` used by arms. Bound: none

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
[Src/HelperFunctions/Attendance/lectureRoster.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Attendance/lectureRoster.js:40), run by fragment `lectureSql`. Bound: none

```sql
LOWER(${cc}.component_name) LIKE '%lecture%'
```
### S-3 CLO text

[Src/HelperFunctions/TeachingHome/teachingClo.js:307](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:307), run by `loadCloMeta`, only for CLO ids missing from the carried rows. Bound: CLO ids

```sql
SELECT cloid, clonum, description, clodomain_name FROM clo WHERE cloid IN (?) AND status = 'active'
```
### S-4 lecture rows

[Src/HelperFunctions/TeachingHome/courseMarks.js:336](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:336), run by `loadLectureRows`. Bound: `enrollmentId`, lecture ids

```sql
SELECT la.sub_component_id, la.is_present, la.date
         FROM lecturesattendance la
        WHERE la.enrollement_id = ? AND la.sub_component_id IN (?) AND la.status = 'active'
```
### S-E1 to S-E7: OBE evidence loaders

[Src/HelperFunctions/Schema/hasColumn.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:48), run by `probeColumn`, when the (table, column) pair is not cached. Bound: `obe_policies`, `obe_policy_id`

```sql
SELECT 1 AS present
         FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?
        LIMIT 1
```
[Src/HelperFunctions/Obe/load/course.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:43), run by `courseInfo`. `${CLO_JSON(...)}` is the next fragment; the policy sub-select is included only when `obe_policies` exists. `courseInfo` appends `WHERE c.course_id = ? LIMIT 1`. Bound: `courseId`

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
[Src/HelperFunctions/Obe/load/course.js:41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:41), run by fragment of S-E2. Bound: none

```sql
JSON_OBJECT('o', ${linkId}, 'cloid', ${alias}.cloid, 'clonum', cl.clonum, 'clodomain_name', cl.clodomain_name,
                 'description', cl.description, 'clo_status', cl.status)
```
[Src/HelperFunctions/Obe/load/policyStore.js:60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:60), run by `departmentOfProgram`, fallback only. Bound: `programId`

```sql
SELECT department_id FROM programs WHERE program_id = ? LIMIT 1
```
[Src/HelperFunctions/Obe/load/policyStore.js:68](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:68), run by `departmentPolicyRows`, fallback only (`${COLUMNS}` = the `obe_policies` column list). Bound: `departmentId`

```sql
SELECT ${COLUMNS} FROM obe_policies WHERE department_id = ? AND status = 'active'
```
[Src/HelperFunctions/Obe/load/marks.js:83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:83), run by `gradedFor` (`withQuestions` true for evidence). Pieces in `${...}`: `CLO_TAGS_SQL` and `gradedComponentSql` below. Bound: course ids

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
[Src/HelperFunctions/Obe/load/marks.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:64), run by fragment of S-E4. Bound: none

```sql
(SELECT GROUP_CONCAT(qc.cloid ORDER BY qc.question_clo_id SEPARATOR ',')
            FROM question_clos qc WHERE qc.question_id = ${alias}.question_id AND qc.status = 'active')
```
[Src/HelperFunctions/ComponentTypes/componentTypes.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/ComponentTypes/componentTypes.js:147), run by fragment of S-E4 (`values` = `'graded','quiz','assignment','lab','mid','final','project','viva','presentation'`). Bound: none

```sql
LOWER(TRIM(${alias}.component_type)) IN (${values})
```
[Src/HelperFunctions/Obe/load/outcomes.js:108](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:108), run by `closById`, only for foreign CLO ids. Bound: CLO ids (`${ph(ids)}`)

```sql
SELECT cloid, clonum, clodomain_name, description, status AS clo_status FROM clo WHERE cloid IN (${ph(ids)})
```
[Src/HelperFunctions/Obe/load/course.js:208](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:208), run by `roster`; it appends the `WHERE` below. Bound: none

```sql

  SELECT e.enrollement_id, e.course_id, e.status AS enrolment_status, e.group_name, e.grade, e.enrolled_date, e.use_in_obe,
         st.student_user_id, st.urdd_id, st.reg_num, st.batch, st.program_id,
         NULLIF(TRIM(CONCAT_WS(' ', u.first_name, u.last_name)), '') AS name
    FROM enrollements e
    JOIN studentsemesters ss ON ss.student_semester_id = e.student_semester_id AND ss.status != 'inactive'
    JOIN students st ON st.student_user_id = ss.student_user_id AND st.status != 'inactive'
    JOIN user_roles_designations_department urdd
      ON urdd.user_role_designation_department_id = st.urdd_id AND urdd.status != 'inactive'
    JOIN users u ON u.user_id = urdd.user_id AND u.status != 'inactive'
```
[Src/HelperFunctions/Obe/load/course.js:223](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:223), run by `roster` (`includeWithdrawn` false here: `e.status = 'active'`). Bound: `courseId`. Source template, verbatim:

```sql
      WHERE e.course_id = ? AND ${includeWithdrawn ? keptEnrolmentSql("e") : "e.status = 'active'"}
      ORDER BY st.reg_num, e.enrollement_id`,
```
[Src/HelperFunctions/Obe/load/marks.js:158](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:158), run by `marksFor`; the arms present depend on whether there are activity ids / question ids, joined with `UNION ALL`. Bound: activity ids, then question ids. Source template, verbatim:

```sql
  if (aIds.length) {
    arms.push(`SELECT 'a' AS kind, sub_component_mark_id AS row_id, sub_component_id, enrollment_id, NULL AS question_id, obtained_marks, out_of_marks,
            rubric_result, excluded, absent, updated_at
       FROM subcomponentmarks
      WHERE status = 'active' AND sub_component_id IN (${ph(aIds)})`);
    params.push(...aIds);
  }
  if (qIds.length) {
    arms.push(`SELECT 'q' AS kind, qe.question_evaluation_id AS row_id, NULL AS sub_component_id, qe.enrollement_id AS enrollment_id, qe.question_id, qe.obtained_marks, NULL AS out_of_marks,
            NULL AS rubric_result, NULL AS excluded, NULL AS absent, NULL AS updated_at
       FROM questionevaluations qe
      WHERE qe.status = 'active' AND qe.question_id IN (${ph(qIds)})
        AND ${latestEvaluationFilter("qe")}`);
    params.push(...qIds);
  }
  const rows = rowsOf(await executeQuery(arms.join("\n     UNION ALL\n     "), params));
```
[Src/HelperFunctions/Evaluations/questionEvaluationStore.js:225](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Evaluations/questionEvaluationStore.js:225), run by fragment of the question arm of S-E7. Bound: none

```sql
${alias}.question_evaluation_id = (
      SELECT MAX(latest_qe.question_evaluation_id)
        FROM questionevaluations latest_qe
       WHERE latest_qe.enrollement_id = ${alias}.enrollement_id
         AND latest_qe.question_id = ${alias}.question_id
         AND latest_qe.status = 'active'
    )
```

**Tables read:** `user_roles_designations_department`, `roles_designations_department`, `roles`, `user_role_designation_permissions`, `permissions`, `role_assignments`, `courses`, `plannedcourses`, `semesters`, `obe_policies`, `programs`, `subcomponents`, `classcomponent`, `course_clos`, `plannedcourse_clos`, `clo`, `questions`, `question_clos`, `questionevaluations`, `subcomponentmarks`, `lecturesattendance`, `studentsubmissions`, `enrollements`, `studentsemesters`, `students`, `users`, `information_schema.COLUMNS`. **Written:** none (shared logging only).

## Response, refusals, mismatches

Success `payload.return`: `courseId, now, student{enrollmentId,regNo,name}, overall{percent,rank,of,classAvg}, attendance{present,absent,marked,rate,lectures[]}, assessments[]{subComponentId,componentId,componentName,kind,name,endTime,totalMarks,status,mark{obtained,outOf,percent,released},classAvg,classMax,submission}, components[]{componentId,name,weightage,percent,classAvg}, clos[]{cloid,label,description,percent,classAvg}`.

Refusals are HTTP 200 with `return.error` and `return.message` ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportStudent.js:19](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportStudent.js:19)): no identity, bad `course_id`, bad `enrollment_id`, role not yours, "You do not teach that course.", "That course does not exist.", "That enrolment is not a student of this course.", "Could not load the student report.". The web turns them into `ApiError`.

Mismatches: no `clos[].met` (second request). `mark.obtained` is sent to staff even when `released` is false. The CLO roster (OBE) and the report roster use different joins (S-E6 / roster arm), so their student sets can differ (inferred, not verified on data).

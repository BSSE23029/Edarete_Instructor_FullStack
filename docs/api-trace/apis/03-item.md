# GET /api/teaching/item

One assessment of one course, student by student. Called only by the Item screen. The server object accepts GET only.

Shared middleware: [00-request-lifecycle.md](../00-request-lifecycle.md). Static reading of Edarete_Node `b8306b5e`; nothing was run.

## 1. Web side

- `ItemScreen` [ItemScreen.js:98](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:98) -> `useApi` [useApi.js:24](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useApi.js:24) -> `callApi` [index.js:235](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:235) -> `send` [client.js:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:144). No store function of its own.
- Query: `course_id`, `sub_component_id`, plus the acting URDD. No `view`.
- Read: `item`, `summary` [ItemScreen.js:128](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:128), `students[]` [ItemScreen.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:130) (`mark.obtained`, `submission.state` [ItemScreen.js:164](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:164)), `item.name`, `componentId`, `kind`, `graded`, `totalMarks`, `status`, `startTime`, `endTime`.

## 2. API object

`global.TeachingItem_object` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingItem.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingItem.js:56).

- features: parameters yes, pagination no. encryption `platformEncryption` + `accessToken`. access token required.
- `requestMethod: "GET"`, `permission: null`.
- Params, all `req.query`, all `required: false` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingItem.js:71](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingItem.js:71): `course_id` (number), `sub_component_id` (number), `view` (string). The handler enforces the two ids itself.
- preProcess: none. queryPayload `""`. postProcess: `teachingItem`.

## 3. Execution order

1. `teachingItem(req, decryptedPayload)` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingItem.js:33](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingItem.js:33). Returns `{return, total_count, message}`; refusals are `fail(message)` [Src/HelperFunctions/TeachingHome/teachingAccess.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:73) (HTTP 200). Any exception's message is returned to the client.
2. `claimedUrdd` [Src/HelperFunctions/TeachingHome/teachingAccess.js:26](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:26) -> the URDD or `null`.
3. `coerceCourseId` [Src/HelperFunctions/Authz/courseReadAccess.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseReadAccess.js:50) on `course_id` and `sub_component_id`.
4. `tokenUserId` [Src/HelperFunctions/TeachingHome/teachingAccess.js:20](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:20).
5. `callerOwnsUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147) -> `ownershipVerified` [Src/HelperFunctions/Authz/urddOwnership.js:133](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133) (-> `getActingUrdd` [Services/Middlewares/PermissionCheck/actionPerformer.js:134](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/PermissionCheck/actionPerformer.js:134)), else `urddBelongsToUser` [Src/HelperFunctions/Authz/urddOwnership.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58) -> `lookupUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38) (Q1). Not owned -> `That role does not belong to you.`
6. `runsCourse({urdd, userId, courseId})` [Src/HelperFunctions/TeachingHome/teachingAccess.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:32): `courseIdsForUrdd` [Src/HelperFunctions/Authz/staffCourses.js:153](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:153) -> `staffSourceRows` [Src/HelperFunctions/Authz/staffCourses.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:95) (Q2) -> `courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147) -> `scopeCourseIds` [Src/HelperFunctions/Authz/staffCourses.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:58) -> `parseScope` [Src/HelperFunctions/CourseStaff/courseStaff.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:130); if the course is not there, `isSuperAdmin` [Src/HelperFunctions/Authz/superAdmin.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:64) (Q3). False -> `You do not teach that course.`
7. `buildItem(courseId, subId, {view})` [Src/HelperFunctions/TeachingHome/teachingItem.js:230](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingItem.js:230):
   1. `unionRead([courseHeadArm, itemArm])`: `courseHeadArm` [Src/HelperFunctions/TeachingHome/courseMarks.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:48), `itemArm` [Src/HelperFunctions/TeachingHome/teachingItem.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingItem.js:66), `unionRead` [Src/HelperFunctions/Schema/unionRead.js:126](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/unionRead.js:126) (Q4). `courseHeadFrom` [Src/HelperFunctions/TeachingHome/courseMarks.js:57](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:57). Inactive or missing course -> `That course does not exist.`; no item -> `That item isn't part of this course.`
   2. `shapeItem(sc, now)` [Src/HelperFunctions/TeachingHome/teachingItem.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingItem.js:152) -> `buildAssessment` [Src/HelperFunctions/Student/assessmentAnalytics.js:121](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:121), `statusOf` [Src/HelperFunctions/Student/assessmentAnalytics.js:298](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:298) (`missed` becomes `closed`), `linkOfConfig` [Src/HelperFunctions/SubcomponentLink.js:62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentLink.js:62).
   3. `view === "summary"` (not used by the web): `loadStudents` [Src/HelperFunctions/TeachingHome/teachingItem.js:121](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingItem.js:121) (Q5 without OBE columns), `shapeStudent`, returns marks only.
   4. Otherwise, started together with `early` [Src/HelperFunctions/Obe/load/parallel.js:28](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/parallel.js:28): `loadStudents(..., {obe:true})` [Src/HelperFunctions/TeachingHome/teachingItem.js:121](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingItem.js:121) (Q5) -> `studentsArm` [Src/HelperFunctions/TeachingHome/teachingItem.js:93](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingItem.js:93), `latestMarkFilter` [Src/HelperFunctions/Marks/latestMark.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marks/latestMark.js:34), `studentOfCourseSql` [Src/HelperFunctions/Student/courseStudents.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/courseStudents.js:48); `courseInfo(courseId)` [Src/HelperFunctions/Obe/load/course.js:75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:75); `gradedFor([courseId], {withQuestions:true})` [Src/HelperFunctions/Obe/load/marks.js:77](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:77).
   5. `loadStudentClos` [Src/HelperFunctions/TeachingHome/teachingItem.js:131](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingItem.js:131) (below), awaited with the roster by `inOrder` [Src/HelperFunctions/Obe/load/parallel.js:15](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/parallel.js:15).
   6. `shapeStudent(sc, kind, row, clos)` [Src/HelperFunctions/TeachingHome/teachingItem.js:176](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingItem.js:176) per row -> `buildAssessment`, `num` [Src/HelperFunctions/Student/assessmentAnalytics.js:21](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:21), `parseRubricResult` [Src/HelperFunctions/Student/assessmentAnalytics.js:76](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:76), `isReleased` [Src/HelperFunctions/Student/assessmentAnalytics.js:67](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:67) -> `hasGradingResult` [Src/HelperFunctions/Marking/sheetStore.js:189](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetStore.js:189).
   7. `pageItem(item)` [Src/HelperFunctions/TeachingHome/teachingItem.js:216](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingItem.js:216) keeps only `graded, totalMarks, startTime, endTime, allowLate, lateUntil, status`.

`buildAssessment` also calls `kindOf` [Src/HelperFunctions/Student/assessmentAnalytics.js:42](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:42), `parseLateConfig` [Src/HelperFunctions/Github/lateSubmission.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/lateSubmission.js:95), `rankAmong` [Src/HelperFunctions/Student/assessmentAnalytics.js:104](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:104), `weightageOut` [Src/HelperFunctions/Weightage/itemWeightage.js:183](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Weightage/itemWeightage.js:183), `parseBestPolicy` [Src/HelperFunctions/ComponentTypes/bestPolicy.js:24](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/ComponentTypes/bestPolicy.js:24). `linkOfConfig` calls `parseConfig` [Src/HelperFunctions/SubcomponentConfigPreserve.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentConfigPreserve.js:66), `readConfigSettings` [Src/HelperFunctions/SubcomponentConfigPreserve.js:81](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentConfigPreserve.js:81), `webLinkOrNull` [Src/HelperFunctions/SubcomponentLink.js:26](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentLink.js:26).

### The CLO chain (`students[].clos`), full view only

8. `loadStudentClos` -> `loadEvidence(courseId, [subId], pre)` [Src/HelperFunctions/TeachingHome/teachingClo.js:259](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:259) -> `courseEvidence` [Src/HelperFunctions/TeachingHome/teachingClo.js:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:144):
   1. `OC.courseInfo` (the promise from step 4): `hasPolicyTable` [Src/HelperFunctions/Obe/load/policyStore.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:31) -> `hasColumn` [Src/HelperFunctions/Schema/hasColumn.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:29) (Q6), Q7, `shapeInfo` [Src/HelperFunctions/Obe/load/course.js:106](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:106) / `attachCarried` [Src/HelperFunctions/Obe/load/course.js:94](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:94). Throws `COURSE_NOT_FOUND`.
   2. `storedOptionsForCourse(course, "CLO")` [Src/HelperFunctions/Obe/load/policyStore.js:134](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:134): uses the carried policy rows (`byType` [Src/HelperFunctions/Obe/load/policyStore.js:123](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:123), `storedFromRows` [Src/HelperFunctions/Obe/load/policyStore.js:116](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:116)); without them `storedOptions` [Src/HelperFunctions/Obe/load/policyStore.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:111) -> `programPolicyRows` -> `departmentOfProgram` [Src/HelperFunctions/Obe/load/policyStore.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:58) / `departmentPolicyRows` [Src/HelperFunctions/Obe/load/policyStore.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:65) (Q8, Q9; only when `obe_policies` is absent, in which case they return `{}`). Merged over `POLICY.clo`.
   3. `courseClos(course)` [Src/HelperFunctions/Obe/load/outcomes.js:69](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:69) -> `closFromRows` (course CLOs, else `courses.cloid`, else planned course CLOs).
   4. `evidenceStructure` [Src/HelperFunctions/Obe/load/evidence.js:33](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:33) -> `evidenceStructures` [Src/HelperFunctions/Obe/load/evidence.js:49](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:49): awaits `gradedFor` [Src/HelperFunctions/Obe/load/marks.js:77](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:77) (Q10; `gradedComponentSql` [Src/HelperFunctions/ComponentTypes/componentTypes.js:145](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/ComponentTypes/componentTypes.js:145), `mapComponent` [Src/HelperFunctions/Obe/load/marks.js:28](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:28), `mapActivity` [Src/HelperFunctions/Obe/load/marks.js:39](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:39)), `cloMapFrom` [Src/HelperFunctions/Obe/load/outcomes.js:136](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:136), `closById` [Src/HelperFunctions/Obe/load/outcomes.js:104](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:104) for tags outside the course's CLO list (Q11), `buildStructure` [Src/HelperFunctions/Obe/load/evidence.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:64) -> `questionObeWeight` [Src/HelperFunctions/Obe/load/shape.js:77](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:77), `questionInObe` [Src/HelperFunctions/Obe/load/shape.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:95), `courseItemWeightages` [Src/HelperFunctions/Weightage/itemWeightage.js:103](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Weightage/itemWeightage.js:103), `countsByClo` [Src/HelperFunctions/Obe/load/evidence.js:193](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:193), `notInObeWarnings` [Src/HelperFunctions/Obe/load/evidence.js:181](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:181).
   5. `roster`: the promise built from step 4's rows with `obeRosterFrom` [Src/HelperFunctions/TeachingHome/courseMarks.js:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseMarks.js:167) -> `mapStudent` [Src/HelperFunctions/Obe/load/course.js:183](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:183) -> `obeExclusion` [Src/HelperFunctions/Enrollment/enrollmentState.js:67](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Enrollment/enrollmentState.js:67).
   6. `evidenceMarks` [Src/HelperFunctions/Obe/load/evidence.js:249](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:249) -> `marksFor(activityIds, questionIds)` [Src/HelperFunctions/Obe/load/marks.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:152) (Q12) -> `latestEvaluationFilter` [Src/HelperFunctions/Evaluations/questionEvaluationStore.js:224](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Evaluations/questionEvaluationStore.js:224), `marksIndex` [Src/HelperFunctions/Obe/load/marks.js:132](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:132) -> `dedupeLatest` [Src/HelperFunctions/Obe/load/shape.js:142](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:142).
   7. `evidenceScores` [Src/HelperFunctions/Obe/load/evidence.js:244](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:244) -> `scoreItems` [Src/HelperFunctions/Obe/load/evidence.js:259](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:259) -> `visible` [Src/HelperFunctions/Obe/load/marks.js:235](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:235), `toMark` [Src/HelperFunctions/Obe/calc/numbers.js:33](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/numbers.js:33), `activityScore` [Src/HelperFunctions/Obe/load/marks.js:240](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:240), `duplicateWarning` [Src/HelperFunctions/Obe/load/marks.js:274](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:274), `overMaxWarning` [Src/HelperFunctions/Obe/load/marks.js:255](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:255) (warnings are not used here).
9. `evidenceRows` [Src/HelperFunctions/TeachingHome/teachingClo.js:218](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:218) -> `itemWeight` [Src/HelperFunctions/Obe/calc/cloAttainment.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/cloAttainment.js:50): per (activity, CLO, student) sums.
10. Back in `loadStudentClos`: `cloMetaFor` [Src/HelperFunctions/TeachingHome/teachingClo.js:283](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:283) (CLO labels from the course row; `loadCloMeta` [Src/HelperFunctions/TeachingHome/teachingClo.js:303](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:303), Q13, for ids not found), `ratioPercent` [Src/HelperFunctions/TeachingHome/teachingClo.js:68](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:68), `cloOrder` [Src/HelperFunctions/TeachingHome/teachingClo.js:76](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:76).

Read only: no writes, emails, files or sockets.

## 4. SQL

### Q1. [Src/HelperFunctions/Authz/urddOwnership.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:40), `lookupUrdd`, only if the URDD was not already verified. Bound: `[urdd]`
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

### Q2. [Src/HelperFunctions/Authz/staffCourses.js:87](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:87), `STAFF_SOURCE_SQL`, `runsCourse`. Bound: `[urdd, urdd]`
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

### Q3. [Src/HelperFunctions/Authz/superAdmin.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:31), `isSuperAdmin`, only if Q2 lacks the course. Bound: `["super_admin_access", urdd, userId]`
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

### Q4. Course head and item, one `UNION ALL`, [Src/HelperFunctions/TeachingHome/teachingItem.js:234](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingItem.js:234). Bound: head `[courseId]`, item `[subId, courseId]`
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

```js
function courseHeadArm(courseId) {
  return {
    kind: "head",
    columns: [["NOW()", "now"], ["EXISTS (SELECT 1 FROM courses WHERE course_id = ? AND status = 'active')", "active"]],
    from: "FROM DUAL",
    values: [courseId],
  };
}
```

```js
function itemArm(courseId, subId) {
  return {
    kind: "item",
    columns: [
      ["sc.sub_component_id", "sub_component_id"], ["sc.sub_component_num", "sub_component_num"], ["sc.total_marks", "total_marks"],
      ["sc.start_time", "start_time"], ["sc.end_time", "end_time"], ["sc.config", "config"],
      ["sc.github_template_repo_url", "github_template_repo_url"], ["sc.weightage", "item_weightage"],
      ["cc.component_id", "component_id"], ["cc.component_name", "component_name"], ["cc.component_type", "component_type"],
      ["cc.weightage", "weightage"], ["cc.course_id", "course_id"],
    ],
    from: `FROM subcomponents sc
         JOIN classcomponent cc ON cc.component_id = sc.component_id AND cc.status = 'active'
        WHERE sc.sub_component_id = ? AND cc.course_id = ? AND sc.status = 'active'`,
    values: [subId, courseId],
  };
}
```

### Q5. [Src/HelperFunctions/TeachingHome/teachingItem.js:93](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingItem.js:93), `loadStudents`. Rendered as `SELECT <columns> <from> ORDER BY <orderSql>` by `armSql`. Bound: `[subId, subId, courseId]`
```js
function studentsArm(courseId, subId, { obe = false } = {}) {
  return {
    kind: "students",
    columns: [
      ["e.enrollement_id", "enrollement_id"], ["s.reg_num", "reg_num"], ["u.first_name", "first_name"], ["u.last_name", "last_name"], ["u.email", "email"],
      ["sub.submission_state", "submission_state"], ["sub.github_submitted_at", "github_submitted_at"], ["sub.github_repo_url", "github_repo_url"],
      ["m.sub_component_mark_id", "sub_component_mark_id"], ["m.obtained_marks", "obtained_marks"], ["m.out_of_marks", "out_of_marks"],
      ["m.rubric_result", "rubric_result"], ["m.excluded", "excluded"],
      ...(obe ? KM.OBE_ROSTER_COLUMNS : []),
    ],
    from: `${KM.ROSTER_JOINS}
         LEFT JOIN studentsubmissions sub
                ON sub.enrollment_id = e.enrollement_id AND sub.sub_component_id = ? AND sub.status <> 'inactive'
         -- The student's latest marks row (Marks/latestMark.js).
         LEFT JOIN subcomponentmarks m
                ON m.enrollment_id = e.enrollement_id AND m.sub_component_id = ? AND m.status = 'active'
               AND ${latestMarkFilter("m")}
        WHERE e.course_id = ? AND ${studentOfCourseSql("e")}`,
    values: [subId, subId, courseId],
    orderSql: KM.ROSTER_ORDER_SQL,
  };
}
```

`KM.ROSTER_JOINS` and `ROSTER_ORDER_SQL`:
```js
const ROSTER_JOINS = `FROM enrollements e
         LEFT JOIN studentsemesters ss ON ss.student_semester_id = e.student_semester_id AND ss.status <> 'inactive'
         LEFT JOIN students s ON s.student_user_id = ss.student_user_id
         LEFT JOIN user_roles_designations_department urdd
                ON urdd.user_role_designation_department_id = s.urdd_id AND urdd.status <> 'inactive'
         LEFT JOIN users u ON u.user_id = urdd.user_id AND u.status <> 'inactive'`;
/** The marks sheet roster's order: by reg no (none last), then enrolment. */
const ROSTER_ORDER_SQL = "s.reg_num IS NULL, s.reg_num, e.enrollement_id";
```

`KM.OBE_ROSTER_COLUMNS` (full view):
```js
const OBE_ROSTER_COLUMNS = [
  ["e.course_id", "course_id"], ["e.status", "enrolment_status"], ["e.group_name", "group_name"], ["e.grade", "grade"],
  ["e.enrolled_date", "enrolled_date"], ["e.use_in_obe", "use_in_obe"], ["s.student_user_id", "student_user_id"], ["s.urdd_id", "urdd_id"],
  ["s.batch", "batch"], ["s.program_id", "program_id"], ["NULLIF(TRIM(CONCAT_WS(' ', u.first_name, u.last_name)), '')", "name"],
  [`CASE WHEN ss.student_semester_id IS NOT NULL AND s.student_user_id IS NOT NULL AND s.status != 'inactive'
                  AND urdd.user_role_designation_department_id IS NOT NULL AND u.user_id IS NOT NULL THEN 1 ELSE 0 END`, "in_obe_roster"],
  ["ROW_NUMBER() OVER (ORDER BY s.reg_num, e.enrollement_id)", "obe_o"],
];

function rosterArm(courseId, { obe = false } = {}) {
  return {
```

`latestMarkFilter("m")`:
```js
function latestMarkFilter(alias = "scm") {
  return `${alias}.sub_component_mark_id = (
      SELECT latest_scm.sub_component_mark_id
        FROM subcomponentmarks latest_scm
       WHERE latest_scm.sub_component_id = ${alias}.sub_component_id
         AND latest_scm.enrollment_id = ${alias}.enrollment_id
         AND latest_scm.status = 'active'
       ORDER BY latest_scm.updated_at DESC, latest_scm.sub_component_mark_id DESC
       LIMIT 1
    )`;
}
```

`studentOfCourseSql("e")`:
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

### Q6. [Src/HelperFunctions/Schema/hasColumn.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:48), `hasColumn("obe_policies","obe_policy_id")`, cached. Bound: `[table, column]`
```sql
SELECT 1 AS present
         FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?
        LIMIT 1
```

### Q7. [Src/HelperFunctions/Obe/load/course.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:43), `courseInfo`. Bound: `[courseId]`. The `WHERE ... LIMIT 1` is appended at [Src/HelperFunctions/Obe/load/course.js:76](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:76); the `policy_json` part only when Q6 found the table
```js
const CLO_JSON = (alias, linkId) => `JSON_OBJECT('o', ${linkId}, 'cloid', ${alias}.cloid, 'clonum', cl.clonum, 'clodomain_name', cl.clodomain_name,
                 'description', cl.description, 'clo_status', cl.status)`;
const COURSE_INFO_SELECT = (withPolicy) => `SELECT c.course_id, c.course_code, c.cloid, c.planned_course_id, c.status,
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
       LEFT JOIN clo lc ON lc.cloid = c.cloid`;
```

```sql
${COURSE_INFO_SELECT(await PS.hasPolicyTable())}
      WHERE c.course_id = ?
      LIMIT 1
```

### Q8. [Src/HelperFunctions/Obe/load/policyStore.js:60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:60), `departmentOfProgram`, only without carried policy rows. Bound: `[programId]`
```js
const rows = await executeQuery(`SELECT department_id FROM programs WHERE program_id = ? LIMIT 1`, [programId]);
```

### Q9. [Src/HelperFunctions/Obe/load/policyStore.js:68](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:68), `departmentPolicyRows`, same condition, and only when the table exists. Bound: `[departmentId]`
```js
const rows = await executeQuery(
  `SELECT ${COLUMNS} FROM obe_policies WHERE department_id = ? AND status = 'active'`,
  [departmentId],
);
```

### Q10. [Src/HelperFunctions/Obe/load/marks.js:83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:83), `gradedFor`. Bound: `[courseIds]`; this API passes `withQuestions: true`, so both `${withQuestions ? ...}` parts are included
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

with
```js
const CLO_TAGS_SQL = (alias) => `(SELECT GROUP_CONCAT(qc.cloid ORDER BY qc.question_clo_id SEPARATOR ',')
            FROM question_clos qc WHERE qc.question_id = ${alias}.question_id AND qc.status = 'active')`;
```
```js
function gradedComponentSql(alias = "classcomponent") {
  const values = [norm(GRADED), ...GRADED_KINDS].map((v) => `'${v}'`).join(", ");
  return `LOWER(TRIM(${alias}.component_type)) IN (${values})`;
}
```

### Q11. [Src/HelperFunctions/Obe/load/outcomes.js:108](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:108), `closById`, only for tags on CLOs the course does not list. Bound: the CLO ids
```js
const rows = await executeQuery(
  `SELECT cloid, clonum, clodomain_name, description, status AS clo_status FROM clo WHERE cloid IN (${ph(ids)})`,
  ids,
);
```

### Q12. [Src/HelperFunctions/Obe/load/marks.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:152), `marksFor`, one `UNION ALL` of the arms whose id list is not empty, only when the item has CLO-tagged questions with marks > 0. Bound: activity ids then question ids
```js
const arms = [];
const params = [];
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

`latestEvaluationFilter("qe")`:
```js
function latestEvaluationFilter(alias = "qe") {
  return `${alias}.question_evaluation_id = (
      SELECT MAX(latest_qe.question_evaluation_id)
        FROM questionevaluations latest_qe
       WHERE latest_qe.enrollement_id = ${alias}.enrollement_id
         AND latest_qe.question_id = ${alias}.question_id
         AND latest_qe.status = 'active'
    )`;
}
```

### Q13. [Src/HelperFunctions/TeachingHome/teachingClo.js:307](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:307), `loadCloMeta`, only for ids missing from the course row. Bound: `[cloIds]`
```js
return rows(
  await executeQuery(
    `SELECT cloid, clonum, description, clodomain_name FROM clo WHERE cloid IN (?) AND status = 'active'`,
    [cloIds],
  ),
);
```

### Tables read (none written)

`user_roles_designations_department`, `roles_designations_department`, `roles`, `user_role_designation_permissions`, `permissions`, `role_assignments`, `courses`, `subcomponents`, `classcomponent`, `enrollements`, `studentsemesters`, `students`, `users`, `studentsubmissions`, `subcomponentmarks`, `plannedcourses`, `semesters`, `programs`, `obe_policies`, `course_clos`, `plannedcourse_clos`, `clo`, `questions`, `question_clos`, `questionevaluations`, `information_schema.COLUMNS`.

## 5. Response, refusals, mismatches

- `{ item, students[] }`; `total_count` = number of students. Student [Src/HelperFunctions/TeachingHome/teachingItem.js:200](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingItem.js:200): `enrollmentId, regNo, name, submission{state,submittedAt,late}|null, mark{obtained,outOf,percent,released,excluded}|null, clos[{cloid,label,obtained,possible,percent}]`.
- Refusals (HTTP 200, `return.error`): `No caller identity...`, `course_id is required...`, `sub_component_id is required...`, `That role does not belong to you.`, `You do not teach that course.`, `That course does not exist.`, `That item isn't part of this course.`, or a raw exception message [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingItem.js:51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingItem.js:51).
- Mismatch: `item.name`, `componentId`, `kind` are cut by `pageItem`; the web reads all three ([ItemScreen.js:140](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:140), [ItemScreen.js:196](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:196), [ItemScreen.js:321](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:321)). The delete dialog shows `undefined`.
- Mismatch: `summary` is never sent ([ItemScreen.js:129](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:129)), so totals based on it show zero.
- The web ignores `clos`, so the whole CLO chain (step 8 to 10, Q6 to Q13) is computed and thrown away on this screen. `view=summary` skips it but returns only marks.
- `mark.obtained` is sent even when `released` is false.

# POST /api/AddSubcomponentBundle

Creates one assessment with its questions, solutions, CLO tags and topics. Used by the New assessment screen. Only POST is accepted.

Shared stages (decrypt, token, URDD ownership, permission check, parameter check, envelope) are in [00-request-lifecycle.md](../00-request-lifecycle.md). Below, only what is specific to this API. Backend is Edarete_Node at `b8306b5e`. Static reading: nothing was run.

## 1. Web side

- [NewAssessmentScreen.js:316](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:316) `create()` -> [NewAssessmentScreen.js:330](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:330) `callApi({path: PATHS.addBundle, method: 'POST'})`.
- Body from [body.js:88](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/assessment/body.js:88) `buildBody`: `courseId`, `componentId`, `subcomponent_subComponentNum/totalMarks/weightage/date/startTime/endTime/isPublic`, `questions` (JSON string from [questionWire.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/assessment/questionWire.js:97) `buildQuestions`), `githubEnabled: 'false'` and empty `github_*`, `advanced_*`, `addRubric: 'false'`.
- Reads `data.subComponentId`; a thrown error is shown on the form.

## 2. API object

`AddSubcomponentBundle_object`, [Src/Apis/ProjectSpecificApis/AddSubcomponentBundle/AddSubcomponentBundle.js:47](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/AddSubcomponentBundle/AddSubcomponentBundle.js:47).

- Config ([Src/Apis/ProjectSpecificApis/AddSubcomponentBundle/AddSubcomponentBundle.js:53-70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/AddSubcomponentBundle/AddSubcomponentBundle.js:53)): encryption on; `verification.accessToken: false` in the file, switched on at load by `requireTokenWhenPermissioned` [Src/HelperFunctions/Authz/permissionNeedsToken.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/permissionNeedsToken.js:38) (adapter [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:434](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:434)).
- `permission: "add_subcomponents"`, `courseScope: { table: "subcomponents" }`, POST only (`requestMetaData`, same file after the handler).
- `parameters.fields: []`: nothing is declared or validated by the pipeline.
- `preProcessFunction: []`, empty query; all work is in the inline `postProcessFunction` ([Src/Apis/ProjectSpecificApis/AddSubcomponentBundle/AddSubcomponentBundle.js:77](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/AddSubcomponentBundle/AddSubcomponentBundle.js:77)).

## 3. Execution order

1. `makeActorGuardPreProcess(step)` (pre-process 1, name `__edareteActorGuard`) [Src/HelperFunctions/Authz/actorGuard.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:99), added by the adapter [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371). Takes `req`, payload. Requires a numeric `actionPerformerURDD`, resolves the token user (`tokenUserId` [Src/HelperFunctions/Authz/actorGuard.js:41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:41)), pins the checked URDD onto payload, query and body. Returns null; refuses 403 `E41` via `refuse` [Src/HelperFunctions/Authz/actorGuard.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:34).
   - `permissionFor` [Src/HelperFunctions/CourseScope/courseScope.js:348](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:348) and `operationFor` [Src/HelperFunctions/CourseScope/courseScope.js:339](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:339) pick the permission name for this method. `readMode("URDD_IDENTITY")` [Src/HelperFunctions/Authz/urddOwnership.js:86](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:86) (default `enforce`).
   - `callerOwnsUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147) -> `ownershipVerified` [Src/HelperFunctions/Authz/urddOwnership.js:133](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133); no read if the pipeline already proved it, else `urddBelongsToUser` [Src/HelperFunctions/Authz/urddOwnership.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58) -> `lookupUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38). If it fails: `classifyUrddForUser` [Src/HelperFunctions/Authz/urddOwnership.js:117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:117) -> `ownerOfUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:97), and for a stale own role `urddForUser` [Src/HelperFunctions/Authz/actingUrdd.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44) substitutes another of the caller's roles.
   - `frameworkVerified` [Src/HelperFunctions/Authz/actorGuard.js:93](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:93), else `holdsPermission` [Src/HelperFunctions/Authz/actorGuard.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:64).
2. `makeCourseScopePreProcess(step)` (pre-process 2) [Src/HelperFunctions/CourseScope/courseScope.js:361](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:361). The request has no `id`, so only a `courseId` named in the body is checked. `componentId` is not checked here.
   - `grantScopePart` [Src/HelperFunctions/CourseScope/courseScope.js:127](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:127) / `scopeNames` [Src/HelperFunctions/CourseScope/courseScope.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:101), then `resolveGrantScope` [Src/HelperFunctions/CourseScope/courseScope.js:139](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:139): reads grants and attachments, `parseScopeCell` [Src/HelperFunctions/CourseScope/courseScope.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:65), `courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147) (-> `scopeCourseIds` [Src/HelperFunctions/Authz/staffCourses.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:58) -> `parseScope` [Src/HelperFunctions/CourseStaff/courseStaff.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:130)). A teaching role attached to nothing is scoped to no course (`isCourseScopedPermission` [Src/HelperFunctions/CourseScope/courseScope.js:53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:53), `roleForUrdd` [Src/HelperFunctions/CourseScope/courseScope.js:80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:80), `courseGroupsForRole` [Src/HelperFunctions/Authz/courseRoleGrants.js:143](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:143)). Sets `permission_scope`, clears `permission_results`.
   - `courseScopeGuard` [Src/HelperFunctions/Authz/courseScopeGuard.js:204](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:204): `guardMode` [Src/HelperFunctions/Authz/courseScopeGuard.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:56), `scopedCourseIds` [Src/HelperFunctions/Authz/courseScopeGuard.js:83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:83), `excludedCourseIds` [Src/HelperFunctions/Authz/courseScopeGuard.js:113](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:113), `directlyNamedCourseIds` [Src/HelperFunctions/Authz/courseScopeGuard.js:122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:122) (`courseId`, `course_id`, `courses_courseId`, `CourseId`), `targetRowId` [Src/HelperFunctions/Authz/courseScopeGuard.js:159](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:159), `targetTable` [Src/HelperFunctions/Authz/courseScopeGuard.js:142](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:142), `coursesForRow` [Src/HelperFunctions/Authz/courseScopeGuard.js:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:167). An unscoped caller returns early. Throws `SSC: E41` "this permission does not cover that course", answered 403.
3. `queryResolver`: empty `queryPayload`, no SQL.
4. Adapter post-process wrapper [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349): `restoreEscapedValues` (imported [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:40)), runs the handler, on a throw `answerSscError` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56), then `installEnvelope` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124) merges the handler result into the payload and `stripSecrets` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111) removes password keys.
5. Inline handler [Src/Apis/ProjectSpecificApis/AddSubcomponentBundle/AddSubcomponentBundle.js:77](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/AddSubcomponentBundle/AddSubcomponentBundle.js:77): merges `req.body` and the payload, `projectDB()`, `releaseOnce` [Src/HelperFunctions/Db/releaseOnce.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Db/releaseOnce.js:29), `START TRANSACTION`.
6. `createSubcomponentBundle(conn, payload)` [Src/HelperFunctions/SubcomponentBundleCreation.js:957](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:957). Returns `{componentId, subComponentId, questionCount, questions[], attendanceRows?}`; validation errors carry `isValidation` and `field` (`validationError` [Src/HelperFunctions/SubcomponentBundleCreation.js:102](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:102)).
   - `assertUrdd(actionPerformerURDD or createdBy)` [Src/HelperFunctions/Authz/actingUrdd.js:138](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:138) -> `lookupUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38).
   - `componentId` required; `componentKind` [Src/HelperFunctions/SubcomponentBundleCreation.js:1059](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:1059) (`kindOf` [Src/HelperFunctions/Student/assessmentAnalytics.js:42](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:42)): must be an active component.
   - `parseQuestions` [Src/HelperFunctions/SubcomponentBundleCreation.js:940](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:940): a graded component needs at least one question.
   - `readActivityCloIds` [Src/HelperFunctions/SubcomponentBundleCreation.js:127](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:127) (-> `parseArray` [Src/HelperFunctions/SubcomponentBundleCreation.js:78](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:78)): an activity-level CLO is refused here.
   - `assertComponentClos` [Src/HelperFunctions/SubcomponentBundleCreation.js:162](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:162): `componentCloIds` [Src/HelperFunctions/CourseOutline/componentClos.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/componentClos.js:48) -> `hasColumn` [Src/HelperFunctions/Schema/hasColumn.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:29), `componentTicks` [Src/HelperFunctions/CourseOutline/componentClos.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/componentClos.js:31); if the outline ticks CLOs for the component: `deriveCourseId` [Src/HelperFunctions/SubcomponentBundleCreation.js:252](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:252), `courseInfo` [Src/HelperFunctions/Obe/load/course.js:75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:75), `courseClos` [Src/HelperFunctions/Obe/load/outcomes.js:69](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:69); each question's `cloid` (`toCloIds` [Src/HelperFunctions/SubcomponentBundleCreation.js:94](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:94)) must be among them.
   - `readSentLink` [Src/HelperFunctions/SubcomponentLink.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentLink.js:48); `readSentDesign` [Src/HelperFunctions/SubcomponentDocument/itemDesign.js:62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentDocument/itemDesign.js:62). If a design is sent: `designViewer` [Src/HelperFunctions/SubcomponentDocument/designAccess.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentDocument/designAccess.js:34) and `designProblem` [Src/HelperFunctions/SubcomponentDocument/itemDesign.js:82](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentDocument/itemDesign.js:82) -> `getSource` [Src/HelperFunctions/SubcomponentDocument/templateStore.js:346](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentDocument/templateStore.js:346) (reads the template file) and `mayUse` [Src/HelperFunctions/SubcomponentDocument/designAccess.js:47](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentDocument/designAccess.js:47). The web sends neither.
   - `createSubcomponent` [Src/HelperFunctions/SubcomponentBundleCreation.js:686](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:686): name required.
   - `deriveCourseGithub` [Src/HelperFunctions/SubcomponentBundleCreation.js:266](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:266), `resolveGithubAssignment` [Src/HelperFunctions/Github/githubAssignmentSwitch.js:81](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/githubAssignmentSwitch.js:81) (`githubAnswered` [Src/HelperFunctions/Github/githubAssignmentSwitch.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/githubAssignmentSwitch.js:66)); for a GitHub lab without a slug `deriveSlugForComponent` [Src/HelperFunctions/Github/assignmentRepo.js:231](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/assignmentRepo.js:231) -> `deriveSlugPrefixForComponent` [Src/HelperFunctions/Github/assignmentRepo.js:186](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/assignmentRepo.js:186) (`semesterSegment` [Src/HelperFunctions/Github/assignmentRepo.js:81](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/assignmentRepo.js:81), `normalizeSegment` [Src/HelperFunctions/Github/assignmentRepo.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/assignmentRepo.js:56)), `slugFromPrefix` [Src/HelperFunctions/Github/assignmentRepo.js:216](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/assignmentRepo.js:216). The web always sends `githubEnabled: 'false'`.
   - `resolveRubricCourseId` [Src/HelperFunctions/SubcomponentBundleCreation.js:227](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:227) (component's course wins over the body's `courseId`).
   - `buildConfig` [Src/HelperFunctions/SubcomponentBundleCreation.js:525](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:525): maps `advanced_*` to the stored JSON. Uses `unwrap`, `s`, `truthy`; `normalizeFloor` [Services/SysFunctions/appCheck.js:131](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/appCheck.js:131); `readSentQuestionCode` [Src/HelperFunctions/SubcomponentQuestionCode.js:68](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentQuestionCode.js:68); `applyTaskDetectionConfig` [Src/HelperFunctions/SubcomponentBundleCreation.js:455](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:455) (-> `stringList` [Src/HelperFunctions/SubcomponentBundleCreation.js:404](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:404)); `applyQuizPlayConfig` [Src/HelperFunctions/quizPlayConfig.js:52](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/quizPlayConfig.js:52) (-> `normalizeSkipMode` [Src/HelperFunctions/quizPlayConfig.js:25](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/quizPlayConfig.js:25), `normalizeSkipLimit` [Src/HelperFunctions/quizPlayConfig.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/quizPlayConfig.js:31)); `applyLabSetupConfig` [Src/HelperFunctions/Labs/labSetupConfig.js:23](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Labs/labSetupConfig.js:23); `normalizeTiers` [Src/HelperFunctions/Github/lateSubmission.js:70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/lateSubmission.js:70); `toMysqlDateTime` [Src/HelperFunctions/Time/mysqlDateTime.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Time/mysqlDateTime.js:61); `visibleToForSave` [Src/HelperFunctions/Authz/subcomponentVisibility.js:186](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/subcomponentVisibility.js:186) (only with `visibleToStudents`); `syncRubricRecord` [Src/HelperFunctions/RubricSync.js:136](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/RubricSync.js:136) -> `ownRubricRow` [Src/HelperFunctions/RubricSync.js:116](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/RubricSync.js:116) only when `addRubric` is true (the web sends `'false'`). Rubric errors are swallowed.
   - `writeDesign` [Src/HelperFunctions/SubcomponentDocument/itemDesign.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentDocument/itemDesign.js:101) if sent; `weightageToStore` [Src/HelperFunctions/Weightage/itemWeightage.js:165](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Weightage/itemWeightage.js:165); INSERT into `subcomponents`.
   - `QuestionTopics.planQuestionTopics` [Src/HelperFunctions/Topics/questionTopics.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/questionTopics.js:34) (`readSentTopicId` [Src/HelperFunctions/Topics/questionTopics.js:23](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/questionTopics.js:23); only reads the database if a question carries `topicId`: `topicsEnabled` [Src/HelperFunctions/Topics/topicStore.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:44), `courseCodeOf` [Src/HelperFunctions/Topics/topicStore.js:63](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:63), `topicsOfCode` [Src/HelperFunctions/Topics/topicStore.js:72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:72)).
   - Per question: number it (keeps the sent number unless taken); `createQuestion` [Src/HelperFunctions/SubcomponentBundleCreation.js:813](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:813) (`resolveDescription` [Src/HelperFunctions/SubcomponentBundleCreation.js:794](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:794), `toCloIds`, `numberField` [Src/HelperFunctions/Marks/markValue.js:92](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marks/markValue.js:92), `readSentAnswerLines` [Src/HelperFunctions/SubcomponentDocument/answerLines.js:25](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentDocument/answerLines.js:25), `readSentInObe` [Src/HelperFunctions/Obe/load/configMerge.js:120](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/configMerge.js:120), `withInObe` [Src/HelperFunctions/Obe/load/configMerge.js:133](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/configMerge.js:133)); `createSolution` [Src/HelperFunctions/SubcomponentBundleCreation.js:888](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:888) (MCQ needs 2+ options and a correct one); `insertQuestionClos` [Src/HelperFunctions/SubcomponentBundleCreation.js:866](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:866); `writeQuestionTopic` [Src/HelperFunctions/Topics/questionTopics.js:60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/questionTopics.js:60).
   - `seedLectureRoster` [Src/HelperFunctions/Attendance/lectureRoster.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Attendance/lectureRoster.js:65) (`lectureSql` [Src/HelperFunctions/Attendance/lectureRoster.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Attendance/lectureRoster.js:38), `settingsOf` [Src/HelperFunctions/Attendance/lectureRoster.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Attendance/lectureRoster.js:44)): attendance rows if the component is a lecture and attendance is required. The web sends `advanced_attendanceNotRequired: true` by default, so none.
7. `COMMIT`, release.
8. `syncExtensionBonus(subComponentId, {actorUrdd})` [Src/HelperFunctions/Lifelines/extensionBonus.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Lifelines/extensionBonus.js:56) (`actorFrom` [Src/Apis/ProjectSpecificApis/AddSubcomponentBundle/AddSubcomponentBundle.js:25](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/AddSubcomponentBundle/AddSubcomponentBundle.js:25)) -> `mutateLedger` [Src/HelperFunctions/Lifelines/lifelineStore.js:404](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Lifelines/lifelineStore.js:404) (own transaction, row lock; `readLedger`, `writeLedger`, `rewrapConfig`). Grants a lifeline round only if the "extended" box is ticked; then `logLabActivity` [Src/HelperFunctions/LabActivityLog.js:57](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/LabActivityLog.js:57). Never throws. The web sends `advanced_lifelinesExtended: false`, so the transaction rolls back unchanged.
9. Errors: `ROLLBACK`; validation error -> `return.error` with `field`; duplicate key (1062) -> "already in use" message; anything else -> `dbErrorToMessage` [Src/HelperFunctions/dbErrorMessage.js:22](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/dbErrorMessage.js:22). All HTTP 200. No email or notification is sent.

## 4. SQL

`START TRANSACTION`, `COMMIT`, `ROLLBACK` are sent as written.

### Guards

[Src/HelperFunctions/Authz/urddOwnership.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:40) - run by `lookupUrdd`, only if the pipeline did not already prove the URDD. Bound: `urdd`.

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

[Src/HelperFunctions/Authz/urddOwnership.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:99) - run by `ownerOfUrdd`, only when ownership failed. Bound: `urdd`.

```sql
SELECT user_id AS userId, status
   FROM user_roles_designations_department
  WHERE user_role_designation_department_id = ?
  LIMIT 1
```

[Src/HelperFunctions/Authz/actingUrdd.js:47](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:47) - run by `urddForUser`, only for a stale own URDD. Bound: token `userId`.

```sql
SELECT user_role_designation_department_id AS urdd
   FROM user_roles_designations_department
  WHERE user_id = ?
    AND status != 'inactive'
  ORDER BY user_role_designation_department_id
  LIMIT 1
```

[Src/HelperFunctions/Authz/actorGuard.js:55](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:55) - run by `holdsPermission`, when the permission stage did not already prove it. Bound: `urdd`, `[add_subcomponents]`.

```sql
SELECT 1
   FROM user_role_designation_permissions urdp
   JOIN permissions p ON p.permission_id = urdp.permission_id
  WHERE urdp.user_role_designation_department_id = ?
    AND p.permission_name IN (?)
    AND urdp.status != 'inactive'
    AND p.status != 'inactive'
  LIMIT 1
```

[Src/HelperFunctions/CourseScope/courseScope.js:110](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:110) - run by `resolveGrantScope (GRANT_SCOPE_SQL)`, unless the rows rode in the pipeline's caller statement. Bound: `urdd`, `[add_subcomponents]`, `urdd`, `urdd`. The two `${...}` parts are the next two statements.

```sql
SELECT 'grant' AS kind, p.permission_name, urdp.included_id, urdp.excluded_id, NULL AS course_id
    FROM user_role_designation_permissions urdp
    JOIN permissions p ON p.permission_id = urdp.permission_id
   WHERE urdp.user_role_designation_department_id = ?
     AND p.permission_name IN (?)
     AND urdp.status != 'inactive'
  UNION ALL
  SELECT s.kind, NULL, s.included_id, NULL, s.course_id
    FROM (${SCOPE_ROWS_SQL} UNION ALL ${ASSIGNED_ROWS_SQL}) s
```

[Src/HelperFunctions/Authz/staffCourses.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:66) - run by `GRANT_SCOPE_SQL part (SCOPE_ROWS_SQL)`, inside the statement above. Bound: `urdd`.

```sql
SELECT 'scope' AS kind, included_id, NULL AS course_id
   FROM user_role_designation_permissions
  WHERE user_role_designation_department_id = ?
    AND status != 'inactive'
    AND included_id IS NOT NULL
```

[Src/HelperFunctions/Authz/staffCourses.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:73) - run by `GRANT_SCOPE_SQL part (ASSIGNED_ROWS_SQL)`, inside the statement above. Bound: `urdd`.

```sql
SELECT 'assigned' AS kind, NULL AS included_id, ra.scope_id AS course_id
   FROM role_assignments ra
   JOIN courses c ON c.course_id = ra.scope_id
  WHERE ra.urdd_id = ?
    AND ra.scope_type = 'course'
    AND ra.status != 'inactive'
    AND c.status = 'active'
```

[Src/HelperFunctions/CourseScope/courseScope.js:82](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:82) - run by `roleForUrdd`, only when the grants and attachments name no course. Bound: `urdd`.

```sql
SELECT r.role_name
   FROM user_roles_designations_department ur
   JOIN roles_designations_department rdd
     ON rdd.role_designation_department_id = ur.role_designation_department_id
   JOIN roles r ON r.role_id = rdd.role_id
  WHERE ur.user_role_designation_department_id = ?
  LIMIT 1
```

### Handler

[Src/HelperFunctions/Authz/urddOwnership.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:40) - run by `assertUrdd -> lookupUrdd`, always. Bound: actor urdd.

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

[Src/HelperFunctions/SubcomponentBundleCreation.js:1061](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:1061) - run by `componentKind`, always. Bound: `componentId`.

```sql
SELECT component_name, component_type FROM classcomponent WHERE component_id = ? AND status = 'active'
```

[Src/HelperFunctions/Schema/hasColumn.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:48) - run by `hasColumn`, first time per process. Bound: `classcomponent_clos.cloid`, `obe_policies.obe_policy_id`.

```sql
SELECT 1 AS present
   FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?
  LIMIT 1
```

[Src/HelperFunctions/CourseOutline/componentClos.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/componentClos.js:34) - run by `componentTicks`, when the table exists. Bound: `componentId`.

```sql
SELECT component_id, cloid FROM classcomponent_clos
  WHERE status = 'active' AND component_id IN (${ids.map(() => "?").join(",")})
  ORDER BY cloid
```

[Src/HelperFunctions/SubcomponentBundleCreation.js:256](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:256) - run by `deriveCourseId`, CLO check, rubric course, topics. Bound: `componentId`.

```sql
SELECT cc.course_id FROM classcomponent cc WHERE cc.component_id = ? LIMIT 1
```

[Src/HelperFunctions/Obe/load/course.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:43) - run by `courseInfo`, only when the component has ticked CLOs; `WHERE c.course_id = ? LIMIT 1` appended. Bound: `courseId`.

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

[Src/HelperFunctions/Obe/load/course.js:41-42](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:41) - run by `CLO_JSON`, spliced into it. Bound: none. The SQL is assembled in code; this is the source.

```js
const CLO_JSON = (alias, linkId) => `JSON_OBJECT('o', ${linkId}, 'cloid', ${alias}.cloid, 'clonum', cl.clonum, 'clodomain_name', cl.clodomain_name,
                 'description', cl.description, 'clo_status', cl.status)`;
```

[Src/HelperFunctions/SubcomponentDocument/templateStore.js:348](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentDocument/templateStore.js:348) - run by `getSource`, only with a theme or template id. Bound: id, theme kind, template kind.

```sql
SELECT attachment_id, attachment_name, attachment_type, attachment_link, created_by, created_at, updated_at
  FROM attachments
  WHERE attachment_id = ? AND attachment_type IN (?, ?) AND status != 'inactive'
  LIMIT 1
```

[Src/HelperFunctions/Authz/staffCourses.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:66) - run by `designViewer -> courseIdsForUrdd (SCOPE_ROWS_SQL, UNION ALL next)`, only with a design. Bound: `urdd`.

```sql
SELECT 'scope' AS kind, included_id, NULL AS course_id
   FROM user_role_designation_permissions
  WHERE user_role_designation_department_id = ?
    AND status != 'inactive'
    AND included_id IS NOT NULL
```

[Src/HelperFunctions/Authz/staffCourses.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:73) - run by `ASSIGNED_ROWS_SQL`, same. Bound: `urdd`.

```sql
SELECT 'assigned' AS kind, NULL AS included_id, ra.scope_id AS course_id
   FROM role_assignments ra
   JOIN courses c ON c.course_id = ra.scope_id
  WHERE ra.urdd_id = ?
    AND ra.scope_type = 'course'
    AND ra.status != 'inactive'
    AND c.status = 'active'
```

[Src/HelperFunctions/Authz/superAdmin.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:31) - run by `designViewer -> isSuperAdmin`, same. Bound: `"super_admin_access"`, `urdd`, `userId`.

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

[Src/HelperFunctions/SubcomponentBundleCreation.js:270](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:270) - run by `deriveCourseGithub`, always. Bound: componentId.

```sql
SELECT c.github_classroom_org, c.github_classroom_id
   FROM classcomponent cc
   JOIN courses c ON c.course_id = cc.course_id
  WHERE cc.component_id = ?
  LIMIT 1
```

[Src/HelperFunctions/Github/assignmentRepo.js:190](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/assignmentRepo.js:190) - run by `deriveSlugPrefixForComponent`, only for a GitHub lab with no slug (not from the web). Bound: componentId.

```sql
SELECT sem.semester_name AS semesterName,
        c.course_code     AS courseCode,
        cc.component_name AS componentName
   FROM classcomponent cc
   JOIN courses c          ON c.course_id = cc.course_id
   LEFT JOIN plannedcourses pc ON pc.planned_course_id = c.planned_course_id AND pc.status != 'inactive'
   LEFT JOIN semesters sem     ON sem.semester_id = pc.semester_id           AND sem.status != 'inactive'
  WHERE cc.component_id = ?
  LIMIT 1
```

[Src/HelperFunctions/Authz/subcomponentVisibility.js:186-197](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/subcomponentVisibility.js:186) - run by `visibleToForSave`, only when `visibleToStudents` is sent (web does not); `${ROSTER_SQL}` is the next block. Bound: `courseId`, urdds. The SQL is assembled in code; this is the source.

```js
async function visibleToForSave(conn, raw, courseId) {
  const ids = normalizeVisibleTo(raw);
  if (!ids.length || courseId == null || courseId === "") return ids;
  const rows = await executeQuery(
    `${ROSTER_SQL} WHERE e.course_id = ? AND e.status = 'active' AND s.urdd_id IN (${ids.map(() => "?").join(",")})`,
    [courseId, ...ids],
    conn,
    false,
  );
  const enrolled = new Set((rows || []).map((r) => String(r.value)));
  return ids.filter((id) => enrolled.has(id));
}
```

[Src/HelperFunctions/Authz/subcomponentVisibility.js:172](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/subcomponentVisibility.js:172) - run by `ROSTER_SQL`, prefix of the statement above. Bound: none.

```sql
SELECT DISTINCT s.urdd_id AS value,
         TRIM(CONCAT(COALESCE(s.reg_num, ''), ' — ', COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, ''))) AS label
    FROM enrollements e
    JOIN studentsemesters ss ON ss.student_semester_id = e.student_semester_id AND ss.status != 'inactive'
    JOIN students s ON s.student_user_id = ss.student_user_id
    LEFT JOIN user_roles_designations_department x ON x.user_role_designation_department_id = s.urdd_id
    LEFT JOIN users u ON u.user_id = x.user_id
```

[Src/HelperFunctions/RubricSync.js:121](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/RubricSync.js:121) - run by `ownRubricRow`, `addRubric` true with a rubric id. Bound: rubric id.

```sql
SELECT rubric_id, course_id, is_template, status, formulas, questions FROM rubrics WHERE rubric_id = ? LIMIT 1
```

[Src/HelperFunctions/RubricSync.js:128](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/RubricSync.js:128) - run by `ownRubricRow`, same, for an existing assessment. Bound: sub id, rubric id.

```sql
SELECT sub_component_id FROM subcomponents
  WHERE status = 'active' AND sub_component_id <> ? AND JSON_VALID(config)
    AND CAST(JSON_UNQUOTE(JSON_EXTRACT(config, '$.rubricId')) AS UNSIGNED) = ? LIMIT 1
```

[Src/HelperFunctions/RubricSync.js:171](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/RubricSync.js:171) - run by `syncRubricRecord`, `addRubric` true, own row. Bound: name, isTemplate, config JSON, actor, courseId, rubricId.

```sql
UPDATE rubrics
    SET name = ?, is_template = ?, config = ?, updated_by = ?,
        course_id = COALESCE(?, course_id)
  WHERE rubric_id = ?
```

[Src/HelperFunctions/RubricSync.js:191](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/RubricSync.js:191) - run by `syncRubricRecord`, `addRubric` true, otherwise. Bound: courseId, name, isTemplate, config, formulas, questions, actor, actor.

```sql
INSERT INTO rubrics (course_id, name, description, is_template, config, formulas, questions, created_by, updated_by)
  VALUES (?, ?, NULL, ?, ?, ?, ?, ?, ?)
```

[Src/HelperFunctions/SubcomponentBundleCreation.js:743](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:743) - run by `createSubcomponent`, always. Bound: componentId, name, date, start, end, totalMarks, weightage, is_public, config, classroomId, classroomOrg, slug, invitationUrl, templateRepoUrl, allowedPaths, codeLayout, actor, actor.

```sql
INSERT INTO subcomponents
    (component_id, sub_component_num, text, date, start_time, end_time,
     total_marks, weightage, is_public, config, status,
     github_classroom_id, github_classroom_org, github_assignment_slug,
     github_invitation_url, github_template_repo_url, github_allowed_paths,
     github_code_layout,
     created_by, updated_by, created_at, updated_at)
  VALUES (?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, 'active',
          ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
```

[Src/HelperFunctions/Topics/topicStore.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:48) - run by `topicsEnabled`, only with a `topicId`. Bound: none.

```sql
SELECT (SELECT COUNT(*) FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'lecturetopics' AND column_name = 'topic_name_uqkey') AS tree_found,
  (SELECT COUNT(*) FROM information_schema.tables
    WHERE table_schema = DATABASE() AND table_name = 'lecture_topic_links') AS links_found,
  (SELECT COUNT(*) FROM information_schema.tables
    WHERE table_schema = DATABASE() AND table_name = 'topics') AS old_table_found
```

[Src/HelperFunctions/Topics/topicStore.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:64) - run by `courseCodeOf`, same. Bound: courseId.

```sql
SELECT TRIM(course_code) AS code FROM courses WHERE course_id = ? AND status = 'active' LIMIT 1
```

[Src/HelperFunctions/Topics/topicStore.js:75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:75) - run by `topicsOfCode`, same. Bound: courseCode.

```sql
SELECT ${TOPIC_TREE_COLUMNS} FROM lecturetopics
  WHERE course_code = ? AND status = 'active' ORDER BY lectures_topic_id
```

[Src/HelperFunctions/SubcomponentBundleCreation.js:839](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:839) - run by `createQuestion`, per question. Bound: subId, first cloid, number, description, type, marks, config, actor, actor.

```sql
INSERT INTO questions
    (sub_component_id, cloid, question_num, description, question_type, question_marks,
     config, status, created_by, updated_by, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, NOW(), NOW())
```

[Src/HelperFunctions/SubcomponentBundleCreation.js:921](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:921) - run by `createSolution`, per MCQ, or text question with a model answer. Bound: questionId, options JSON, actor, actor.

```sql
INSERT INTO questionssolution
    (question_id, options, status, created_by, updated_by, created_at, updated_at)
  VALUES (?, ?, 'active', ?, ?, NOW(), NOW())
```

[Src/HelperFunctions/SubcomponentBundleCreation.js:870](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:870) - run by `insertQuestionClos`, per question CLO. Bound: questionId, cloid, actor, actor.

```sql
INSERT IGNORE INTO question_clos
    (question_id, cloid, status, created_by, updated_by, created_at, updated_at)
  VALUES (?, ?, 'active', ?, ?, NOW(), NOW())
```

[Src/HelperFunctions/Topics/questionTopics.js:63](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/questionTopics.js:63) - run by `writeQuestionTopic`, only with a `topicId`. Bound: topic id, actor, questionId, subId.

```sql
UPDATE questions SET lectures_topic_id = ?, updated_by = ?, updated_at = NOW() WHERE question_id = ? AND sub_component_id = ?
```

[Src/HelperFunctions/Attendance/lectureRoster.js:67](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Attendance/lectureRoster.js:67) - run by `seedLectureRoster`, always; `${lectureSql("cc")}` = `LOWER(cc.component_name) LIKE '%lecture%'`. Bound: `subId`.

```sql
SELECT sc.sub_component_id, sc.config, cc.course_id, ${lectureSql("cc")} AS is_lecture
   FROM subcomponents sc
   JOIN classcomponent cc ON cc.component_id = sc.component_id
  WHERE sc.sub_component_id = ?
```

[Src/HelperFunctions/Attendance/lectureRoster.js:80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Attendance/lectureRoster.js:80) - run by `seedLectureRoster`, lecture component with attendance required; `${studentOfCourseSql("e")}` below. Bound: actor, actor, subId.

```sql
INSERT INTO lecturesattendance
    (enrollement_id, sub_component_id, date, is_present, status, created_by, updated_by)
  SELECT e.enrollement_id, sc.sub_component_id, COALESCE(sc.date, sc.start_time), NULL, 'active', ?, ?
    FROM subcomponents sc
    JOIN classcomponent cc ON cc.component_id = sc.component_id
    JOIN enrollements e ON e.course_id = cc.course_id AND ${studentOfCourseSql("e")}
   WHERE sc.sub_component_id = ?
     AND NOT EXISTS (
       SELECT 1 FROM lecturesattendance la
        WHERE la.enrollement_id = e.enrollement_id
          AND la.sub_component_id = sc.sub_component_id
          AND la.status = 'active')
```

[Src/HelperFunctions/Student/courseStudents.js:48-58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/courseStudents.js:48) - run by `studentOfCourseSql("e")`, spliced into it. Bound: none. The SQL is assembled in code; this is the source.

```js
function studentOfCourseSql(e = "e") {
  if (!ALIAS_RE.test(e)) throw new Error(`studentOfCourseSql: bad alias ${e}`);
  return `${e}.status = 'active'
          AND NOT EXISTS (
                SELECT 1
                  FROM studentsemesters sofc_ss
                  JOIN students sofc_s ON sofc_s.student_user_id = sofc_ss.student_user_id
                 WHERE sofc_ss.student_semester_id = ${e}.student_semester_id
                   AND sofc_ss.status <> 'inactive'
                   AND sofc_s.status = 'inactive')`;
}
```

[Src/HelperFunctions/Lifelines/lifelineStore.js:413](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Lifelines/lifelineStore.js:413) - run by `mutateLedger`, after commit. Bound: subId.

```sql
SELECT config FROM subcomponents
  WHERE sub_component_id = ? AND status != 'inactive'
  FOR UPDATE
```

[Src/HelperFunctions/Lifelines/lifelineStore.js:448](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Lifelines/lifelineStore.js:448) - run by `mutateLedger`, only when the ledger changes. Bound: config JSON, subId.

```sql
UPDATE subcomponents SET config = ? WHERE sub_component_id = ?
```

[Src/HelperFunctions/LabActivityLog.js:107](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/LabActivityLog.js:107) - run by `logLabActivity`, only when a round is granted. Bound: actor, subId, text, actor, actor.

```sql
INSERT INTO socket_activity_log (urdd_id, sub_component_id, activity_description, created_by, updated_by)
  VALUES (?, ?, ?, ?, ?)
```

**Tables read:** `classcomponent`, `courses`, `classcomponent_clos`, `clo`, `course_clos`, `plannedcourse_clos`, `plannedcourses`, `semesters`, guard tables, `subcomponents`; conditionally `attachments`, `rubrics`, `lecturetopics`, `enrollements`, `studentsemesters`, `students`, `users`.
**Written:** `subcomponents`, `questions`, `questionssolution`, `question_clos`; conditionally `rubrics`, `lecturesattendance`, `socket_activity_log`.

## 5. Response, refusals, mismatches

`return: { message, componentId, subComponentId, questionCount, questions: [{questionId,type,solutionId,cloCount}], attendanceRows? }`.

Refusals: HTTP 200 `return: {error:true, field, message}`; 403 from permission, actor guard or course scope.

**Found while tracing (static reading, not tested): the component is not checked against the course.** The scope guard checks only the `courseId` in the body ([Src/HelperFunctions/Authz/courseScopeGuard.js:204](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:204)), and `createSubcomponentBundle` takes `componentId` on its own ([Src/HelperFunctions/SubcomponentBundleCreation.js:971](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:971)) and only checks that it is active ([Src/HelperFunctions/SubcomponentBundleCreation.js:1059](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:1059)). A course-scoped teacher who names their own `courseId` with another course's `componentId` (or omits `courseId`) is not stopped by any step seen here.

# GET /api/marking/subcomponent

The marks sheet of one assessment. Called by the Marks screen, the Student work screen and the Item screen. The server object accepts GET only.

Shared middleware: [00-request-lifecycle.md](../00-request-lifecycle.md). Static reading of Edarete_Node `b8306b5e`; nothing was run.

## 1. Web side

- `useMarkSheet` [useMarkSheet.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/forms/useMarkSheet.js:31) -> `useApi(PATHS.marks, {subComponentId})` [useMarkSheet.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/forms/useMarkSheet.js:32) -> `callApi` [index.js:235](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:235) -> `send` [client.js:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:144). Used by Marks [MarksScreen.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/MarksScreen.js:38) and Student work [StudentWorkScreen.js:85](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:85).
- Item screen calls `useApi` directly [ItemScreen.js:104](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:104).
- Query: `subComponentId`, plus the acting URDD.
- Read: `subcomponent` (`name`, `courseId`, `courseCode`, `totalMarks`, `questionsOutOf`, `questions[]`, `lateSubmission.endTime`), `students[]` (`enrollmentId`, `studentName`, `regNum`, `submission`, `gradebook.obtained`, `questionMarks[]`, `work`).

## 2. API object

`global.MarkingSubcomponent_object` [Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:24](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:24).

- features: parameters **no**, pagination no. encryption `platformEncryption` + `accessToken`; access token required.
- `requestMethod: "GET"`, `permission: "list_subcomponentmarks"` [Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:114](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:114); `pagination.pageSize: 10` is declared but unused.
- Params: `fields: []`. The handler takes `subComponentId` (or `id`) from query, body or payload [Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:68](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:68).
- queryPayload `""`; postProcess is an inline async function [Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:61).

## 3. Execution order

### Pre-processes

Because this object declares a `permission`, the framework adapter prepends two pre-processes ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371)). They run in this order, before the handler. The permission itself has already been checked by the shared `permissionHandler` stage.

**P1. `__edareteActorGuard`** (`makeActorGuardPreProcess` [Src/HelperFunctions/Authz/actorGuard.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:99)). Returns `null`; refuses with HTTP 403 `E41` through `refuse` [Src/HelperFunctions/Authz/actorGuard.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:34) (`LogError`, then throws). Does nothing when `URDD_IDENTITY=off` (default `enforce`).

- `permissionFor(declared, req)` [Src/HelperFunctions/CourseScope/courseScope.js:348](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:348) -> the atom name.
- `actionPerformerURDD` must be all digits.
- `tokenUserId` [Src/HelperFunctions/Authz/actorGuard.js:41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:41): from `decodedToken`, else `verifyToken` [Services/SysFunctions/auth.project.js:8](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/auth.project.js:8).
- `callerOwnsUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147) -> `ownershipVerified` [Src/HelperFunctions/Authz/urddOwnership.js:133](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133) or `urddBelongsToUser` [Src/HelperFunctions/Authz/urddOwnership.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58) -> `lookupUrdd` (G1).
- Not owned: `classifyUrddForUser` [Src/HelperFunctions/Authz/urddOwnership.js:117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:117) -> `ownerOfUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:97) (G2). For a stale URDD of the caller's own, **substitutes** `urddForUser(userId)` [Src/HelperFunctions/Authz/actingUrdd.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44) (G3) and carries on; another user's URDD is refused.
- Writes the URDD back into `decryptedPayload`, `req.query`, `req.body`.
- `frameworkVerified` [Src/HelperFunctions/Authz/actorGuard.js:93](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:93); only if the shared stage did not verify the atom, `holdsPermission` [Src/HelperFunctions/Authz/actorGuard.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:64) (G4).

**P2. `__edareteCourseScope`** (`makeCourseScopePreProcess` [Src/HelperFunctions/CourseScope/courseScope.js:361](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:361)). Sets `decryptedPayload.permission_scope`, clears `permission_results`, returns `{read, excludeTables}`.

- `grantScopePart` [Src/HelperFunctions/CourseScope/courseScope.js:127](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:127): its read normally rides on the pipeline's caller statement (`contextRowsFor` [Services/SysFunctions/callerContext.project.js:359](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/callerContext.project.js:359)).
- `resolveGrantScope(urdd, permission)` [Src/HelperFunctions/CourseScope/courseScope.js:139](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:139) (G5 if not carried): `parseScopeCell` [Src/HelperFunctions/CourseScope/courseScope.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:65) merges `included` / `excluded`; with no `course_id`, adds the attached courses (`courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147)); a teaching role with none gets `[]` after `isCourseScopedPermission` [Src/HelperFunctions/CourseScope/courseScope.js:53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:53) and `roleForUrdd` [Src/HelperFunctions/CourseScope/courseScope.js:80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:80) (G6) with `courseGroupsForRole` [Src/HelperFunctions/Authz/courseRoleGrants.js:143](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:143).
- `courseScopeGuard(req, decryptedPayload, ...)` [Src/HelperFunctions/Authz/courseScopeGuard.js:204](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:204) -> `guardMode`, `scopedCourseIds`, `excludedCourseIds`, `directlyNamedCourseIds` [Src/HelperFunctions/Authz/courseScopeGuard.js:122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:122), `targetRowId` [Src/HelperFunctions/Authz/courseScopeGuard.js:159](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:159), `targetTable` [Src/HelperFunctions/Authz/courseScopeGuard.js:142](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:142). A caller scoped to zero courses is refused (`NO_COURSE_ASSIGNED`, 403 `E41`). The web names no course field and no `id`, so for other callers nothing is resolved here ("nothing to resolve"); the real per-item check is `requireMarkingAccess` in the handler.

**Wrappers.** `wrapQueryPayload` [Src/HelperFunctions/CourseScope/courseScope.js:418](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:418) -> `applyScopeToQuery` and `wrapEscaping` [Src/HelperFunctions/QuerySafety/placeholderEscaping.js:72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:72) -> `escapeReferencedValues` [Src/HelperFunctions/QuerySafety/placeholderEscaping.js:45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:45) wrap the object's empty `queryPayload`, so they change no SQL. The adapter also wraps the post-process: `restoreEscapedValues` [Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61) before the handler, `installEnvelope` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124) (merges the handler result into the reply, `stripSecrets` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111)) after it.

### Handler

1. Inline `postProcessFunction` [Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:61): `unwrap` and `s` [Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:21](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:21). No id -> `subComponentId is required.`
2. `requireMarkingAccess(req, decryptedPayload, subComponentId)` [Src/HelperFunctions/Marking/markingAccess.js:37](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingAccess.js:37) -> `claimedUrdd` [Src/HelperFunctions/TeachingHome/teachingAccess.js:26](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:26), `tokenUserId` [Src/HelperFunctions/TeachingHome/teachingAccess.js:20](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:20), `courseIdForSubComponent` [Src/HelperFunctions/Authz/labConfigAccess.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/labConfigAccess.js:43) (`parseInt`, then M1), `runsCourse` [Src/HelperFunctions/TeachingHome/teachingAccess.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:32) -> `courseIdsForUrdd` [Src/HelperFunctions/Authz/staffCourses.js:153](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:153) -> `staffSourceRows` [Src/HelperFunctions/Authz/staffCourses.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:95) (M2) -> `courseIdsFromRows`; else `isSuperAdmin` [Src/HelperFunctions/Authz/superAdmin.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:64) (M3). Any failure: `You do not have access to this assessment's marks.`
3. `projectDB()` takes a connection; `getSubcomponentMarking(conn, subComponentId)` [Src/HelperFunctions/Marking/markingRead.js:57](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:57); `releaseConnection` in `finally`. Errors are returned as `{error, code, message}` with the raw message.

### Inside `getSubcomponentMarking`

4. Item row (M4). None -> throws `SUBCOMPONENT_NOT_FOUND`. `parseConfig` [Src/HelperFunctions/Marking/markingRead.js:26](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:26) -> `parseStoredConfig` [Src/HelperFunctions/SubcomponentConfigPreserve.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentConfigPreserve.js:66), `readConfigSettings` [Src/HelperFunctions/SubcomponentConfigPreserve.js:81](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentConfigPreserve.js:81).
5. Questions, first row per `question_num` (M5), then latest evaluation per (student, question) (M6) -> `parseJson` [Src/HelperFunctions/Marking/markingRead.js:47](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:47), `numberOrNull` [Src/HelperFunctions/Marking/markingRead.js:41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:41).
6. Latest marking job (M7). If it has ids: `readPlagiarismReport` [Src/HelperFunctions/Marking/markingLogStore.js:74](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingLogStore.js:74) -> `assessmentDir` [Src/HelperFunctions/Marking/localCloneStore.js:71](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/localCloneStore.js:71), reads `marking_logs/<report>` **from disk** (read again without the job id when the file is from another run); `foldPlagiarismByStudent` [Src/HelperFunctions/Marking/rubricMapper.js:67](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/rubricMapper.js:67), `collectPlagiarismMatchesByStudent` [Src/HelperFunctions/Marking/rubricMapper.js:102](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/rubricMapper.js:102), `normGithub` [Src/HelperFunctions/Marking/studentIdentity.js:24](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/studentIdentity.js:24).
7. `latenessByEnrollment(subComponentId)` [Src/HelperFunctions/Marking/lateSubmissionMarks.js:16](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/lateSubmissionMarks.js:16) (errors logged, lateness dropped) -> `currentState` [Src/HelperFunctions/Github/collaboratorAccess.js:146](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/collaboratorAccess.js:146), four reads in parallel:
   - `pushModeOf` [Src/HelperFunctions/Github/collaboratorAccess.js:46](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/collaboratorAccess.js:46) (M8) -> `parsePushMode` [Src/HelperFunctions/Github/collaboratorAccess.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/collaboratorAccess.js:31);
   - `roster` [Src/HelperFunctions/Github/collaboratorAccess.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/collaboratorAccess.js:58) (M9);
   - `collaboratorLogs` [Src/HelperFunctions/Github/collaboratorAccess.js:89](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/collaboratorAccess.js:89) -> `activityLogLayout` [Src/HelperFunctions/Github/activityLogColumns.js:20](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/activityLogColumns.js:20) -> `hasColumn` [Src/HelperFunctions/Schema/hasColumn.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:29) (M10), `outcomeOf`, `liveRow` [Src/HelperFunctions/Github/activityLogColumns.js:28](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/activityLogColumns.js:28) (M11);
   - `lateWindowOf` [Src/HelperFunctions/Github/collaboratorAccess.js:114](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/collaboratorAccess.js:114) (M12) -> `parseLateConfig` [Src/HelperFunctions/Github/lateSubmission.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/lateSubmission.js:95), `effectiveCutoff` [Src/HelperFunctions/Github/lateSubmission.js:109](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/lateSubmission.js:109).
   Then `foldCollaboratorLogs` [Src/HelperFunctions/Github/collaboratorState.js:49](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/collaboratorState.js:49), `webhookSource` [Services/SysFunctions/GithubHelpers/repoWebhook.js:52](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/GithubHelpers/repoWebhook.js:52), per student `lateness` [Src/HelperFunctions/Github/lateSubmission.js:117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/lateSubmission.js:117), `penaltyFor` [Src/HelperFunctions/Github/lateSubmission.js:125](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/lateSubmission.js:125). No GitHub API call and no write.
8. Student rows (M13) with `latestMarkFilter` [Src/HelperFunctions/Marks/latestMark.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marks/latestMark.js:34).
9. Per student: `parseJson`, `readRowSheet` [Src/HelperFunctions/Marking/sheetStore.js:163](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetStore.js:163), `hasGradingResult` [Src/HelperFunctions/Marking/sheetStore.js:189](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetStore.js:189), `repoIdentifier` [Src/HelperFunctions/Marking/studentIdentity.js:30](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/studentIdentity.js:30), `normGithub`, `markVersion` [Src/HelperFunctions/Marks/markVersion.js:24](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marks/markVersion.js:24); builds counts in `summary`.
10. Hidden enrolments (M14; errors logged) -> `hiddenEnrolmentReason` [Src/HelperFunctions/Marking/hiddenEnrolments.js:22](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/hiddenEnrolments.js:22).
11. `resolveMarkingIds(conn, subComponentId)` [Src/HelperFunctions/Marking/resolveMarkingIds.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/resolveMarkingIds.js:61) (M15; errors logged).
12. Assembles the reply: `readSheetDefinition` [Src/HelperFunctions/Marking/sheetStore.js:109](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetStore.js:109), `resolveLanguage` [Src/HelperFunctions/Marking/languageRegistry.js:108](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/languageRegistry.js:108), per question `safeParse` [Src/HelperFunctions/Questions/questionType.js:14](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Questions/questionType.js:14), `resolveQuestionType` [Src/HelperFunctions/Questions/questionType.js:59](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Questions/questionType.js:59), `markerFor` [Src/HelperFunctions/AI/markRules.js:54](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/AI/markRules.js:54).

Database writes: none (apart from the shared pipeline's own logging).

## 4. SQL

### Guard queries
### G1. [Src/HelperFunctions/Authz/urddOwnership.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:40), `lookupUrdd`, only when the URDD was not verified by the middleware. Bound: `[urdd]`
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

### G2. [Src/HelperFunctions/Authz/urddOwnership.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:99), `ownerOfUrdd`, only when ownership failed. Bound: `[urdd]`
```sql
SELECT user_id AS userId, status
       FROM user_roles_designations_department
      WHERE user_role_designation_department_id = ?
      LIMIT 1
```

### G3. [Src/HelperFunctions/Authz/actingUrdd.js:47](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:47), `urddForUser`, only when substituting. Bound: `[userId]`
```sql
SELECT user_role_designation_department_id AS urdd
       FROM user_roles_designations_department
      WHERE user_id = ?
        AND status != 'inactive'
      ORDER BY user_role_designation_department_id
      LIMIT 1
```

### G4. [Src/HelperFunctions/Authz/actorGuard.js:55](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:55), `holdsPermission`, only if the middleware did not verify the atom. Bound: `[urdd, [permission]]`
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

### G5. [Src/HelperFunctions/CourseScope/courseScope.js:109](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:109), `GRANT_SCOPE_SQL`, carried or run by `resolveGrantScope`. Bound: `[urdd, [permission], urdd, urdd]`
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

with `SCOPE_ROWS_SQL` and `ASSIGNED_ROWS_SQL`:
```sql
SELECT 'scope' AS kind, included_id, NULL AS course_id
       FROM user_role_designation_permissions
      WHERE user_role_designation_department_id = ?
        AND status != 'inactive'
        AND included_id IS NOT NULL
```

```sql
SELECT 'assigned' AS kind, NULL AS included_id, ra.scope_id AS course_id
       FROM role_assignments ra
       JOIN courses c ON c.course_id = ra.scope_id
      WHERE ra.urdd_id = ?
        AND ra.scope_type = 'course'
        AND ra.status != 'inactive'
        AND c.status = 'active'
```

### G6. [Src/HelperFunctions/CourseScope/courseScope.js:82](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:82), `roleForUrdd`, only for a caller with no course grant or attachment. Bound: `[urdd]`
```sql
SELECT r.role_name
       FROM user_roles_designations_department ur
       JOIN roles_designations_department rdd
         ON rdd.role_designation_department_id = ur.role_designation_department_id
       JOIN roles r ON r.role_id = rdd.role_id
      WHERE ur.user_role_designation_department_id = ?
```

### M1. [Src/HelperFunctions/Authz/courseResolution.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseResolution.js:48), `courseIdForSubComponent`. Bound: `[id]`
```sql
SELECT cc.course_id
            FROM subcomponents sc
            JOIN classcomponent cc ON cc.component_id = sc.component_id
           WHERE sc.sub_component_id = ?
```

### M2. [Src/HelperFunctions/Authz/staffCourses.js:87](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:87), `STAFF_SOURCE_SQL`, `runsCourse`. Bound: `[urdd, urdd]`. Text: `SCOPE_ROWS_SQL UNION ALL ASSIGNED_ROWS_SQL`, shown under G5

### M3. [Src/HelperFunctions/Authz/superAdmin.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:31), `isSuperAdmin`, only if M2 lacks the course. Bound: `["super_admin_access", urdd, userId]`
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

### M4. [Src/HelperFunctions/Marking/markingRead.js:59](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:59). Bound: `[subComponentId]`
```sql
SELECT sc.sub_component_id, sc.sub_component_num, sc.total_marks, sc.config,
            sc.github_classroom_org, sc.github_classroom_id, sc.github_assignment_slug,
            sc.github_template_repo_url, sc.github_invitation_url,
            c.course_id, c.course_code
       FROM subcomponents sc
       JOIN classcomponent cc ON cc.component_id = sc.component_id
       JOIN courses c         ON c.course_id = cc.course_id
      WHERE sc.sub_component_id = ? AND sc.status = 'active'
```

### M5. [Src/HelperFunctions/Marking/markingRead.js:83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:83). Bound: `[subComponentId]`
```sql
SELECT q.question_id, q.question_num, q.question_marks, q.question_type, q.config,
            (SELECT qs.options FROM questionssolution qs
              WHERE qs.question_id = q.question_id AND qs.status != 'inactive'
              ORDER BY qs.question_id LIMIT 1) AS solution_options
       FROM questions q
      WHERE q.sub_component_id = ? AND q.status = 'active'
        AND q.question_id = (
          SELECT MIN(q2.question_id) FROM questions q2
           WHERE q2.sub_component_id = q.sub_component_id
             AND q2.status = 'active' AND q2.question_num = q.question_num
        )
      ORDER BY CAST(q.question_num AS UNSIGNED), q.question_num
```

### M6. [Src/HelperFunctions/Marking/markingRead.js:113](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:113). Bound: `[subComponentId]`
```sql
SELECT qe.enrollement_id AS enrollmentId, qe.question_id AS questionId,
            qe.obtained_marks AS obtainedMarks, qe.test_results AS testResults
       FROM questionevaluations qe
       JOIN questions q ON q.question_id = qe.question_id
      WHERE q.sub_component_id = ? AND qe.status = 'active'
        AND qe.question_evaluation_id = (
          SELECT MAX(qe2.question_evaluation_id) FROM questionevaluations qe2
           WHERE qe2.enrollement_id = qe.enrollement_id
             AND qe2.question_id = qe.question_id AND qe2.status = 'active'
        )
```

### M7. [Src/HelperFunctions/Marking/markingRead.js:145](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:145). Bound: `[subComponentId]`
```sql
SELECT job_id, job_status, scope, github_username, assessment_name,
            semester_id, course_code,
            students_updated, callback_received_at, error, created_at, updated_at
       FROM marking_jobs
      WHERE sub_component_id = ? AND status = 'active'
      ORDER BY marking_job_id DESC LIMIT 1
```

### M8. [Src/HelperFunctions/Github/collaboratorAccess.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/collaboratorAccess.js:48), `pushModeOf`. Bound: `[subComponentId]`
```js
const rows = await executeQuery(
  `SELECT config FROM subcomponents WHERE sub_component_id = ? LIMIT 1`,
  [subComponentId],
);
```

### M9. [Src/HelperFunctions/Github/collaboratorAccess.js:60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/collaboratorAccess.js:60), `roster`. Bound: `[subComponentId]`
```sql
SELECT u.user_id                                   AS userId,
            st.urdd_id                                  AS urddId,
            e.enrollement_id                            AS enrollmentId,
            NULLIF(TRIM(CONCAT_WS(' ', u.first_name, u.last_name)), '') AS studentName,
            TRIM(st.reg_num)                            AS regNum,
            NULLIF(TRIM(u.github_username), '')         AS githubUsername,
            sub.github_repo_url                         AS repoUrl,
            sub.submission_state                        AS submissionState,
            sub.github_submitted_at                     AS submittedAt
       FROM subcomponents sc
       JOIN classcomponent cc  ON cc.component_id = sc.component_id
       JOIN courses c          ON c.course_id = cc.course_id
       JOIN enrollements e     ON e.course_id = c.course_id AND e.status = 'active'
       JOIN studentsemesters sem ON sem.student_semester_id = e.student_semester_id AND sem.status = 'active'
       JOIN students st        ON st.student_user_id = sem.student_user_id AND st.status = 'active'
       JOIN user_roles_designations_department urdd
              ON urdd.user_role_designation_department_id = st.urdd_id AND urdd.status = 'active'
       JOIN users u            ON u.user_id = urdd.user_id AND u.status = 'active'
       LEFT JOIN studentsubmissions sub
              ON sub.sub_component_id = sc.sub_component_id
             AND sub.enrollment_id = e.enrollement_id
             AND sub.status != 'inactive'
      WHERE sc.sub_component_id = ?
      ORDER BY st.reg_num, e.enrollement_id
```

### M10. [Src/HelperFunctions/Schema/hasColumn.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:48), `hasColumn("github_activity_logs","activity_status")`, cached
```sql
SELECT 1 AS present
         FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?
        LIMIT 1
```

### M11. [Src/HelperFunctions/Github/collaboratorAccess.js:92](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/collaboratorAccess.js:92), `collaboratorLogs`. Bound: `[subComponentId]`. `${outcomeOf(layout)}` is `activity_status` or `status`; `${liveRow(layout)}` is `status = 'active'` or `1=1`
```sql
SELECT log_id, user_id, github_username, activity_type, ${outcomeOf(layout)} AS status, metadata, created_at
       FROM github_activity_logs
      WHERE sub_component_id = ?
        AND ${liveRow(layout)}
        AND activity_type IN ('collaborator_added','collaborator_revoked','collaborator_skipped','push','webhook_received','webhook_registered')
      ORDER BY log_id ASC
```

### M12. [Src/HelperFunctions/Github/collaboratorAccess.js:116](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/collaboratorAccess.js:116), `lateWindowOf`. Bound: `[subComponentId]`
```js
const rows = await executeQuery(
  `SELECT end_time AS endTime, config, NOW() AS now FROM subcomponents WHERE sub_component_id = ? LIMIT 1`,
  [subComponentId],
);
```

### M13. [Src/HelperFunctions/Marking/markingRead.js:238](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:238), student rows. Bound: `[subComponentId]`
```sql
SELECT e.enrollement_id                                   AS enrollmentId,
            NULLIF(TRIM(CONCAT_WS(' ', u.first_name, u.last_name)), '') AS studentName,
            st.reg_num                                         AS regNum,
            u.github_username                                  AS githubUsername,
            e.group_name                                       AS groupName,
            scm.sub_component_mark_id                          AS markId,
            scm.rubric_result                                  AS rubricResult,
            scm.excluded                                       AS excluded,
            scm.obtained_marks                                 AS obtainedMarks,
            scm.out_of_marks                                   AS outOfMarks,
            scm.updated_at                                     AS markUpdatedAt,
            sub.github_repo_url                                AS repoUrl,
            sub.github_commit_sha                              AS commitSha,
            sub.github_submitted_at                            AS submittedAt,
            sub.submission_state                               AS submissionState
       FROM subcomponents sc
       JOIN classcomponent cc  ON cc.component_id = sc.component_id
       JOIN courses c          ON c.course_id = cc.course_id
       JOIN enrollements e     ON e.course_id = c.course_id AND e.status = 'active'
       JOIN studentsemesters sem ON sem.student_semester_id = e.student_semester_id AND sem.status = 'active'
       JOIN students st        ON st.student_user_id = sem.student_user_id AND st.status = 'active'
       JOIN user_roles_designations_department urdd
              ON urdd.user_role_designation_department_id = st.urdd_id AND urdd.status = 'active'
       JOIN users u            ON u.user_id = urdd.user_id AND u.status = 'active'
       LEFT JOIN subcomponentmarks scm
              ON scm.sub_component_id = sc.sub_component_id
             AND scm.enrollment_id = e.enrollement_id
             AND scm.status = 'active'
             -- The student's latest marks row only (Marks/latestMark.js): a
             -- second row would otherwise list the student twice.
             AND ${latestMarkFilter("scm")}
       LEFT JOIN studentsubmissions sub
              ON sub.sub_component_id = sc.sub_component_id
             AND sub.enrollment_id = e.enrollement_id
      WHERE sc.sub_component_id = ?
      ORDER BY st.reg_num, e.enrollement_id
```

`${latestMarkFilter("scm")}`:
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

### M14. [Src/HelperFunctions/Marking/markingRead.js:450](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:450), hidden enrolments. Bound: `[subComponentId]`
```sql
SELECT e.enrollement_id                                   AS enrollmentId,
              st.reg_num                                         AS regNum,
              NULLIF(TRIM(CONCAT_WS(' ', u.first_name, u.last_name)), '') AS studentName,
              sem.status                                         AS semesterStatus,
              st.status                                          AS studentStatus,
              urdd.status                                        AS roleStatus,
              u.status                                           AS userStatus
         FROM subcomponents sc
         JOIN classcomponent cc  ON cc.component_id = sc.component_id
         JOIN enrollements e     ON e.course_id = cc.course_id AND e.status = 'active'
         LEFT JOIN studentsemesters sem ON sem.student_semester_id = e.student_semester_id
         LEFT JOIN students st   ON st.student_user_id = sem.student_user_id
         LEFT JOIN user_roles_designations_department urdd
                ON urdd.user_role_designation_department_id = st.urdd_id
         LEFT JOIN users u       ON u.user_id = urdd.user_id
        WHERE sc.sub_component_id = ?
        ORDER BY st.reg_num, e.enrollement_id
```

### M15. [Src/HelperFunctions/Marking/resolveMarkingIds.js:30](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/resolveMarkingIds.js:30), `resolveMarkingIds`. Bound: `[subComponentId]`
```sql
SELECT
  sem.semester_id    AS ourSemesterId,
  sem.semester_name  AS semesterName,
  c.course_id        AS courseId,
  c.course_code      AS courseCode,
  sc.text            AS subComponentText,
  sc.sub_component_num AS subComponentNum,
  sc.config          AS config,
  cc.component_name  AS componentName
FROM subcomponents sc
JOIN classcomponent cc ON cc.component_id = sc.component_id AND cc.status != 'inactive'
JOIN courses c         ON c.course_id = cc.course_id        AND c.status != 'inactive'
JOIN plannedcourses pc ON pc.planned_course_id = c.planned_course_id AND pc.status != 'inactive'
JOIN semesters sem     ON sem.semester_id = pc.semester_id  AND sem.status != 'inactive'
WHERE sc.sub_component_id = ? AND sc.status != 'inactive'
LIMIT 1
```

### Tables read (none written)

`subcomponents`, `classcomponent`, `courses`, `plannedcourses`, `semesters`, `enrollements`, `studentsemesters`, `students`, `users`, `user_roles_designations_department`, `roles_designations_department`, `roles`, `user_role_designation_permissions`, `permissions`, `role_assignments`, `questions`, `questionssolution`, `questionevaluations`, `subcomponentmarks`, `studentsubmissions`, `marking_jobs`, `github_activity_logs`, `information_schema.COLUMNS`. Files: the plagiarism report under the marking store.

## 5. Response, refusals, mismatches

- `{ subcomponent, lastRun, students[], summary, hiddenStudents[] }` [Src/HelperFunctions/Marking/markingRead.js:494](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:494); `total_count` = number of students.
- `subcomponent`: `subComponentId, name, totalMarks, courseId, courseCode, github, rubric, sheet, lateSubmission, hasRubric, rubricId, language, runMode, marking, questions[]`.
- Student [Src/HelperFunctions/Marking/markingRead.js:337](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:337): `enrollmentId, studentName, regNum, githubUsername, githubHandle, groupName, submission, gradebook{obtained,outOf,version}, sheet, questionMarks[], marks`.
- Refusals: 403 `E41` from P1 or P2; HTTP 200 `return.error` for a missing id, no access, or any thrown error.
- Mismatch: `students[].work` is not returned, so a saved photo or comment never reappears ([StudentWorkScreen.js:206](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:206)).
- Mismatch: `subcomponent.questionsOutOf` is not in the reply; the web falls back to it only when `totalMarks` is empty ([entry.js:128](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/marking/entry.js:128)).
- The sheet lists only students whose semester, student, role and user rows are all `active`; others are in `hiddenStudents`, which the web does not read. `/teaching/item` uses a looser filter, so the two lists for one assessment can differ.
- The web reads a small part of the reply; M8 to M12, the disk read and `gradebook.version` serve other clients.

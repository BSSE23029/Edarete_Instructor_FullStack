# GET /api/teaching/suggest

CLO profile of a course plus the Bloom verb dictionary for question hints. Called by the New assessment screen ([NewAssessmentScreen.js:199](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:199)). GET only; the web calls it.

The shared 19-stage middleware runs around these steps: [request lifecycle](../00-request-lifecycle.md). Backend references are `Edarete_Node-trace` at `b8306b5e`. This is static reading: nothing was run.

## Web side

`NewAssessmentScreen` -> `useApi(PATHS.suggest, {course_id})` (skipped until a course is chosen) -> `callApi` ([index.js:235](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:235)) -> `send`. Path constant [client.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:44). Read: only `dictionary.levels` ([NewAssessmentScreen.js:250](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:250)). `have` is never sent.

## API object

`TeachingSuggest_object` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingSuggest.js:54](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingSuggest.js:54). Parameters feature on, pagination off, platform and access-token encryption, `verification.accessToken: true`. `permission: "view_clo"`, `courseScope: false`, no query. Parameters: `course_id` number (query, not required), `have` string (query, not required); no validations.

## Execution order

1. **`__edareteActorGuard`** (pre-process added by the adapter, runs first) [Src/HelperFunctions/Authz/actorGuard.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:101), built by `makeActorGuardPreProcess` [Src/HelperFunctions/Authz/actorGuard.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:99). Takes `(req, decryptedPayload)`. Resolves the permission with `permissionFor` ([Src/HelperFunctions/CourseScope/courseScope.js:348](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:348)) = `view_clo`. If env `URDD_IDENTITY=off` it returns. Requires `actionPerformerURDD` to be digits, proves it belongs to the token user, pins it into payload, query and body, then checks the grant. Refuses through `refuse` ([Src/HelperFunctions/Authz/actorGuard.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:34)): 403 `E41`, then throws.
2. `readMode` [Src/HelperFunctions/Authz/urddOwnership.js:86](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:86): reads env `URDD_IDENTITY` (default `enforce`).
3. `tokenUserId` [Src/HelperFunctions/Authz/actorGuard.js:41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:41): user id from `decodedToken`, else verifies the `accesstoken` header.
4. `callerOwnsUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147): returns `{ok}` without a query when `ownershipVerified` ([Src/HelperFunctions/Authz/urddOwnership.js:133](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133), using `getActingUrdd`) matches what the shared `actionPerformerValidator` already proved; else `urddBelongsToUser` ([Src/HelperFunctions/Authz/urddOwnership.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58)) -> `lookupUrdd` ([Src/HelperFunctions/Authz/urddOwnership.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38)), SQL S-A1.
5. Only when ownership fails: `classifyUrddForUser` ([Src/HelperFunctions/Authz/urddOwnership.js:117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:117)) -> `ownerOfUrdd` ([Src/HelperFunctions/Authz/urddOwnership.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:97), S-A2); for the caller's own stale URDD (or `warn` mode) `urddForUser` ([Src/HelperFunctions/Authz/actingUrdd.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44), S-A3) substitutes an active one.
6. `frameworkVerified` ([Src/HelperFunctions/Authz/actorGuard.js:93](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:93)): true when the shared permission stage already proved this permission for this URDD; otherwise `holdsPermission` ([Src/HelperFunctions/Authz/actorGuard.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:64), S-A4). No row: 403 `E41`.
7. `__edareteCourseScope` is also prepended but returns null at once because `courseScope: false` ([Src/HelperFunctions/CourseScope/courseScope.js:366](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:366)).
8. Query payload: empty, wrapped; nothing runs.
9. **Adapter post-process wrapper** [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349): calls `restoreEscapedValues` ([Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61)), then `teachingSuggest`; if it throws, `answerSscError` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56)) answers an `SSC:` code with its own status and rethrows; else `installEnvelope` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124)) hooks `res.json` so the handler result is merged into `payload` (not nested under `payload.return`), strips password keys with `stripSecrets` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111)), and re-encrypts.
10. `teachingSuggest` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingSuggest.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingSuggest.js:34): returns the profile + `dictionaryVersion` + `dictionary`, or `fail(message)`; catches everything into "Could not load the suggestions.".
11. `claimedUrdd` ([Src/HelperFunctions/TeachingHome/teachingAccess.js:26](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:26)), `coerceCourseId` ([Src/HelperFunctions/Authz/courseReadAccess.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseReadAccess.js:50)), `tokenUserId` ([Src/HelperFunctions/TeachingHome/teachingAccess.js:20](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:20)).
12. `runsCourse` [Src/HelperFunctions/TeachingHome/teachingAccess.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:32): takes `{urdd, userId, courseId}`; true when `courseIdsForUrdd` contains the course, else `isSuperAdmin`.
13. `courseIdsForUrdd` ([Src/HelperFunctions/Authz/staffCourses.js:153](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:153)) -> `staffSourceRows` ([Src/HelperFunctions/Authz/staffCourses.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:95), SQL staff sources) -> `courseIdsFromRows` ([Src/HelperFunctions/Authz/staffCourses.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147)): scoped grants (`scopeCourseIds` [Src/HelperFunctions/Authz/staffCourses.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:58), `parseScope`) plus active `role_assignments`.
14. `isSuperAdmin` ([Src/HelperFunctions/Authz/superAdmin.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:64)), only if the course was not found: SQL super admin; any DB error returns false.
15. `suggestionProfile` [Src/HelperFunctions/Suggestions/suggestionProfile.js:249](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Suggestions/suggestionProfile.js:249): per-process cache keyed by course, 5 minutes, 200 entries; on a miss `buildProfile`. A rejected build is evicted.
16. `buildProfile` [Src/HelperFunctions/Suggestions/suggestionProfile.js:161](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Suggestions/suggestionProfile.js:161): `courseExists` ([Src/HelperFunctions/TeachingHome/teachingClo.js:81](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:81), P-1) and `loadCourseCloIds` ([Src/HelperFunctions/TeachingHome/teachingClo.js:359](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:359), P-2) in parallel; not active -> null ("That course does not exist or is not active.").
17. `courseEvidence` [Src/HelperFunctions/TeachingHome/teachingClo.js:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:144): takes `(courseId, subIds, pre)`. Loads course info, stored CLO policy, the course CLO set, the question evidence structure, the roster and the marks, and returns `{items, roster, scores, weighting, policy, notCounted}`. Throws `COURSE_NOT_FOUND`.
18. `courseInfo` ([Src/HelperFunctions/Obe/load/course.js:75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:75)): `PS.hasPolicyTable` ([Src/HelperFunctions/Obe/load/policyStore.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:31)) -> `hasColumn` ([Src/HelperFunctions/Schema/hasColumn.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:29), S-E1), then S-E2; `shapeInfo` ([Src/HelperFunctions/Obe/load/course.js:106](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:106)) with `streamOf` ([Src/HelperFunctions/Obe/calc/courseStream.js:35](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/courseStream.js:35)), `parseCreditHours`, `attachCarried` ([Src/HelperFunctions/Obe/load/course.js:94](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:94)) keeps the CLO and policy rows on the object.
19. `storedOptionsForCourse` ([Src/HelperFunctions/Obe/load/policyStore.js:134](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:134)): from the carried policy rows (`byType`, `storedFromRows` [Src/HelperFunctions/Obe/load/policyStore.js:116](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:116), `rowToOptions` [Src/HelperFunctions/Obe/load/policyStore.js:93](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:93)). Without them it falls back to `storedOptions` -> `programPolicyRows` -> `departmentOfProgram` + `departmentPolicyRows` (S-E3).
20. `courseClos` ([Src/HelperFunctions/Obe/load/outcomes.js:69](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:69)) -> `closFromRows` ([Src/HelperFunctions/Obe/load/outcomes.js:51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:51)) -> `mapClo`: course CLOs, else legacy `courses.cloid`, else planned-course CLOs.
21. `evidenceStructure` ([Src/HelperFunctions/Obe/load/evidence.js:33](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:33)) -> `evidenceStructures` ([Src/HelperFunctions/Obe/load/evidence.js:49](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:49)): `gradedFor` ([Src/HelperFunctions/Obe/load/marks.js:77](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:77), S-E4, unless passed in), `cloMapFrom` ([Src/HelperFunctions/Obe/load/outcomes.js:136](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:136)), `closById` ([Src/HelperFunctions/Obe/load/outcomes.js:104](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:104), S-E5, only for CLO ids the course does not list), `buildStructure` ([Src/HelperFunctions/Obe/load/evidence.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:64)) with `questionObeWeight`, `questionInObe`, `courseItemWeightages`, `countsByClo`, `notInObeWarnings`.
22. `roster` ([Src/HelperFunctions/Obe/load/course.js:220](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:220), S-E6, unless the caller passes the roster) -> `mapStudent` ([Src/HelperFunctions/Obe/load/course.js:183](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:183)).
23. `evidenceMarks` ([Src/HelperFunctions/Obe/load/evidence.js:249](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:249)) or `marksFor` ([Src/HelperFunctions/Obe/load/marks.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:152), S-E7); then `evidenceScores` ([Src/HelperFunctions/Obe/load/evidence.js:244](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:244)) -> `scoreItems` ([Src/HelperFunctions/Obe/load/evidence.js:259](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:259)): `marksIndex`, `visible` ([Src/HelperFunctions/Obe/load/marks.js:235](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:235)) -> `isReleased` ([Src/HelperFunctions/Student/assessmentAnalytics.js:67](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:67)), `toMark` ([Src/HelperFunctions/Obe/calc/numbers.js:33](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/numbers.js:33)), `activityScore` ([Src/HelperFunctions/Obe/load/marks.js:240](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:240)), `duplicateWarning`, `overMaxWarning`.
24. `evidenceRows` [Src/HelperFunctions/TeachingHome/teachingClo.js:218](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:218): per (activity, CLO, student) sums.
25. In parallel: `loadCloMeta` ([Src/HelperFunctions/TeachingHome/teachingClo.js:303](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:303), P-3); `questionTypes` ([Src/HelperFunctions/Suggestions/suggestionProfile.js:129](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Suggestions/suggestionProfile.js:129), P-4) -> `safeParse`, `resolveQuestionType` ([Src/HelperFunctions/Questions/questionType.js:59](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Questions/questionType.js:59)); `cloMappings` ([Src/HelperFunctions/Obe/load/outcomes.js:186](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:186), P-5) -> `cloMappingFrom` -> `ploCode`; `questionTextsByClo` ([Src/HelperFunctions/Suggestions/suggestionProfile.js:100](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Suggestions/suggestionProfile.js:100), P-6) -> `questionCloMap` ([Src/HelperFunctions/Obe/load/outcomes.js:121](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:121), P-7) -> `cloMapFrom`, `parseDescription` ([Src/HelperFunctions/SubcomponentDocument/descriptionParser.js:188](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentDocument/descriptionParser.js:188)), `htmlText`.
26. `cloRows` ([Src/HelperFunctions/TeachingHome/teachingClo.js:379](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:379), overall and per question type), `bloomLevelOf` ([Src/HelperFunctions/Suggestions/suggestionProfile.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Suggestions/suggestionProfile.js:48)), `cloText` ([Src/HelperFunctions/Suggestions/suggestionProfile.js:154](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Suggestions/suggestionProfile.js:154)), `cloKeywords` ([Src/HelperFunctions/Suggestions/suggestionProfile.js:87](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Suggestions/suggestionProfile.js:87)) -> `topicWords` ([Src/HelperFunctions/Suggestions/suggestionProfile.js:69](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Suggestions/suggestionProfile.js:69)). Read only; the only side effect is the in-memory cache.

## SQL

### S-A1 to S-A4: actor guard

[Src/HelperFunctions/Authz/urddOwnership.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:40), run by `lookupUrdd`, when ownership was not already proved. Bound: `urdd`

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
[Src/HelperFunctions/Authz/urddOwnership.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:99), run by `ownerOfUrdd`, only when ownership failed. Bound: `urdd`

```sql
SELECT user_id AS userId, status
       FROM user_roles_designations_department
      WHERE user_role_designation_department_id = ?
      LIMIT 1
```
[Src/HelperFunctions/Authz/actingUrdd.js:47](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:47), run by `urddForUser`, only to substitute a stale URDD. Bound: `userId`

```sql
SELECT user_role_designation_department_id AS urdd
       FROM user_roles_designations_department
      WHERE user_id = ?
        AND status != 'inactive'
      ORDER BY user_role_designation_department_id
      LIMIT 1
```
[Src/HelperFunctions/Authz/actorGuard.js:55](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:55), run by `holdsPermission`, when the framework has not recorded the permission. Bound: `urdd`, permission names (`IN (?)`)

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
### P-1 to P-7: profile

[Src/HelperFunctions/TeachingHome/teachingClo.js:82](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:82), run by `courseExists`. Bound: `courseId`

```sql
SELECT course_id FROM courses WHERE course_id = ? AND status = 'active'
```
[Src/HelperFunctions/TeachingHome/teachingClo.js:362](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:362), run by `loadCourseCloIds`. Bound: `courseId`

```sql
SELECT DISTINCT cc.cloid
         FROM course_clos cc
         JOIN clo ON clo.cloid = cc.cloid AND clo.status = 'active'
        WHERE cc.course_id = ? AND cc.status = 'active'
```
[Src/HelperFunctions/TeachingHome/teachingClo.js:307](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingClo.js:307), run by `loadCloMeta`, when there is at least one CLO id. Bound: CLO ids

```sql
SELECT cloid, clonum, description, clodomain_name FROM clo WHERE cloid IN (?) AND status = 'active'
```
[Src/HelperFunctions/Suggestions/suggestionProfile.js:135](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Suggestions/suggestionProfile.js:135), run by `questionTypes`, when the evidence has question items. Bound: question ids

```sql
SELECT q.question_id, q.question_type, q.config, qs.options AS solution_options
         FROM questions q
         LEFT JOIN questionssolution qs ON qs.question_id = q.question_id AND qs.status != 'inactive'
        WHERE q.question_id IN (?)
```
[Src/HelperFunctions/Obe/load/outcomes.js:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:167), run by `cloMappings`; it appends the next fragment. Bound: CLO ids

```sql
SELECT m.clomapping_ploid, m.cloid, m.ploid, m.clointensity_name, p.plonum, p.ploname, p.program_id
       FROM clomappingplo m
       JOIN plo p ON p.ploid = m.ploid AND p.status = 'active'
      WHERE m.status = 'active'
```
[Src/HelperFunctions/Obe/load/outcomes.js:196](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:196), run by `cloMappings` (no `programId` here, so `extra` is empty). Bound: CLO ids. Source template, verbatim:

```sql
    `${CLO_MAPPINGS_SELECT} AND m.cloid IN (${ph(ids)})${extra}
      ORDER BY p.plonum, m.ploid, m.cloid`,
```
[Src/HelperFunctions/Suggestions/suggestionProfile.js:103](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Suggestions/suggestionProfile.js:103), run by `questionTextsByClo` (`DESCRIPTION_CHARS` 6000, `KEYWORD_QUESTIONS` 600). Bound: `courseId`

```sql
SELECT q.question_id, q.cloid, LEFT(q.description, ${DESCRIPTION_CHARS}) AS description
         FROM questions q
         JOIN subcomponents sc ON sc.sub_component_id = q.sub_component_id AND sc.status = 'active'
         JOIN classcomponent cc ON cc.component_id = sc.component_id AND cc.status = 'active'
        WHERE cc.course_id = ? AND q.status = 'active'
        ORDER BY q.question_id DESC
        LIMIT ${KEYWORD_QUESTIONS}
```
[Src/HelperFunctions/Obe/load/outcomes.js:128](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:128), run by `questionCloMap` without pre-read tags, when there are questions. Bound: question ids

```sql
SELECT question_id, cloid FROM question_clos WHERE status = 'active' AND question_id IN (${ph(ids)}) ORDER BY question_clo_id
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

**Tables read:** role/permission tables, `role_assignments`, `courses`, `plannedcourses`, `semesters`, `programs`, `obe_policies`, `classcomponent`, `subcomponents`, `questions`, `questionssolution`, `question_clos`, `course_clos`, `plannedcourse_clos`, `clo`, `clomappingplo`, `plo`, `subcomponentmarks`, `questionevaluations`, `enrollements`, `studentsemesters`, `students`, `users`, `information_schema.COLUMNS`. **Written:** none.

## Response, refusals, mismatches

`payload.return`: `{courseId, threshold, evidence{activities,students}, clos[]{cloid,description,level,levelFrom,avgPercent,students,questions,byType,keywords}, dictionaryVersion, dictionary|null}`; `total_count` = number of CLOs.

Refusals: 403 `E41` from the actor guard or the shared permission stage; HTTP 200 `return.error` for no identity, bad `course_id`, "You do not run this course.", unknown course, or "Could not load the suggestions.".

Mismatches: the web never sends `have`, so the whole dictionary is sent every time, and it uses none of the CLO profile the server builds (the costly part). The cache means mark changes can take 5 minutes to show.

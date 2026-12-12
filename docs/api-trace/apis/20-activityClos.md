# POST /api/obe/activity/clos

Sets the CLOs of an assessment's questions, with dry run and undo. Called by the Item screen's re-tag sheet ([ItemScreen.js:258](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:258)). POST only.

The shared 19-stage middleware runs around these steps: [request lifecycle](../00-request-lifecycle.md). Backend references are `Edarete_Node-trace` at `b8306b5e`. This is static reading: nothing was run.

## Web side

`ItemScreen`: `check` (Review, `dryRun: true`), `save` (`dryRun: false`), `revert` (Undo) -> `post` ([ItemScreen.js:239](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:239)) -> `callApi` -> `send`. Body: `sub_component_id`, `questions[{question_id, cloIds}]` (every question, with its picked CLOs), `dryRun`; Undo sends the saved `revert` object plus `dryRun: false`. Read: `questions[]` (`changed, questionId, label, before.clos[].cloCode, after.clos[].cloCode`), `revert`.

## API object

`ObeActivityClos_object` [Src/Apis/ProjectSpecificApis/Obe/OutcomeTags/ObeActivityClos.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/OutcomeTags/ObeActivityClos.js:32). Parameters on, pagination off, platform and access-token encryption, `verification.accessToken: true`, `otp: false`. `requestMethod: "POST"`, `permission: "update_obe_activityclos"`, `courseScope: {table: "subcomponents"}`. `queryPayload: ""`, `preProcessFunction: []`, `postProcessFunction` is the handler. Parameters ([Src/Apis/ProjectSpecificApis/Obe/OutcomeTags/ObeActivityClos.js:46](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/OutcomeTags/ObeActivityClos.js:46), all `req.body`): `sub_component_id` number required; `questions`, `cloIds` array; `dryRun` boolean. No validation lists.

## Execution order

1. **`__edareteActorGuard`** (pre-process added by the adapter, runs first) [Src/HelperFunctions/Authz/actorGuard.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:101), built by `makeActorGuardPreProcess` [Src/HelperFunctions/Authz/actorGuard.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:99). Takes `(req, decryptedPayload)`. Resolves the permission with `permissionFor` ([Src/HelperFunctions/CourseScope/courseScope.js:348](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:348)) = `update_obe_activityclos`. If env `URDD_IDENTITY=off` it returns. Requires `actionPerformerURDD` to be digits, proves it belongs to the token user, pins it into payload, query and body, then checks the grant. Refuses through `refuse` ([Src/HelperFunctions/Authz/actorGuard.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:34)): 403 `E41`, then throws.
2. `readMode` [Src/HelperFunctions/Authz/urddOwnership.js:86](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:86): reads env `URDD_IDENTITY` (default `enforce`).
3. `tokenUserId` [Src/HelperFunctions/Authz/actorGuard.js:41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:41): user id from `decodedToken`, else verifies the `accesstoken` header.
4. `callerOwnsUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147): returns `{ok}` without a query when `ownershipVerified` ([Src/HelperFunctions/Authz/urddOwnership.js:133](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133), using `getActingUrdd`) matches what the shared `actionPerformerValidator` already proved; else `urddBelongsToUser` ([Src/HelperFunctions/Authz/urddOwnership.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58)) -> `lookupUrdd` ([Src/HelperFunctions/Authz/urddOwnership.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38)), SQL S-A1.
5. Only when ownership fails: `classifyUrddForUser` ([Src/HelperFunctions/Authz/urddOwnership.js:117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:117)) -> `ownerOfUrdd` ([Src/HelperFunctions/Authz/urddOwnership.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:97), S-A2); for the caller's own stale URDD (or `warn` mode) `urddForUser` ([Src/HelperFunctions/Authz/actingUrdd.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44), S-A3) substitutes an active one.
6. `frameworkVerified` ([Src/HelperFunctions/Authz/actorGuard.js:93](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:93)): true when the shared permission stage already proved this permission for this URDD; otherwise `holdsPermission` ([Src/HelperFunctions/Authz/actorGuard.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:64), S-A4). No row: 403 `E41`.
7. **`__edareteCourseScope`** (second pre-process added by the adapter) [Src/HelperFunctions/CourseScope/courseScope.js:369](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:369), built by `makeCourseScopePreProcess` [Src/HelperFunctions/CourseScope/courseScope.js:361](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:361). Course-scope table: `subcomponents`. Sets `permission_results = null` and `permission_scope`, runs the guard, returns `{read, excludeTables}` (`read` only for GET). A guard refusal answers 403 `E41`.
8. `grantScopePart` ([Src/HelperFunctions/CourseScope/courseScope.js:127](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:127)) -> `resolveGrantScope` ([Src/HelperFunctions/CourseScope/courseScope.js:139](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:139)): runs S-S1 (or takes its rows pre-read with the caller statement, `contextRowsFor`), reduces them with `parseScopeCell` ([Src/HelperFunctions/CourseScope/courseScope.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:65)); with no explicit `course_id` scope it falls back to the courses the URDD is attached to (`courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147), env `COURSE_SCOPE_FROM_ATTACHMENT`), and for a course-scoped permission (`isCourseScopedPermission` [Src/HelperFunctions/CourseScope/courseScope.js:53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:53)) held by a teaching role (`roleForUrdd` [Src/HelperFunctions/CourseScope/courseScope.js:80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:80), S-S2; `courseGroupsForRole` [Src/HelperFunctions/Authz/courseRoleGrants.js:143](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:143)) narrows to no courses.
9. `courseScopeGuard` [Src/HelperFunctions/Authz/courseScopeGuard.js:204](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:204) (env `COURSE_SCOPE_GUARD`, default `enforce`): `scopedCourseIds` ([Src/HelperFunctions/Authz/courseScopeGuard.js:83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:83)), `excludedCourseIds`, `directlyNamedCourseIds` ([Src/HelperFunctions/Authz/courseScopeGuard.js:122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:122)) refuse a named course outside the scope; if an `id` is sent, `targetRowId` ([Src/HelperFunctions/Authz/courseScopeGuard.js:159](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:159)) and `targetTable` ([Src/HelperFunctions/Authz/courseScopeGuard.js:142](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:142)) feed `coursesForRow` ([Src/HelperFunctions/Authz/courseScopeGuard.js:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:167), S-S3) and refuse a row outside the scope. These endpoints send no `id`, so no row lookup runs.
10. Query payload: empty, wrapped by the course scope and escaping wrappers; nothing runs.
11. **Adapter post-process wrapper** [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349): calls `restoreEscapedValues` ([Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61)), then `obeActivityClos`; if it throws, `answerSscError` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56)) answers an `SSC:` code with its own status and rethrows; else `installEnvelope` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124)) hooks `res.json` so the handler result is merged into `payload` (not nested under `payload.return`), strips password keys with `stripSecrets` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111)), and re-encrypts.
12. `obeActivityClos` [Src/HelperFunctions/PostProcessingFunctions/Obe/obeActivityClos.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeActivityClos.js:43): the handler.
13. `obeReply` [Src/HelperFunctions/Obe/load/reply.js:45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/reply.js:45): takes `(req, decryptedPayload, errorMessage, work)`. Reads the URDD (none -> `NO_IDENTITY`), gives `work` an `input(name)` reader (query, payload, body), returns `{return: body, total_count, message}`; a throw becomes HTTP 200 `{error, code, message, fields}` through `codeOf` ([Src/HelperFunctions/Obe/load/reply.js:33](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/reply.js:33)) and `failBody` ([Src/HelperFunctions/Obe/load/reply.js:27](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/reply.js:27)); errors without a code get the endpoint's generic message.
14. `requireFeature("activityCloTags")` [Src/HelperFunctions/Obe/load/features.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/features.js:101) -> `featureMap`, `writesOff` (env `OBE_WRITES_OFF`) -> `FEATURE_DISABLED`.
15. `dryRunOf` ([Src/HelperFunctions/Obe/load/writes.js:35](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:35)) -> `truthy`. Exactly one of `questions` / `cloIds`, else `INVALID_PARAMETER`.
16. `subcomponentAccess` [Src/HelperFunctions/Obe/load/access.js:194](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:194): `intId`; `courseForSubcomponent` ([Src/HelperFunctions/Authz/studentEnrollment.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/studentEnrollment.js:48), A-1) -> `ACTIVITY_NOT_FOUND`; then `courseAccess`.
17. `courseAccess` [Src/HelperFunctions/Obe/load/access.js:92](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:92) (via `staffCourseAccess` [Src/HelperFunctions/Obe/load/access.js:189](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:189) and `requireStaff` [Src/HelperFunctions/Obe/load/access.js:184](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:184)): `coerceCourseId`; `courseAccessFacts` ([Src/HelperFunctions/Obe/load/access.js:156](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:156), SQL C-1: unscoped grants, course live, head of department, staff scope, assignment, enrolment), `parseJsonList`, `scopeCourseIds`. Order: global staff, HOD, staff, enrolment. Not staff -> `STAFF_ONLY`; none -> `NOT_YOUR_COURSE`; DB error -> `NOT_YOUR_COURSE`.
18. `requireCourseWrite` [Src/HelperFunctions/Obe/load/writes.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:61) with atom `update_questions`: runs `staffCourseAccess` again (C-1), reads the URDD's grants of the atom (W-1), `atomCoversCourse` ([Src/HelperFunctions/Obe/load/writes.js:47](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:47) -> `scopeCourseIds` [Src/HelperFunctions/Obe/load/writes.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:38), `parseJson`) else `NO_WRITE_ACCESS`; `assertUrdd` ([Src/HelperFunctions/Authz/actingUrdd.js:138](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:138) -> `lookupUrdd`) else `NO_IDENTITY`. Returns `{courseId, actorUrdd}`.
19. `courseInfo` ([Src/HelperFunctions/Obe/load/course.js:75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:75)): `hasPolicyTable` ([Src/HelperFunctions/Obe/load/policyStore.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:31) -> `hasColumn` [Src/HelperFunctions/Schema/hasColumn.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:29), I-1), then I-2; `COURSE_NOT_FOUND` when empty; `shapeInfo` ([Src/HelperFunctions/Obe/load/course.js:106](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:106): `streamOf` [Src/HelperFunctions/Obe/calc/courseStream.js:35](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/courseStream.js:35), `parseCreditHours`, `attachCarried`).
20. In parallel: `courseClos` ([Src/HelperFunctions/Obe/load/outcomes.js:69](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:69) -> `closFromRows` [Src/HelperFunctions/Obe/load/outcomes.js:51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:51)) and `gradedActivities` ([Src/HelperFunctions/Obe/load/marks.js:127](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:127) -> `gradedFor` [Src/HelperFunctions/Obe/load/marks.js:77](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:77), A-2; `mapActivity`, `kindOf`). Activity not found -> `ACTIVITY_NOT_GRADED`.
21. `questionsOf` ([Src/HelperFunctions/Obe/load/marks.js:211](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:211), A-3): none -> `NO_QUESTIONS`.
22. Validation: `arrayParam` ([Src/HelperFunctions/Obe/load/shape.js:222](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:222)), `intId` ([Src/HelperFunctions/Obe/load/shape.js:25](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:25)), `cloIdList` ([Src/HelperFunctions/PostProcessingFunctions/Obe/obeActivityClos.js:18](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeActivityClos.js:18), at most 20); question must belong to the activity, no duplicates; every CLO must be in the course set, else `INVALID_OUTCOME`.
23. `questionCloMap` ([Src/HelperFunctions/Obe/load/outcomes.js:121](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:121), A-4) -> `cloMapFrom` ([Src/HelperFunctions/Obe/load/outcomes.js:136](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:136)): current tags, falling back to `questions.cloid`. `sameSet` decides which questions changed.
24. Only when not a dry run and something changed: `withTransaction` [Src/HelperFunctions/Obe/load/writes.js:87](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:87): `projectDB` connection, `START TRANSACTION`, the callback, `COMMIT`, or `ROLLBACK` and rethrow; releases the connection. Per question: lock the row (A-5), re-read tags (A-6), `conflict` ([Src/HelperFunctions/Obe/load/writes.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:124)) if they differ, **delete all tags** (A-7), **insert** each (A-8), **update** `questions.cloid` (A-9), `affected` ([Src/HelperFunctions/Obe/load/writes.js:113](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:113)) must be 1.
25. `courseBlock` ([Src/HelperFunctions/Obe/load/course.js:154](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:154)), `labelOf`, `questionInObe` ([Src/HelperFunctions/Obe/load/shape.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:95)) build the reply with warnings and `revert`. No notifications, files or sockets.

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
### S-S1 to S-S3: course scope

[Src/HelperFunctions/CourseScope/courseScope.js:110](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:110), run by `resolveGrantScope` (or the pipeline's combined caller statement). Bound: `urdd`, permission names, `urdd`, `urdd`. `${SCOPE_ROWS_SQL}` and `${ASSIGNED_ROWS_SQL}` are the two fragments below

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
[Src/HelperFunctions/Authz/staffCourses.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:66), run by fragment of S-S1 and others. Bound: `urdd`

```sql
SELECT 'scope' AS kind, included_id, NULL AS course_id
       FROM user_role_designation_permissions
      WHERE user_role_designation_department_id = ?
        AND status != 'inactive'
        AND included_id IS NOT NULL
```
[Src/HelperFunctions/Authz/staffCourses.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:73), run by fragment of S-S1 and others. Bound: `urdd`

```sql
SELECT 'assigned' AS kind, NULL AS included_id, ra.scope_id AS course_id
       FROM role_assignments ra
       JOIN courses c ON c.course_id = ra.scope_id
      WHERE ra.urdd_id = ?
        AND ra.scope_type = 'course'
        AND ra.status != 'inactive'
        AND c.status = 'active'
```
[Src/HelperFunctions/CourseScope/courseScope.js:82](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:82), run by `roleForUrdd`, only when no course scope was found for a course-scoped permission. Bound: `urdd`

```sql
SELECT r.role_name
       FROM user_roles_designations_department ur
       JOIN roles_designations_department rdd
         ON rdd.role_designation_department_id = ur.role_designation_department_id
       JOIN roles r ON r.role_id = rdd.role_id
      WHERE ur.user_role_designation_department_id = ?
      LIMIT 1
```
[Src/HelperFunctions/Authz/courseResolution.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseResolution.js:48), run by `coursesForRow`, only when the request carries `id` and the scope is limited or has exclusions. Bound: the row id

```sql
SELECT cc.course_id
            FROM subcomponents sc
            JOIN classcomponent cc ON cc.component_id = sc.component_id
           WHERE sc.sub_component_id = ?
```
### C-1: course access facts

[Src/HelperFunctions/Obe/load/access.js:123](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:123), run by `courseAccessFacts` (parameters from `courseAccessFactsParams`). Bound: `urdd,'list_subcomponentmarks',urdd,'view_obe_datahealth',courseId,urdd,courseId,urdd,urdd,courseId,urdd,courseId`. The `${...}` pieces follow

```sql
SELECT EXISTS (${UNSCOPED_GRANT_SQL}) AS g_read,
            EXISTS (${UNSCOPED_GRANT_SQL}) AS g_obe,
            EXISTS (SELECT 1 FROM courses WHERE course_id = ? AND status != 'inactive') AS course_live,
            ${HOD_OF_COURSE_SQL} AS hod,
            (SELECT JSON_ARRAYAGG(sr.included_id) FROM (${SCOPE_ROWS_SQL}) sr) AS scopes,
            EXISTS (SELECT 1 FROM (${ASSIGNED_ROWS_SQL}) ar WHERE ar.course_id = ?) AS assigned,
            (SELECT er.enrollement_id FROM (${ENROLMENT_FOR_STUDENT_SQL}) er) AS enrolment_id
```
[Src/HelperFunctions/Obe/load/access.js:51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:51), run by fragment of C-1. Bound: `urdd`, permission name

```sql
SELECT 1
       FROM user_role_designation_permissions urdp
       JOIN permissions p ON p.permission_id = urdp.permission_id
       JOIN user_roles_designations_department ur
         ON ur.user_role_designation_department_id = urdp.user_role_designation_department_id
      WHERE urdp.user_role_designation_department_id = ?
        AND p.permission_name = ?
        AND urdp.included_id IS NULL
        AND urdp.status <> 'inactive'
        AND ur.status <> 'inactive'
      LIMIT 1
```
[Src/HelperFunctions/Authz/departmentScope.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:38), run by fragment of C-1. Bound: `urdd`, `courseId`

```sql
EXISTS (SELECT 1 FROM ${HOD_JOIN}
        AND ur.user_role_designation_department_id = ?
        AND rdd.department_id = (SELECT p.department_id FROM ${CHAIN} WHERE c.course_id = ? AND c.status <> 'inactive' LIMIT 1))
```
[Src/HelperFunctions/Authz/departmentScope.js:25](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:25), run by fragment of the HOD part. Bound: none

```sql
user_roles_designations_department ur
       JOIN roles_designations_department rdd
         ON rdd.role_designation_department_id = ur.role_designation_department_id AND rdd.status <> 'inactive'
       JOIN roles r ON r.role_id = rdd.role_id AND r.status <> 'inactive'
      WHERE ur.status <> 'inactive'
        AND LOWER(TRIM(r.role_name)) = 'hod'
        AND rdd.department_id IS NOT NULL
```
[Src/HelperFunctions/Authz/departmentScope.js:19](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:19), run by fragment of the HOD part. Bound: none

```sql
courses c
       JOIN plannedcourses pc ON pc.planned_course_id = c.planned_course_id AND pc.status <> 'inactive'
       JOIN semesters s ON s.semester_id = pc.semester_id AND s.status <> 'inactive'
       JOIN programs p ON p.program_id = s.program_id AND p.status <> 'inactive'
```
[Src/HelperFunctions/Authz/staffCourses.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:66), run by fragment of C-1. Bound: `urdd`

```sql
SELECT 'scope' AS kind, included_id, NULL AS course_id
       FROM user_role_designation_permissions
      WHERE user_role_designation_department_id = ?
        AND status != 'inactive'
        AND included_id IS NOT NULL
```
[Src/HelperFunctions/Authz/staffCourses.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:73), run by fragment of C-1. Bound: `urdd`

```sql
SELECT 'assigned' AS kind, NULL AS included_id, ra.scope_id AS course_id
       FROM role_assignments ra
       JOIN courses c ON c.course_id = ra.scope_id
      WHERE ra.urdd_id = ?
        AND ra.scope_type = 'course'
        AND ra.status != 'inactive'
        AND c.status = 'active'
```
[Src/HelperFunctions/Authz/studentEnrollment.js:72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/studentEnrollment.js:72), run by fragment of C-1. Bound: `urdd`, `courseId`

```sql
SELECT e.enrollement_id
       FROM enrollements e
       JOIN studentsemesters ss
         ON ss.student_semester_id = e.student_semester_id AND ss.status != 'inactive'
       JOIN students s ON s.student_user_id = ss.student_user_id
       -- A deleted course is courses.status = 'inactive' with its enrolments
       -- left active (so re-activating restores the class). To a student that
       -- course no longer exists: not in the sidebar, not openable by URL.
       JOIN courses c ON c.course_id = e.course_id AND c.status != 'inactive'
      WHERE s.urdd_id = ?
        AND e.course_id = ?
        AND e.status != 'inactive'
        AND (s.student_user_id IS NULL OR s.status <> 'inactive')
      LIMIT 1
```
### W-1: write permission

[Src/HelperFunctions/Obe/load/writes.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:64), run by `requireCourseWrite`. Bound: `urdd`, atom

```sql
SELECT urdp.included_id, urdp.excluded_id
       FROM user_role_designation_permissions urdp
       JOIN permissions p ON p.permission_id = urdp.permission_id
       JOIN user_roles_designations_department ur
         ON ur.user_role_designation_department_id = urdp.user_role_designation_department_id
      WHERE urdp.user_role_designation_department_id = ?
        AND p.permission_name = ?
        AND urdp.status <> 'inactive'
        AND ur.status <> 'inactive'
```
`assertUrdd` runs the same `lookupUrdd` statement as S-A1.

### I-1, I-2: course info

[Src/HelperFunctions/Schema/hasColumn.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:48), run by I-1 `probeColumn`, when not cached. Bound: `obe_policies`, `obe_policy_id`

```sql
SELECT 1 AS present
         FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?
        LIMIT 1
```
[Src/HelperFunctions/Obe/load/course.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:43), run by I-2 `courseInfo`; `courseInfo` appends `WHERE c.course_id = ? LIMIT 1`, and the policy sub-select is included only when `obe_policies` exists. Bound: `courseId`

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
[Src/HelperFunctions/Obe/load/course.js:41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:41), run by fragment of I-2. Bound: none

```sql
JSON_OBJECT('o', ${linkId}, 'cloid', ${alias}.cloid, 'clonum', cl.clonum, 'clodomain_name', cl.clodomain_name,
                 'description', cl.description, 'clo_status', cl.status)
```
### A-1 to A-4: reads

[Src/HelperFunctions/Authz/studentEnrollment.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/studentEnrollment.js:50), run by A-1 `courseForSubcomponent`. Bound: `subComponentId`

```sql
SELECT cc.course_id
       FROM subcomponents sc
       JOIN classcomponent cc ON cc.component_id = sc.component_id
      WHERE sc.sub_component_id = ?
      LIMIT 1
```
[Src/HelperFunctions/Obe/load/marks.js:83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:83), run by `gradedFor` (`withQuestions` false here, so the `questions` parts are left out). Bound: course ids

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
[Src/HelperFunctions/ComponentTypes/componentTypes.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/ComponentTypes/componentTypes.js:147), run by fragment `gradedComponentSql` (`values` = the graded type and kind names). Bound: none

```sql
LOWER(TRIM(${alias}.component_type)) IN (${values})
```
[Src/HelperFunctions/Obe/load/marks.js:215](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:215), run by A-3 `questionsOf`. Bound: activity id

```sql
SELECT question_id, sub_component_id, question_num, question_marks, cloid, config
       FROM questions
      WHERE status = 'active' AND sub_component_id IN (${ph(ids)})
      ORDER BY sub_component_id, question_id
```
[Src/HelperFunctions/Obe/load/outcomes.js:128](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:128), run by A-4 `questionCloMap`. Bound: question ids

```sql
SELECT question_id, cloid FROM question_clos WHERE status = 'active' AND question_id IN (${ph(ids)}) ORDER BY question_clo_id
```
### A-5 to A-9: writes (inside the transaction, per changed question)

### Transaction statements

[Src/HelperFunctions/Obe/load/writes.js:93](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:93), run by `withTransaction`. Bound: none

```sql
START TRANSACTION
```
[Src/HelperFunctions/Obe/load/writes.js:96](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:96), run by `withTransaction`, on success. Bound: none

```sql
COMMIT
```
[Src/HelperFunctions/Obe/load/writes.js:102](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:102), run by `withTransaction`, on error. Bound: none

```sql
ROLLBACK
```
[Src/HelperFunctions/PostProcessingFunctions/Obe/obeActivityClos.js:103](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeActivityClos.js:103), run by A-5. Bound: question id, activity id

```sql
SELECT question_id, cloid FROM questions WHERE question_id = ? AND sub_component_id = ? AND status = 'active' FOR UPDATE
```
[Src/HelperFunctions/PostProcessingFunctions/Obe/obeActivityClos.js:105](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeActivityClos.js:105), run by A-6. Bound: question id

```sql
SELECT cloid FROM question_clos WHERE question_id = ? AND status = 'active' ORDER BY question_clo_id
```
[Src/HelperFunctions/PostProcessingFunctions/Obe/obeActivityClos.js:112](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeActivityClos.js:112), run by A-7. Bound: question id

```sql
DELETE FROM question_clos WHERE question_id = ?
```
[Src/HelperFunctions/PostProcessingFunctions/Obe/obeActivityClos.js:115](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeActivityClos.js:115), run by A-8, once per new CLO. Bound: question id, CLO id, actor, actor

```sql
INSERT IGNORE INTO question_clos (question_id, cloid, status, created_by, updated_by, created_at, updated_at) VALUES (?, ?, 'active', ?, ?, NOW(), NOW())
```
[Src/HelperFunctions/PostProcessingFunctions/Obe/obeActivityClos.js:119](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeActivityClos.js:119), run by A-9. Bound: first CLO or NULL, actor, question id

```sql
UPDATE questions SET cloid = ?, updated_by = ?, updated_at = NOW() WHERE question_id = ? AND status = 'active'
```
**Tables read:** role/permission tables, `role_assignments`, `courses`, `plannedcourses`, `semesters`, `programs`, `obe_policies`, `course_clos`, `plannedcourse_clos`, `clo`, `classcomponent`, `subcomponents`, `questions`, `question_clos`, `enrollements`, `studentsemesters`, `students`. **Written:** `question_clos` (delete, insert), `questions`.

## Response, refusals, mismatches

`payload.return`: `{activity, course, dryRun, changed, written, questions[], before, after, revert{sub_component_id, questions[]}, warnings}`. Refusals: 403 `E41` (actor guard, scope); otherwise HTTP 200 `return.error` with `FEATURE_DISABLED, INVALID_PARAMETER, ACTIVITY_NOT_FOUND, ACTIVITY_NOT_GRADED, NOT_YOUR_COURSE, STAFF_ONLY, NO_WRITE_ACCESS, NO_IDENTITY, NO_QUESTIONS, INVALID_OUTCOME, WRITE_CONFLICT, COURSE_NOT_FOUND, OBE_ERROR`.

Possible mismatch (inferred, not run): the web sends every question's `cloIds`, and the server validates all of them against the course CLO set ([Src/HelperFunctions/PostProcessingFunctions/Obe/obeActivityClos.js:84](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeActivityClos.js:84)), not only the changed ones. A question that already carries a CLO the course does not list (the `CLO_TAG_NOT_IN_COURSE` case) makes the whole save fail with `INVALID_OUTCOME` until that question is also changed. Undo to such an old tag fails the same way.

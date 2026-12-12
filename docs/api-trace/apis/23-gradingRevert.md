# POST /api/obe/course/grading/revert

Undoes a publish. Called by the Grades view's Undo ([CourseGrades.js:210](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseGrades.js:210)). POST only.

The shared 19-stage middleware runs around these steps: [request lifecycle](../00-request-lifecycle.md). Backend references are `Edarete_Node-trace` at `b8306b5e`. This is static reading: nothing was run.

## Web side

`undoPublish` -> `callApi` -> `send`. Body is the publish reply's `revert` as is: `course_id`, `rows[{enrollment_id, expected, restore}]`. No reply field is read.

## API object

`ObeCourseGradingRevert_object` [Src/Apis/ProjectSpecificApis/Obe/GradingPublish/ObeCourseGradingRevert.js:18](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/GradingPublish/ObeCourseGradingRevert.js:18). Parameters on, pagination off, platform and access-token encryption, `verification.accessToken: true`, `otp: false`. `requestMethod: "POST"`, `permission: "revert_obe_grades"`, `courseScope: {table: "courses"}`. `queryPayload: ""`, `preProcessFunction: []`, `postProcessFunction` is the handler. Parameters ([Src/Apis/ProjectSpecificApis/Obe/GradingPublish/ObeCourseGradingRevert.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/GradingPublish/ObeCourseGradingRevert.js:32), all `req.body`): `course_id` number required; `rows` array required; `dryRun` boolean. No validation lists.

## Execution order

1. **`__edareteActorGuard`** (pre-process added by the adapter, runs first) [Src/HelperFunctions/Authz/actorGuard.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:101), built by `makeActorGuardPreProcess` [Src/HelperFunctions/Authz/actorGuard.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:99). Takes `(req, decryptedPayload)`. Resolves the permission with `permissionFor` ([Src/HelperFunctions/CourseScope/courseScope.js:348](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:348)) = `revert_obe_grades`. If env `URDD_IDENTITY=off` it returns. Requires `actionPerformerURDD` to be digits, proves it belongs to the token user, pins it into payload, query and body, then checks the grant. Refuses through `refuse` ([Src/HelperFunctions/Authz/actorGuard.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:34)): 403 `E41`, then throws.
2. `readMode` [Src/HelperFunctions/Authz/urddOwnership.js:86](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:86): reads env `URDD_IDENTITY` (default `enforce`).
3. `tokenUserId` [Src/HelperFunctions/Authz/actorGuard.js:41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:41): user id from `decodedToken`, else verifies the `accesstoken` header.
4. `callerOwnsUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147): returns `{ok}` without a query when `ownershipVerified` ([Src/HelperFunctions/Authz/urddOwnership.js:133](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133), using `getActingUrdd`) matches what the shared `actionPerformerValidator` already proved; else `urddBelongsToUser` ([Src/HelperFunctions/Authz/urddOwnership.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58)) -> `lookupUrdd` ([Src/HelperFunctions/Authz/urddOwnership.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38)), SQL S-A1.
5. Only when ownership fails: `classifyUrddForUser` ([Src/HelperFunctions/Authz/urddOwnership.js:117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:117)) -> `ownerOfUrdd` ([Src/HelperFunctions/Authz/urddOwnership.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:97), S-A2); for the caller's own stale URDD (or `warn` mode) `urddForUser` ([Src/HelperFunctions/Authz/actingUrdd.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44), S-A3) substitutes an active one.
6. `frameworkVerified` ([Src/HelperFunctions/Authz/actorGuard.js:93](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:93)): true when the shared permission stage already proved this permission for this URDD; otherwise `holdsPermission` ([Src/HelperFunctions/Authz/actorGuard.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:64), S-A4). No row: 403 `E41`.
7. **`__edareteCourseScope`** (second pre-process added by the adapter) [Src/HelperFunctions/CourseScope/courseScope.js:369](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:369), built by `makeCourseScopePreProcess` [Src/HelperFunctions/CourseScope/courseScope.js:361](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:361). Course-scope table: `courses`. Sets `permission_results = null` and `permission_scope`, runs the guard, returns `{read, excludeTables}` (`read` only for GET). A guard refusal answers 403 `E41`.
8. `grantScopePart` ([Src/HelperFunctions/CourseScope/courseScope.js:127](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:127)) -> `resolveGrantScope` ([Src/HelperFunctions/CourseScope/courseScope.js:139](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:139)): runs S-S1 (or takes its rows pre-read with the caller statement, `contextRowsFor`), reduces them with `parseScopeCell` ([Src/HelperFunctions/CourseScope/courseScope.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:65)); with no explicit `course_id` scope it falls back to the courses the URDD is attached to (`courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147), env `COURSE_SCOPE_FROM_ATTACHMENT`), and for a course-scoped permission (`isCourseScopedPermission` [Src/HelperFunctions/CourseScope/courseScope.js:53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:53)) held by a teaching role (`roleForUrdd` [Src/HelperFunctions/CourseScope/courseScope.js:80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:80), S-S2; `courseGroupsForRole` [Src/HelperFunctions/Authz/courseRoleGrants.js:143](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:143)) narrows to no courses.
9. `courseScopeGuard` [Src/HelperFunctions/Authz/courseScopeGuard.js:204](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:204) (env `COURSE_SCOPE_GUARD`, default `enforce`): `scopedCourseIds` ([Src/HelperFunctions/Authz/courseScopeGuard.js:83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:83)), `excludedCourseIds`, `directlyNamedCourseIds` ([Src/HelperFunctions/Authz/courseScopeGuard.js:122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:122)) refuse a named course outside the scope; if an `id` is sent, `targetRowId` ([Src/HelperFunctions/Authz/courseScopeGuard.js:159](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:159)) and `targetTable` ([Src/HelperFunctions/Authz/courseScopeGuard.js:142](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:142)) feed `coursesForRow` ([Src/HelperFunctions/Authz/courseScopeGuard.js:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:167), S-S3) and refuse a row outside the scope. These endpoints send no `id`, so no row lookup runs.
10. Query payload: empty, wrapped by the course scope and escaping wrappers; nothing runs.
11. **Adapter post-process wrapper** [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349): calls `restoreEscapedValues` ([Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61)), then `obeCourseGradingRevert`; if it throws, `answerSscError` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56)) answers an `SSC:` code with its own status and rethrows; else `installEnvelope` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124)) hooks `res.json` so the handler result is merged into `payload` (not nested under `payload.return`), strips password keys with `stripSecrets` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111)), and re-encrypts.
12. `obeCourseGradingRevert` [Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseGradingRevert.js:16](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseGradingRevert.js:16): the handler.
13. `obeReply` [Src/HelperFunctions/Obe/load/reply.js:45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/reply.js:45): takes `(req, decryptedPayload, errorMessage, work)`. Reads the URDD (none -> `NO_IDENTITY`), gives `work` an `input(name)` reader (query, payload, body), returns `{return: body, total_count, message}`; a throw becomes HTTP 200 `{error, code, message, fields}` through `codeOf` ([Src/HelperFunctions/Obe/load/reply.js:33](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/reply.js:33)) and `failBody` ([Src/HelperFunctions/Obe/load/reply.js:27](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/reply.js:27)); errors without a code get the endpoint's generic message.
14. `requireFeature("gradingPublish")` ([Src/HelperFunctions/Obe/load/features.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/features.js:101)); `dryRunOf` ([Src/HelperFunctions/Obe/load/writes.js:35](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:35)); `arrayParam` ([Src/HelperFunctions/Obe/load/shape.js:222](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:222)): 1 to 2000 rows; `intId` ([Src/HelperFunctions/Obe/load/shape.js:25](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:25)), no duplicates, `validGrade` -> `INVALID_PARAMETER`.
15. `requireCourseWrite` [Src/HelperFunctions/Obe/load/writes.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:61) with atom `update_enrollements`: runs `staffCourseAccess` again (C-1), reads the URDD's grants of the atom (W-1), `atomCoversCourse` ([Src/HelperFunctions/Obe/load/writes.js:47](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:47) -> `scopeCourseIds` [Src/HelperFunctions/Obe/load/writes.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:38), `parseJson`) else `NO_WRITE_ACCESS`; `assertUrdd` ([Src/HelperFunctions/Authz/actingUrdd.js:138](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:138) -> `lookupUrdd`) else `NO_IDENTITY`. Returns `{courseId, actorUrdd}`.
16. `courseAccess` [Src/HelperFunctions/Obe/load/access.js:92](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:92) (via `staffCourseAccess` [Src/HelperFunctions/Obe/load/access.js:189](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:189) and `requireStaff` [Src/HelperFunctions/Obe/load/access.js:184](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:184)): `coerceCourseId`; `courseAccessFacts` ([Src/HelperFunctions/Obe/load/access.js:156](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:156), SQL C-1: unscoped grants, course live, head of department, staff scope, assignment, enrolment), `parseJsonList`, `scopeCourseIds`. Order: global staff, HOD, staff, enrolment. Not staff -> `STAFF_ONLY`; none -> `NOT_YOUR_COURSE`; DB error -> `NOT_YOUR_COURSE`.
17. Read current grades (V-1); an id that is not an active enrolment of the course -> `INVALID_PARAMETER`. Per row: already `restore` = unchanged; not equal to `expected` -> `WRITE_CONFLICT`.
18. Real run: `withTransaction` [Src/HelperFunctions/Obe/load/writes.js:87](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:87): `projectDB` connection, `START TRANSACTION`, the callback, `COMMIT`, or `ROLLBACK` and rethrow; releases the connection. Lock (V-2), re-compare, **update** (V-3).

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
[Src/HelperFunctions/Authz/courseResolution.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseResolution.js:38), run by `coursesForRow`, only when the request carries `id` and the scope is limited or has exclusions. Bound: the row id

```sql
SELECT course_id FROM courses WHERE course_id = ?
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

### V-1 to V-3

[Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseGradingRevert.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseGradingRevert.js:38), run by V-1. Bound: `courseId`, enrolment ids

```sql
SELECT enrollement_id, grade FROM enrollements WHERE course_id = ? AND status = 'active' AND enrollement_id IN (${ph(ids)})
```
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
[Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseGradingRevert.js:52](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseGradingRevert.js:52), run by V-2, in the transaction. Bound: `courseId`, enrolment ids

```sql
SELECT enrollement_id, grade FROM enrollements WHERE course_id = ? AND status = 'active' AND enrollement_id IN (${ph(todo.map((d) => d.enrollmentId))}) FOR UPDATE
```
[Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseGradingRevert.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseGradingRevert.js:56), run by V-3, per row to restore. Bound: old grade, actor, enrolment id, `courseId`

```sql
UPDATE enrollements SET grade = ?, updated_by = ?, updated_at = NOW() WHERE enrollement_id = ? AND course_id = ? AND status = 'active'
```
**Tables read:** role/permission tables, `role_assignments`, `courses`, `plannedcourses`, `semesters`, `programs`, `enrollements`, `studentsemesters`, `students`. **Written:** `enrollements`.

## Response, refusals, mismatches

`payload.return`: `{course{courseId}, dryRun, written, wouldWrite, unchanged, diff[]}`. Refusals: 403 `E41`; HTTP 200 `return.error` with `FEATURE_DISABLED, INVALID_PARAMETER, NO_WRITE_ACCESS, NO_IDENTITY, WRITE_CONFLICT, OBE_ERROR`.

Mismatch (already in 02-endpoints): a publish that wrote nothing returns `rows: []`, the web still offers Undo, and the server refuses an empty array ([Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseGradingRevert.js:21](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseGradingRevert.js:21)).

# `DELETE /api/teaching/component/delete`

Soft-deletes one empty component and returns the new graded weight total. Called by the Edit component screen.

All backend references are `Edarete_Node` `b8306b5e`; web references are the working tree. Static reading only: nothing was run. Sealed (`VITE_BACKEND=edarete`) mode is assumed. The 19 shared middleware stages are in [00-request-lifecycle.md](../00-request-lifecycle.md) and are not repeated here.

## Web side

`ComponentFormScreen` "Delete" after a confirm dialog ([ComponentFormScreen.js:240](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ComponentFormScreen.js:240)), query `component_id`, no body.

Chain: screen `send(request)` helper -> [index.js:235](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:235) `callApi` (adds token and URDD, retries a GET once if the server was never reached, signs out on 401) -> [client.js:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:144) `send` (adds `actionPerformerURDD`, seals, `version=1.0`; throws `ApiError` on non-2xx or on `return.error`). The reply body is not read; only success or the error message. On success the screen returns to the course, which reloads.

## API object

`global.TeachingComponentDelete_object`, [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentDelete.js:46-81](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentDelete.js:46).
- `parameters: true`, `pagination: false`; encryption and access token on; no OTP; `queryPayload: ""`.
- `requestMethod: "DELETE"`, `permission: "delete_classcomponent"`, `courseScope: false`.
- Params: `component_id` number, query, not required.

The object is not used as written. At boot the framework adapter rewrites it ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:312-417](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:312)): the singular `preProcessFunction` is copied to `preProcessFunctions` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:325-328](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:325)), `database: "mainDb"` is removed ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:336-338](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:336)), the post-process is wrapped ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:344-368](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:344)) and, when a `permission` is declared, two guard steps are put first ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371-377](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371)).

## Execution order

1. **Pre-process 1: actor guard** (`__edareteActorGuard`), built by `makeActorGuardPreProcess` [Src/HelperFunctions/Authz/actorGuard.js:99-156](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:99). Takes `req`, `decryptedPayload`; returns null.
- `permissionFor(declared, req)` [Src/HelperFunctions/CourseScope/courseScope.js:348](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:348) (with `operationFor` [Src/HelperFunctions/CourseScope/courseScope.js:339](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:339)) gives `delete_classcomponent`.
- `readMode("URDD_IDENTITY","enforce")` [Src/HelperFunctions/Authz/urddOwnership.js:86-89](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:86); `off` skips the whole guard.
- `actionPerformerURDD` must be all digits, else `refuse` (403 `E41`).
- `tokenUserId(req, decryptedPayload)` [Src/HelperFunctions/Authz/actorGuard.js:41-52](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:41): decoded token's user id, else verifies the `accesstoken` header.
- `callerOwnsUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:147-150](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147) -> `ownershipVerified` [Src/HelperFunctions/Authz/urddOwnership.js:133-139](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133) (no read when the shared pipeline already proved ownership), else `urddBelongsToUser` [Src/HelperFunctions/Authz/urddOwnership.js:58-79](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58) -> `lookupUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:38-53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38) (SQL: lookupUrdd).
- Not owned: `classifyUrddForUser` [Src/HelperFunctions/Authz/urddOwnership.js:117-122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:117) -> `ownerOfUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:97-106](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:97); own but stale (or, in `warn` mode, anything but another user's) is replaced by `urddForUser` [Src/HelperFunctions/Authz/actingUrdd.js:44-56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44); otherwise `refuse` "that actionPerformerURDD is not yours".
- Pins the checked URDD on `decryptedPayload`, `req.query`, `req.body`.
- `frameworkVerified` [Src/HelperFunctions/Authz/actorGuard.js:93-97](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:93) skips the next read when the shared permission check already proved the atom; else `holdsPermission` [Src/HelperFunctions/Authz/actorGuard.js:64-67](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:64) (SQL: holdsPermission). Missing atom -> `refuse`.
- `refuse` [Src/HelperFunctions/Authz/actorGuard.js:34-39](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:34): `LogError(res, 403, "permissionHandler", message, "E41")` writes the error reply and log, then throws.
2. **Pre-process 2: course scope** (`makeCourseScopePreProcess`, [Src/HelperFunctions/CourseScope/courseScope.js:361](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:361)). The object declares `courseScope: false`, so its inner `ask` returns null and the step does nothing and runs no SQL; its `contextRead` / `discardsPermissionResults` hooks also answer null / false.
3. **Query step.** `queryPayload` is `""`: the framework resolver runs no endpoint SQL (the adapter wraps the empty value, still empty).
4. **Post-process wrapper** (adapter) [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349-366](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349): `restoreEscapedValues(dp)` [Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61), clears the (empty) query output, calls the handler, then `installEnvelope` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124-156](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124), which re-shapes the outgoing body so the handler's `return` / `total_count` / `message` sit at payload level and runs `stripSecrets` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111-122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111) (drops `*password` keys). A handler throw carrying `SSC: Exx` is turned into its status by `answerSscError` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56-66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56).
5. **`deleteComponent`** [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentDelete.js:27-44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentDelete.js:27):
   1. `claimedUrdd(req, dp)` [Src/HelperFunctions/TeachingHome/teachingAccess.js:26-29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:26): body then query `actionPerformerURDD`, or null. `tokenUserId(dp)` [Src/HelperFunctions/TeachingHome/teachingAccess.js:20-23](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:20): `decodedToken.userId ?? id ?? dp.userId`. `coerceCourseId(value)` [Src/HelperFunctions/Authz/courseReadAccess.js:50-57](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseReadAccess.js:50): digits-only positive safe integer, else null (used for every id here). The id is read from the query first.
   2. `findComponent` [Src/HelperFunctions/TeachingHome/teachingComponent.js:274-294](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:274) (`num` [Src/HelperFunctions/Student/assessmentAnalytics.js:21-25](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:21)) -> "does not exist or has been removed".
   3. `runsCourse({urdd, userId, courseId})` [Src/HelperFunctions/TeachingHome/teachingAccess.js:32-36](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:32): true for course staff or a super admin.
   - `courseIdsForUrdd(urdd, conn, req)` [Src/HelperFunctions/Authz/staffCourses.js:153-155](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:153) -> `staffSourceRows` [Src/HelperFunctions/Authz/staffCourses.js:95-101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:95) (reads SQL: staff sources) -> `courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147-150](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147) -> `scopedFrom` / `assignedFrom` [Src/HelperFunctions/Authz/staffCourses.js:121-122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:121) -> `scopeCourseIds` [Src/HelperFunctions/Authz/staffCourses.js:58-63](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:58) -> `parseScope` ([Src/HelperFunctions/CourseStaff/courseStaff.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:130), tolerant parser of `included_id`).
   - Not staff: `isSuperAdmin({userId, urdd})` [Src/HelperFunctions/Authz/superAdmin.js:64-75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:64) (SQL: super admin); any query error answers false. False -> "You do not run this course."
   4. `requireActingUrdd(dp, req, "removing a course component")` [Src/HelperFunctions/Authz/actingUrdd.js:116-126](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:116): the URDD for `created_by`/`updated_by`; throws if none. -> `resolveActingUrdd` [Src/HelperFunctions/Authz/actingUrdd.js:76-96](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:76) -> `lookupUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:38-53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38) on the declared URDD, else `urddForUser(dp.userId)` [Src/HelperFunctions/Authz/actingUrdd.js:44-56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44).
   5. `removeComponent({component, actor})` [Src/HelperFunctions/TeachingHome/teachingComponent.js:395-424](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:395):
      - `hasColumn` [Src/HelperFunctions/Schema/hasColumn.js:29-38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:29) (-> `probeColumn` [Src/HelperFunctions/Schema/hasColumn.js:40-61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:40)) for `classcomponent_clos.cloid` and `courses.outline`.
      - `withTransaction(fn)` [Src/HelperFunctions/Obe/load/writes.js:87-111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:87): `projectDB()` connection, `START TRANSACTION`, `COMMIT` or `ROLLBACK`, release. Inside: lock course row, lock component (`gone` if missing), `activeItemCount(id, q)` [Src/HelperFunctions/TeachingHome/teachingComponent.js:297-300](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:297) (`hasItems` if > 0), deactivate the component, deactivate its ticks, and rewrite `courses.outline` when `outlineWithoutComponent` [Src/HelperFunctions/TeachingHome/teachingComponent.js:431-451](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:431) finds a week naming it (drops `componentId`, bumps `revision`).
      - `gradedWeightTotal(courseId)` [Src/HelperFunctions/TeachingHome/teachingComponent.js:207-220](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:207) -> `kindOf`, `num` [Src/HelperFunctions/Student/assessmentAnalytics.js:21-25](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:21).
   6. Errors: `hasItems` / `gone` messages; else "Could not remove the component." `fail(message)` [Src/HelperFunctions/TeachingHome/teachingAccess.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:73): `{ return: { error: true, message }, total_count: 0, message: "Error" }` (HTTP 200).

## SQL

[Src/HelperFunctions/Authz/urddOwnership.js:39-49](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:39), run by `lookupUrdd`, by the actor guard, only when the pipeline did not already prove ownership. Bound: `urdd`.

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

[Src/HelperFunctions/Authz/urddOwnership.js:98-102](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:98), run by `ownerOfUrdd`, only when the ownership check fails. Bound: `urdd`.

```sql
SELECT user_id AS userId, status
       FROM user_roles_designations_department
      WHERE user_role_designation_department_id = ?
      LIMIT 1
```

[Src/HelperFunctions/Authz/actingUrdd.js:47-52](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:47), run by `urddForUser`, only when a stale or (warn mode) unknown URDD is being substituted. Bound: token `userId`.

```sql
SELECT user_role_designation_department_id AS urdd
       FROM user_roles_designations_department
      WHERE user_id = ?
        AND status != 'inactive'
      ORDER BY user_role_designation_department_id
      LIMIT 1
```

[Src/HelperFunctions/Authz/actorGuard.js:55-62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:55), run by `holdsPermission`, when the shared permission check did not already record the atom. Bound: `urdd`, `[permission]`.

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

[Src/HelperFunctions/TeachingHome/teachingComponent.js:277-281](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:277), run by `findComponent`, always. Bound: `componentId`.

```sql
SELECT cc.component_id, cc.course_id, cc.component_name, cc.component_type, cc.weightage, cc.component_policy
         FROM classcomponent cc
         JOIN courses c ON c.course_id = cc.course_id AND c.status = 'active'
        WHERE cc.component_id = ? AND cc.status = 'active'
        LIMIT 1
```
[Src/HelperFunctions/Authz/staffCourses.js:66-70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:66), run by `staffSourceRows (first arm of STAFF_SOURCE_SQL)`, always. Bound: `urdd`.

```sql
SELECT 'scope' AS kind, included_id, NULL AS course_id
       FROM user_role_designation_permissions
      WHERE user_role_designation_department_id = ?
        AND status != 'inactive'
        AND included_id IS NOT NULL
```

[Src/HelperFunctions/Authz/staffCourses.js:73-79](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:73), run by `staffSourceRows (second arm)`, always. Bound: `urdd`.

```sql
SELECT 'assigned' AS kind, NULL AS included_id, ra.scope_id AS course_id
       FROM role_assignments ra
       JOIN courses c ON c.course_id = ra.scope_id
      WHERE ra.urdd_id = ?
        AND ra.scope_type = 'course'
        AND ra.status != 'inactive'
        AND c.status = 'active'
```

The two are joined with `UNION ALL` ([Src/HelperFunctions/Authz/staffCourses.js:87-89](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:87)).

[Src/HelperFunctions/Authz/superAdmin.js:31-43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:31), run by `isSuperAdmin`, only when the course is not in the staff list. Bound: `"super_admin_access"`, `urdd`, `userId`.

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

`requireActingUrdd` re-runs the `lookupUrdd` SQL above (always, for the declared URDD) and, only if that finds nothing, the `urddForUser` SQL.
[Src/HelperFunctions/Schema/hasColumn.js:48-51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:48), run by `probeColumn`, cold cache, the two columns above. Bound: `table`, `column`.

```sql
SELECT 1 AS present
         FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?
        LIMIT 1
```
[Src/HelperFunctions/Obe/load/writes.js:93-102](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:93), run by `withTransaction`, `START TRANSACTION`, then `COMMIT`, or `ROLLBACK` on a throw. Bound: none.

```sql
    await executeQuery("START TRANSACTION", [], conn, false);
    open = true;
    const out = await fn((sql, params) => executeQuery(sql, params, conn, false));
    await executeQuery("COMMIT", [], conn, false);
    open = false;
    return out;
  } catch (e) {
    if (open) {
      try {
        await executeQuery("ROLLBACK", [], conn, false);
```
[Src/HelperFunctions/TeachingHome/teachingComponent.js:400](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:400), run by `removeComponent`, in the transaction. `${outline ? "outline" : "course_id"}` picks the column. Bound: `courseId`.

```sql
SELECT ${outline ? "outline" : "course_id"} FROM courses WHERE course_id = ? FOR UPDATE
```
[Src/HelperFunctions/TeachingHome/teachingComponent.js:401](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:401), run by `removeComponent`, in the transaction. Bound: `componentId, courseId`.

```sql
SELECT component_id FROM classcomponent WHERE component_id = ? AND course_id = ? AND status = 'active' FOR UPDATE
```
[Src/HelperFunctions/TeachingHome/teachingComponent.js:298](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:298), run by `activeItemCount`, in the transaction. Bound: `componentId`.

```sql
SELECT COUNT(*) AS n FROM subcomponents WHERE component_id = ? AND status = 'active'
```
[Src/HelperFunctions/TeachingHome/teachingComponent.js:414](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:414), run by `removeComponent`, when empty. Bound: `actor, componentId, courseId`.

```sql
UPDATE classcomponent SET status = 'inactive', updated_by = ? WHERE component_id = ? AND course_id = ? AND status = 'active'
```
[Src/HelperFunctions/TeachingHome/teachingComponent.js:415](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:415), run by `removeComponent`, when `classcomponent_clos` exists. Bound: `actor, componentId`.

```sql
UPDATE classcomponent_clos SET status = 'inactive', updated_by = ? WHERE component_id = ? AND status = 'active'
```
[Src/HelperFunctions/TeachingHome/teachingComponent.js:420](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:420), run by `removeComponent`, only when `courses.outline` exists and a week names the component. Bound: outline JSON, `actor`, `courseId`.

```sql
UPDATE courses SET outline = CAST(? AS JSON), updated_by = ? WHERE course_id = ?
```
[Src/HelperFunctions/TeachingHome/teachingComponent.js:210](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:210), run by `gradedWeightTotal`, after a successful write. Bound: `courseId`.

```sql
SELECT component_name, component_type, weightage FROM classcomponent WHERE course_id = ? AND status = 'active'
```

No emails, notifications, files or websocket events.

**Tables read:** `user_roles_designations_department`, `roles_designations_department`, `roles`, `user_role_designation_permissions`, `permissions`, `role_assignments`, `classcomponent`, `courses`, `subcomponents`, `information_schema.COLUMNS`.
**Written:** `classcomponent`, `classcomponent_clos`, `courses.outline`.

## Response, refusals, mismatches

Success `return`: `{removed: true, componentId, weightTotal}`.
Refusals: 401; 403 `E41`; otherwise HTTP 200 `return: {error, message}`.

Notes: no contract break. The web offers Delete only when the component shows no items; the server re-counts under lock.

# `GET /api/teaching/timetable`

The course's saved weekly lecture slots, used to pre-fill the Add lectures dialog.

All backend references are `Edarete_Node` `b8306b5e`; web references are the working tree. Static reading only: nothing was run. Sealed (`VITE_BACKEND=edarete`) mode is assumed. The 19 shared middleware stages are in [00-request-lifecycle.md](../00-request-lifecycle.md) and are not repeated here.

## Web side

`AddLectures` dialog ([Timetable.js:253](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/Timetable.js:253)), when a course is picked: [Timetable.js:279](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/Timetable.js:279) `callApi({path: PATHS.timetable, query: {course_id}})` directly (not `useApi`). Reads `slots` only, through `patternFromTimetable` ([lectures.js:96](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/schedule/lectures.js:96)): `slot.day`, `slot.start`, `slot.end`. Any failure is swallowed and the form keeps its values.

Chain: [index.js:235](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:235) `callApi` (adds token and URDD, retries a GET once if the server was never reached, signs out on 401) -> [client.js:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:144) `send` (adds `actionPerformerURDD`, seals, `version=1.0`; throws `ApiError` on non-2xx or on `return.error`). Sent: `GET ?version=1.0&course_id=N`.

## API object

`global.TeachingTimetable_object`, [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingTimetable.js:37-70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingTimetable.js:37).
- `parameters: true`, `pagination: false`; encryption and access token on; no OTP; `queryPayload: ""`.
- `requestMethod: "GET"`, `permission: "add_subcomponents"`, `courseScope: false`.
- Params: `course_id` number, query, not required.

The object is not used as written. At boot the framework adapter rewrites it ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:312-417](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:312)): the singular `preProcessFunction` is copied to `preProcessFunctions` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:325-328](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:325)), `database: "mainDb"` is removed ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:336-338](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:336)), the post-process is wrapped ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:344-368](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:344)) and, when a `permission` is declared, two guard steps are put first ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371-377](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371)).

## Execution order

1. **Pre-process 1: actor guard** (`__edareteActorGuard`), built by `makeActorGuardPreProcess` [Src/HelperFunctions/Authz/actorGuard.js:99-156](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:99). Takes `req`, `decryptedPayload`; returns null.
- `permissionFor(declared, req)` [Src/HelperFunctions/CourseScope/courseScope.js:348](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:348) (with `operationFor` [Src/HelperFunctions/CourseScope/courseScope.js:339](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:339)) gives `add_subcomponents`.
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
5. **`getTimetable`** [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingTimetable.js:23-35](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingTimetable.js:23):
   1. `claimedUrdd(req, dp)` [Src/HelperFunctions/TeachingHome/teachingAccess.js:26-29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:26): body then query `actionPerformerURDD`, or null. `tokenUserId(dp)` [Src/HelperFunctions/TeachingHome/teachingAccess.js:20-23](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:20): `decodedToken.userId ?? id ?? dp.userId`. `coerceCourseId(value)` [Src/HelperFunctions/Authz/courseReadAccess.js:50-57](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseReadAccess.js:50): digits-only positive safe integer, else null (used for every id here). Messages from `teachingLectures` [Src/HelperFunctions/TeachingHome/teachingLectures.js:52-66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:52).
   2. `runsCourse({urdd, userId, courseId})` [Src/HelperFunctions/TeachingHome/teachingAccess.js:32-36](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:32): true for course staff or a super admin.
   - `courseIdsForUrdd(urdd, conn, req)` [Src/HelperFunctions/Authz/staffCourses.js:153-155](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:153) -> `staffSourceRows` [Src/HelperFunctions/Authz/staffCourses.js:95-101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:95) (reads SQL: staff sources) -> `courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147-150](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147) -> `scopedFrom` / `assignedFrom` [Src/HelperFunctions/Authz/staffCourses.js:121-122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:121) -> `scopeCourseIds` [Src/HelperFunctions/Authz/staffCourses.js:58-63](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:58) -> `parseScope` ([Src/HelperFunctions/CourseStaff/courseStaff.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:130), tolerant parser of `included_id`).
   - Not staff: `isSuperAdmin({userId, urdd})` [Src/HelperFunctions/Authz/superAdmin.js:64-75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:64) (SQL: super admin); any query error answers false. False -> "You can add lectures only to a course you teach."
   3. `readTimetable(courseId)` [Src/HelperFunctions/TeachingHome/teachingLectures.js:186-214](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:186): `hasColumn("subcomponents","course_lschedule_id")` [Src/HelperFunctions/Schema/hasColumn.js:29-38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:29) -> `probeColumn` [Src/HelperFunctions/Schema/hasColumn.js:40-61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:40); absent -> `{courseId, enabled: false, slots: []}`. Otherwise the slot query; `toMysqlDateTime` [Src/HelperFunctions/Time/mysqlDateTime.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Time/mysqlDateTime.js:61) (-> `poolOffset` [Src/HelperFunctions/Time/mysqlDateTime.js:33](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Time/mysqlDateTime.js:33), `offsetMinutes` [Src/HelperFunctions/Time/mysqlDateTime.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Time/mysqlDateTime.js:38), `instantToWallClock` [Src/HelperFunctions/Time/mysqlDateTime.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Time/mysqlDateTime.js:48)) formats `first` / `last`; sorts Monday to Sunday, then start.
   4. Any throw -> "Could not load the course timetable." `fail(message)` [Src/HelperFunctions/TeachingHome/teachingAccess.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:73): `{ return: { error: true, message }, total_count: 0, message: "Error" }` (HTTP 200).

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
[Src/HelperFunctions/Schema/hasColumn.js:48-51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:48), run by `probeColumn`, cold or expired cache. Bound: `"subcomponents"`, `"course_lschedule_id"`.

```sql
SELECT 1 AS present
         FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?
        LIMIT 1
```
[Src/HelperFunctions/TeachingHome/teachingLectures.js:190-196](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:190), run by `readTimetable`, when the column exists. Bound: `courseId`.

```sql
SELECT cts.course_lschedule_id, ts.day, ts.start_time, ts.end_time, cts.room_id,
              COUNT(sc.sub_component_id) AS lectures, MIN(sc.start_time) AS first_start, MAX(sc.start_time) AS last_start
         FROM coursetimetablesschedule cts
         JOIN timeslots ts ON ts.time_slot_id = cts.time_slot_id AND ts.status = 'active'
         LEFT JOIN subcomponents sc ON sc.course_lschedule_id = cts.course_lschedule_id AND sc.status = 'active'
        WHERE cts.course_id = ? AND cts.status = 'active'
        GROUP BY cts.course_lschedule_id, ts.day, ts.start_time, ts.end_time, cts.room_id
```

No writes, emails, notifications, files or websocket events.

**Tables read:** `user_roles_designations_department`, `roles_designations_department`, `roles`, `user_role_designation_permissions`, `permissions`, `role_assignments`, `courses`, `information_schema.COLUMNS`, `coursetimetablesschedule`, `timeslots`, `subcomponents`.

## Response, refusals, mismatches

Success `return`: `{courseId, enabled, slots: [{scheduleId, day, start ("HH:MM"), end, roomId, lectures, first, last}]}`; `total_count` = slot count.
Refusals: 401; 403 `E41` for a user without `add_subcomponents` (the web swallows it); otherwise HTTP 200 `return: {error, message}`.

Notes: no contract break. A slot with `lectures: 0` (all its lectures deleted) is still returned and still offered as the pattern.

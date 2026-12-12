# POST /api/teaching/lectures

Creates a course's dated lectures (a weekly pattern expanded by the client) in one transaction. Called from the "Add lectures" sheet of the Timetable screen. Only POST is accepted (anything else is 405 at stage 8).

Shared stages (decrypt, token, URDD ownership, permission check, parameter check, envelope) are in [00-request-lifecycle.md](../00-request-lifecycle.md). Below, only what is specific to this API. Backend is Edarete_Node at `b8306b5e`. Static reading: nothing was run.

## 1. Web side

- [Timetable.js:304](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/Timetable.js:304) `create()` -> [Timetable.js:309](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/Timetable.js:309) `callApi({ path: PATHS.lectures, method: 'POST' })`.
- Body: `course_id` (number), `sessions: [{start,end}]` as `YYYY-MM-DD HH:mm` from [lectures.js:46](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/schedule/lectures.js:46) `sessionsOf`, `visible`. Never sends `component_id`, `name_prefix` or `topics`. `actionPerformerURDD` is added by `send`.
- Reads: `data.created.length`, `data.skipped.length`. A thrown error shows "Not added" with the server message.

## 2. API object

`TeachingLectures_object`, [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:54](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:54).

- Flags ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:61)): encryption on, `accessToken: true`, no OTP, pagination off.
- `permission: "add_subcomponents"`, `courseScope: false` ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:80-83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:80)).
- Params ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:69-73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:69)), all optional, no validations: `course_id` number, `component_id` number, `sessions` array, `name_prefix` string, `visible` boolean.
- `preProcessFunction: []`, empty query, handler `addLectures` as `postProcessFunction` ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:77-78](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:77)).

## 3. Execution order

1. `makeActorGuardPreProcess(step)` (pre-process 1, name `__edareteActorGuard`) [Src/HelperFunctions/Authz/actorGuard.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:99), added by the adapter [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371). Takes `req`, payload. Requires a numeric `actionPerformerURDD`, resolves the token user (`tokenUserId` [Src/HelperFunctions/Authz/actorGuard.js:41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:41)), pins the checked URDD onto payload, query and body. Returns null; refuses 403 `E41` via `refuse` [Src/HelperFunctions/Authz/actorGuard.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:34).
   - `permissionFor` [Src/HelperFunctions/CourseScope/courseScope.js:348](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:348) and `operationFor` [Src/HelperFunctions/CourseScope/courseScope.js:339](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:339) pick the permission name for this method. `readMode("URDD_IDENTITY")` [Src/HelperFunctions/Authz/urddOwnership.js:86](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:86) (default `enforce`).
   - `callerOwnsUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147) -> `ownershipVerified` [Src/HelperFunctions/Authz/urddOwnership.js:133](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133); no read if the pipeline already proved it, else `urddBelongsToUser` [Src/HelperFunctions/Authz/urddOwnership.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58) -> `lookupUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38). If it fails: `classifyUrddForUser` [Src/HelperFunctions/Authz/urddOwnership.js:117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:117) -> `ownerOfUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:97), and for a stale own role `urddForUser` [Src/HelperFunctions/Authz/actingUrdd.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44) substitutes another of the caller's roles.
   - `frameworkVerified` [Src/HelperFunctions/Authz/actorGuard.js:93](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:93), else `holdsPermission` [Src/HelperFunctions/Authz/actorGuard.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:64).
2. `makeCourseScopePreProcess(step)` (pre-process 2) [Src/HelperFunctions/CourseScope/courseScope.js:361](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:361). Does nothing here: `courseScope: false` makes its `ask` return null, so no scope SQL runs for this API.
3. `queryResolver`: empty `queryPayload`, no SQL.
4. Adapter post-process wrapper [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349): `restoreEscapedValues` (imported [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:40)), runs the handler, on a throw `answerSscError` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56), then `installEnvelope` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124) merges the handler result into the payload and `stripSecrets` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111) removes password keys.
5. `addLectures(req, payload)` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:31). Returns `{return,total_count,message}`; every refusal is `fail(message)` [Src/HelperFunctions/TeachingHome/teachingAccess.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:73) (HTTP 200).
6. `claimedUrdd` [Src/HelperFunctions/TeachingHome/teachingAccess.js:26](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:26): URDD from payload then query, else refuse. `coerceCourseId` [Src/HelperFunctions/Authz/courseReadAccess.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseReadAccess.js:50): digits only, for `course_id` and `component_id`.
7. `parseLectures(payload)` [Src/HelperFunctions/TeachingHome/teachingLectures.js:81](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:81): `sessions` array (or JSON string), 1 to 200 entries; each `toMysqlDateTime` [Src/HelperFunctions/Time/mysqlDateTime.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Time/mysqlDateTime.js:61) and `minutesOf` [Src/HelperFunctions/TeachingHome/teachingLectures.js:69](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:69); end after start, at most 12 h; no repeated start; `parseTopics` [Src/HelperFunctions/TeachingHome/lectureTopics.js:45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/lectureTopics.js:45); sorts by start; prefix default `Lecture`; `visible` true unless false/0. Returns `{ok,value}` or `{ok:false,message}`.
8. `courseIsActive(courseId)` [Src/HelperFunctions/TeachingHome/teachingComponent.js:188](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:188): boolean.
9. `runsCourse({urdd,userId,courseId})` [Src/HelperFunctions/TeachingHome/teachingAccess.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:32) with `tokenUserId` [Src/HelperFunctions/TeachingHome/teachingAccess.js:20](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:20): `courseIdsForUrdd` [Src/HelperFunctions/Authz/staffCourses.js:153](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:153) (-> `staffSourceRows` [Src/HelperFunctions/Authz/staffCourses.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:95), `courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147), `scopedFrom`/`assignedFrom` [Src/HelperFunctions/Authz/staffCourses.js:121-122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:121), `scopeCourseIds` [Src/HelperFunctions/Authz/staffCourses.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:58), `parseScope` [Src/HelperFunctions/CourseStaff/courseStaff.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:130)); else `isSuperAdmin` [Src/HelperFunctions/Authz/superAdmin.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:64).
10. `requireActingUrdd(payload, req, "adding lectures")` [Src/HelperFunctions/Authz/actingUrdd.js:116](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:116) -> `resolveActingUrdd` [Src/HelperFunctions/Authz/actingUrdd.js:76](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:76) (`lookupUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38), else `urddForUser` [Src/HelperFunctions/Authz/actingUrdd.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44)). Throws if none (caught below as "Could not add the lectures. Nothing was saved.").
11. `createLectures({courseId,componentId,value,actor})` [Src/HelperFunctions/TeachingHome/teachingLectures.js:244](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:244). `hasColumn("subcomponents","course_lschedule_id")` [Src/HelperFunctions/Schema/hasColumn.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:29) (-> `probeColumn` [Src/HelperFunctions/Schema/hasColumn.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:40), cached), `projectDB()` [Services/Integrations/Database/projectDb.js:6](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Integrations/Database/projectDb.js:6), `START TRANSACTION`. Returns `{courseId,componentId,componentCreated,created,skipped,timetable}` or `{error}`; other errors rethrow after `ROLLBACK`.
   - `lectureComponents` [Src/HelperFunctions/TeachingHome/teachingLectures.js:227](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:227) (`lectureSql` [Src/HelperFunctions/Attendance/lectureRoster.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Attendance/lectureRoster.js:38)). Component: the named one (must be a lecture component), else the only one, else several -> refuse, else insert "Lecture" (Not Graded, weightage 0).
   - Existing starts are read; `highestNumber(names, prefix)` [Src/HelperFunctions/TeachingHome/teachingLectures.js:217](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:217) gives the next number.
   - Only if a session has topics (the web sends none): `topicsEnabled` [Src/HelperFunctions/Topics/topicStore.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:44), `courseCodeOf` [Src/HelperFunctions/Topics/topicStore.js:63](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:63).
   - Per session: skip if the start is taken; else INSERT subcomponent (weightage `AUTO_WEIGHTAGE` = -1, [Src/HelperFunctions/Weightage/itemWeightage.js:28](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Weightage/itemWeightage.js:28)); with topics `topicsOf` [Src/HelperFunctions/TeachingHome/lectureTopics.js:33](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/lectureTopics.js:33), `topicIdsForNames` [Src/HelperFunctions/Topics/topicStore.js:239](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:239) -> `findOrCreate` [Src/HelperFunctions/Topics/topicStore.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:95), `setLectureTopicsIn` [Src/HelperFunctions/Topics/topicStore.js:202](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:202) -> `assertTopicsOfCode` [Src/HelperFunctions/Topics/topicStore.js:187](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:187).
   - `seedLectureRoster(conn,id,actor)` [Src/HelperFunctions/Attendance/lectureRoster.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Attendance/lectureRoster.js:65) (`settingsOf` [Src/HelperFunctions/Attendance/lectureRoster.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Attendance/lectureRoster.js:44), `truthy` [Src/HelperFunctions/Attendance/lectureRoster.js:55](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Attendance/lectureRoster.js:55), `studentOfCourseSql` [Src/HelperFunctions/Student/courseStudents.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/courseStudents.js:48)): one NOT-MARKED attendance row per student.
   - `saveTimetable(q,...)` [Src/HelperFunctions/TeachingHome/teachingLectures.js:151](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:151) when something was created and the column exists: `weeklySlots` [Src/HelperFunctions/TeachingHome/teachingLectures.js:134](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:134) -> `slotPart` [Src/HelperFunctions/TeachingHome/teachingLectures.js:123](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:123); finds or inserts the time slot (retries on `ER_DUP_ENTRY`) and the course schedule row, then links the lectures.
   - `COMMIT`; `finally` `releaseConnection` [Services/Integrations/Database/databaseAbstraction.project.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Integrations/Database/databaseAbstraction.project.js:61). No emails, notifications, files or sockets.

## 4. SQL

In execution order. `START TRANSACTION`, `COMMIT`, `ROLLBACK` are sent as written ([Src/HelperFunctions/TeachingHome/teachingLectures.js:253](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:253)).

### Guard (pre-process)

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

[Src/HelperFunctions/Authz/actingUrdd.js:47](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:47) - run by `urddForUser`, for a stale own URDD (and in requireActingUrdd when the declared URDD is not active). Bound: token `userId`.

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

### Handler

[Src/HelperFunctions/TeachingHome/teachingComponent.js:189](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:189) - run by `courseIsActive`, always. Bound: `courseId`.

```sql
SELECT course_id FROM courses WHERE course_id = ? AND status = 'active'
```

[Src/HelperFunctions/Authz/staffCourses.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:66) - run by `staffSourceRows (SCOPE_ROWS_SQL, UNION ALL with the next)`, always. Bound: `urdd`.

```sql
SELECT 'scope' AS kind, included_id, NULL AS course_id
   FROM user_role_designation_permissions
  WHERE user_role_designation_department_id = ?
    AND status != 'inactive'
    AND included_id IS NOT NULL
```

[Src/HelperFunctions/Authz/staffCourses.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:73) - run by `staffSourceRows (ASSIGNED_ROWS_SQL)`, always, as the second half. Bound: `urdd`.

```sql
SELECT 'assigned' AS kind, NULL AS included_id, ra.scope_id AS course_id
   FROM role_assignments ra
   JOIN courses c ON c.course_id = ra.scope_id
  WHERE ra.urdd_id = ?
    AND ra.scope_type = 'course'
    AND ra.status != 'inactive'
    AND c.status = 'active'
```

[Src/HelperFunctions/Authz/superAdmin.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:31) - run by `isSuperAdmin`, only when the course is not in the staff list. Bound: `"super_admin_access"`, `urdd`, `userId`.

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

[Src/HelperFunctions/Authz/urddOwnership.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:40) - run by `resolveActingUrdd -> lookupUrdd`, always. Bound: the declared URDD.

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

[Src/HelperFunctions/Schema/hasColumn.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:48) - run by `hasColumn`, first time per process (cached). Bound: `"subcomponents"`, `"course_lschedule_id"`.

```sql
SELECT 1 AS present
   FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?
  LIMIT 1
```

[Src/HelperFunctions/TeachingHome/teachingLectures.js:231](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:231) - run by `lectureComponents`, always, in the transaction. Bound: `courseId`. `${lectureSql("cc")}` expands to `LOWER(cc.component_name) LIKE '%lecture%'`.

```sql
SELECT cc.component_id, cc.component_name
   FROM classcomponent cc
  WHERE cc.course_id = ? AND cc.status = 'active' AND ${lectureSql("cc")}
  ORDER BY cc.component_id
```

[Src/HelperFunctions/TeachingHome/teachingLectures.js:268](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:268) - run by `createLectures`, only when the course has no lecture component and none was named. Bound: `courseId`, `actor`, `actor`.

```sql
INSERT INTO classcomponent (course_id, component_type, component_name, weightage, status, created_by, updated_by)
  VALUES (?, 'Not Graded', 'Lecture', '0', 'active', ?, ?)
```

[Src/HelperFunctions/TeachingHome/teachingLectures.js:279](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:279) - run by `createLectures`, always. Bound: `componentId`.

```sql
SELECT sub_component_num, start_time FROM subcomponents WHERE component_id = ? AND status = 'active'
```

[Src/HelperFunctions/Topics/topicStore.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:48) - run by `topicsEnabled`, only when a session has topics. Bound: none.

```sql
SELECT (SELECT COUNT(*) FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'lecturetopics' AND column_name = 'topic_name_uqkey') AS tree_found,
  (SELECT COUNT(*) FROM information_schema.tables
    WHERE table_schema = DATABASE() AND table_name = 'lecture_topic_links') AS links_found,
  (SELECT COUNT(*) FROM information_schema.tables
    WHERE table_schema = DATABASE() AND table_name = 'topics') AS old_table_found
```

[Src/HelperFunctions/Topics/topicStore.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:64) - run by `courseCodeOf`, only when topics are enabled. Bound: `courseId`.

```sql
SELECT TRIM(course_code) AS code FROM courses WHERE course_id = ? AND status = 'active' LIMIT 1
```

[Src/HelperFunctions/TeachingHome/teachingLectures.js:299](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:299) - run by `createLectures`, per non-skipped session. Bound: `componentId`, name, topics text or NULL, start (date), start, end, `-1`, `is_public` 1/0, `actor`, `actor`.

```sql
INSERT INTO subcomponents
    (component_id, sub_component_num, text, date, start_time, end_time, total_marks, weightage, is_public, config, status, created_by, updated_by, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?, NULL, 'active', ?, ?, NOW(), NOW())
```

[Src/HelperFunctions/Topics/topicStore.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:99) - run by `findOrCreate (find)`, per topic. Bound: `courseCode`, `0`, name.

```sql
SELECT lectures_topic_id AS topic_id, description FROM lecturetopics
  WHERE course_code = ? AND parent_key = ? AND topic_name_uqkey = ? LIMIT 1
```

[Src/HelperFunctions/Topics/topicStore.js:107](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:107) - run by `findOrCreate`, only if an existing topic gets a description (not from this API: it passes null). Bound: description, `actor`, topic id.

```sql
UPDATE lecturetopics SET description = ?, updated_by = ? WHERE lectures_topic_id = ?
```

[Src/HelperFunctions/Topics/topicStore.js:113](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:113) - run by `findOrCreate`, when the topic is new. Bound: `courseCode`, NULL, name, NULL, `actor`, `actor`.

```sql
INSERT INTO lecturetopics (course_code, parent_topic_id, topic_name, description, status, created_by, updated_by)
  VALUES (?, ?, ?, ?, 'active', ?, ?)
```

[Src/HelperFunctions/Topics/topicStore.js:192](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:192) - run by `assertTopicsOfCode`, when there are topic ids. Bound: `courseCode`, topic ids.

```sql
SELECT lectures_topic_id AS topic_id FROM lecturetopics WHERE course_code = ? AND status = 'active' AND lectures_topic_id IN (${marks(topicIds)})
```

[Src/HelperFunctions/Topics/topicStore.js:205](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:205) - run by `setLectureTopicsIn`, per lecture with topics. Bound: `subComponentId`.

```sql
SELECT topic_id FROM lecture_topic_links WHERE sub_component_id = ? AND status = 'active' FOR UPDATE
```

[Src/HelperFunctions/Topics/topicStore.js:211](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:211) - run by `setLectureTopicsIn`, only to remove links (none for a new lecture). Bound: `actor`, `subComponentId`, ids.

```sql
UPDATE lecture_topic_links SET status = 'inactive', updated_by = ?
  WHERE sub_component_id = ? AND status = 'active' AND topic_id IN (${marks(remove)})
```

[Src/HelperFunctions/Topics/topicStore.js:218](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:218) - run by `setLectureTopicsIn`, per added topic. Bound: `subComponentId`, topic id, `actor`, `actor`.

```sql
INSERT INTO lecture_topic_links (sub_component_id, topic_id, status, created_by, updated_by) VALUES (?, ?, 'active', ?, ?)
```

[Src/HelperFunctions/Attendance/lectureRoster.js:67](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Attendance/lectureRoster.js:67) - run by `seedLectureRoster`, per created lecture. Bound: `subComponentId`. `${lectureSql("cc")}` as above.

```sql
SELECT sc.sub_component_id, sc.config, cc.course_id, ${lectureSql("cc")} AS is_lecture
   FROM subcomponents sc
   JOIN classcomponent cc ON cc.component_id = sc.component_id
  WHERE sc.sub_component_id = ?
```

[Src/HelperFunctions/Attendance/lectureRoster.js:80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Attendance/lectureRoster.js:80) - run by `seedLectureRoster`, if it is a lecture and `config.attendanceNotRequired` is not set (config is NULL here). Bound: `actor`, `actor`, `subComponentId`.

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

[Src/HelperFunctions/Student/courseStudents.js:48-58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/courseStudents.js:48) - run by `studentOfCourseSql("e")`, spliced into the INSERT above. Bound: none. The SQL is assembled in code; this is the source.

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

[Src/HelperFunctions/TeachingHome/teachingLectures.js:155](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:155) - run by `saveTimetable (findSlot)`, per distinct weekday+start+end. Bound: day, start, end.

```sql
SELECT time_slot_id FROM timeslots WHERE status = 'active' AND day = ? AND start_time = ? AND end_time = ? LIMIT 1
```

[Src/HelperFunctions/TeachingHome/teachingLectures.js:159](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:159) - run by `saveTimetable`, when the slot does not exist. Bound: day, start, end, `actor`, `actor`.

```sql
INSERT INTO timeslots (day, start_time, end_time, status, created_by, updated_by) VALUES (?, ?, ?, 'active', ?, ?)
```

[Src/HelperFunctions/TeachingHome/teachingLectures.js:168](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:168) - run by `saveTimetable`, per slot. Bound: `courseId`, `slotId`.

```sql
SELECT course_lschedule_id FROM coursetimetablesschedule WHERE status = 'active' AND course_id = ? AND time_slot_id = ? LIMIT 1
```

[Src/HelperFunctions/TeachingHome/teachingLectures.js:170](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:170) - run by `saveTimetable`, when the course has no row for the slot. Bound: `courseId`, `slotId`, `actor`, `actor`.

```sql
INSERT INTO coursetimetablesschedule (course_id, time_slot_id, room_id, status, created_by, updated_by) VALUES (?, ?, NULL, 'active', ?, ?)
```

[Src/HelperFunctions/TeachingHome/teachingLectures.js:175](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:175) - run by `saveTimetable`, per slot with lectures. Bound: `scheduleId`, lecture ids.

```sql
UPDATE subcomponents SET course_lschedule_id = ? WHERE sub_component_id IN (?)
```

**Tables read:** `courses`, `classcomponent`, `subcomponents`, `role_assignments`, `user_role_designation_permissions`, `permissions`, `user_roles_designations_department` (and joins), `information_schema`, `enrollements`, `studentsemesters`, `students`, `lecturesattendance`, `timeslots`, `coursetimetablesschedule`, `lecturetopics`, `lecture_topic_links`.
**Written:** `classcomponent`, `subcomponents`, `lecturesattendance`, `timeslots`, `coursetimetablesschedule`, `lecturetopics`, `lecture_topic_links`.

## 5. Response, refusals, mismatches

Success: `return: { courseId, componentId, componentCreated, created: [{subComponentId,name,start,end,attendanceRows,topics}], skipped: [{start,reason}], timetable: [{scheduleId,day,start,end}] }`, `total_count` = created count.

Refusals (HTTP 200, `return.error`; texts at [Src/HelperFunctions/TeachingHome/teachingLectures.js:52-66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:52)): no identity; bad `course_id`; bad `component_id`; session list/format/length/repeat; more than 200; bad prefix; "That course does not exist."; "You can add lectures only to a course you teach."; not a lecture component; "more than one lecture component"; "Could not add the lectures. Nothing was saved." Guard refusals are HTTP 403.

Mismatches and notes:
- The web allows 30 weeks on 7 days (210 sessions); the server caps at 200 ([Src/HelperFunctions/TeachingHome/teachingLectures.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:44)).
- The web has no component picker, so a course with two or more lecture components can never add lectures here.
- `timetable` and `componentCreated` are returned and ignored by the web.
- Duplicate check is "same start in the same component" read without a lock, so two simultaneous saves could both insert (inferred, not tested).

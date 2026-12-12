# /api/course/staff (GET, POST, PUT, DELETE)

List, appoint, change and remove course staff. Used by the Course staff screen. The web calls GET, POST and PUT; it never calls DELETE.

Shared stages (decrypt, token, URDD ownership, permission check, parameter check, envelope) are in [00-request-lifecycle.md](../00-request-lifecycle.md). Below, only what is specific to this API. Backend is Edarete_Node at `b8306b5e`. Static reading: nothing was run.

## Web side (all methods)

- [CourseStaffScreen.js:136](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseStaffScreen.js:136) `useApi(PATHS.staff, {courseId})` for GET; [CourseStaffScreen.js:259](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseStaffScreen.js:259) `save()` for PUT ([CourseStaffScreen.js:282](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseStaffScreen.js:282)) and POST ([CourseStaffScreen.js:299](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseStaffScreen.js:299)).

## API object

`CourseStaff_object`, [Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:43).

- Config ([Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:50-70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:50)): encryption on; `verification.accessToken: false` in the file, switched to true at load by `requireTokenWhenPermissioned` [Src/HelperFunctions/Authz/permissionNeedsToken.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/permissionNeedsToken.js:38) (adapter [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:434](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:434)).
- Permission per operation ([Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:111-117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:111)): List/View `list_user_role_designation_permissions`, Add `add_...`, Update `update_...`, Delete `delete_user_role_designation_permissions`.
- `courseScope: { table: "courses", idKey: "courseId" }` ([Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:125](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:125)).
- Params ([Src/Apis/ProjectSpecificApis/CourseStaff/CRUD_parameters.js:1](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseStaff/CRUD_parameters.js:1), nested under `steps`, all `required: false`, no validations): `actionPerformerURDD`, `courseId`, `userId`, `role`, `departmentId`, `groupIds`, `permissionIds`, `newUser`. The handler does its own checks.
- All `queryPayload`s return null (`crudApiGenerator`); the work is in the pre-process `courseStaffAction` ([Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:34)); `courseStaffResult` ([Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:39](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:39)) returns it.

## Functions that run for every method

1. `makeActorGuardPreProcess(step)` (pre-process 1, name `__edareteActorGuard`) [Src/HelperFunctions/Authz/actorGuard.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:99), added by the adapter [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371). Takes `req`, payload. Requires a numeric `actionPerformerURDD`, resolves the token user (`tokenUserId` [Src/HelperFunctions/Authz/actorGuard.js:41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:41)), pins the checked URDD onto payload, query and body. Returns null; refuses 403 `E41` via `refuse` [Src/HelperFunctions/Authz/actorGuard.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:34).
   - `permissionFor` [Src/HelperFunctions/CourseScope/courseScope.js:348](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:348) and `operationFor` [Src/HelperFunctions/CourseScope/courseScope.js:339](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:339) pick the permission name for this method. `readMode("URDD_IDENTITY")` [Src/HelperFunctions/Authz/urddOwnership.js:86](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:86) (default `enforce`).
   - `callerOwnsUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147) -> `ownershipVerified` [Src/HelperFunctions/Authz/urddOwnership.js:133](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133); no read if the pipeline already proved it, else `urddBelongsToUser` [Src/HelperFunctions/Authz/urddOwnership.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58) -> `lookupUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38). If it fails: `classifyUrddForUser` [Src/HelperFunctions/Authz/urddOwnership.js:117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:117) -> `ownerOfUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:97), and for a stale own role `urddForUser` [Src/HelperFunctions/Authz/actingUrdd.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44) substitutes another of the caller's roles.
   - `frameworkVerified` [Src/HelperFunctions/Authz/actorGuard.js:93](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:93), else `holdsPermission` [Src/HelperFunctions/Authz/actorGuard.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:64).
2. `makeCourseScopePreProcess(step)` (pre-process 2) [Src/HelperFunctions/CourseScope/courseScope.js:361](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:361). Checks the `courseId` named in the request, and the `courses` row for that id, against the caller's scope.
   - `grantScopePart` [Src/HelperFunctions/CourseScope/courseScope.js:127](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:127) / `scopeNames` [Src/HelperFunctions/CourseScope/courseScope.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:101), then `resolveGrantScope` [Src/HelperFunctions/CourseScope/courseScope.js:139](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:139): reads grants and attachments, `parseScopeCell` [Src/HelperFunctions/CourseScope/courseScope.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:65), `courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147) (-> `scopeCourseIds` [Src/HelperFunctions/Authz/staffCourses.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:58) -> `parseScope` [Src/HelperFunctions/CourseStaff/courseStaff.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:130)). A teaching role attached to nothing is scoped to no course (`isCourseScopedPermission` [Src/HelperFunctions/CourseScope/courseScope.js:53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:53), `roleForUrdd` [Src/HelperFunctions/CourseScope/courseScope.js:80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:80), `courseGroupsForRole` [Src/HelperFunctions/Authz/courseRoleGrants.js:143](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:143)). Sets `permission_scope`, clears `permission_results`.
   - `courseScopeGuard` [Src/HelperFunctions/Authz/courseScopeGuard.js:204](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:204): `guardMode` [Src/HelperFunctions/Authz/courseScopeGuard.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:56), `scopedCourseIds` [Src/HelperFunctions/Authz/courseScopeGuard.js:83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:83), `excludedCourseIds` [Src/HelperFunctions/Authz/courseScopeGuard.js:113](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:113), `directlyNamedCourseIds` [Src/HelperFunctions/Authz/courseScopeGuard.js:122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:122) (`courseId`, `course_id`, `courses_courseId`, `CourseId`), `targetRowId` [Src/HelperFunctions/Authz/courseScopeGuard.js:159](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:159), `targetTable` [Src/HelperFunctions/Authz/courseScopeGuard.js:142](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:142), `coursesForRow` [Src/HelperFunctions/Authz/courseScopeGuard.js:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:167). An unscoped caller returns early. Throws `SSC: E41` "this permission does not cover that course", answered 403.
3. `courseStaffAction` (pre-process 3) [Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:34) -> `courseStaffDispatch(req, payload)` [Src/HelperFunctions/CourseStaff/courseStaff.js:1283](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:1283): switches on method. Refusals are thrown by `fail` [Src/HelperFunctions/CourseStaff/courseStaff.js:78](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:78) as `SSC: E22` (400), `E41` (403) or `E500` (500), via `withSscStatus` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:69](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:69).
4. `queryResolver`: payload functions return null, no SQL.
5. `courseStaffResult` [Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:39](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:39) inside the adapter wrapper [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349) (`installEnvelope` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124), `stripSecrets` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111)).

Guard SQL (all methods):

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

[Src/HelperFunctions/Authz/actorGuard.js:55](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:55) - run by `holdsPermission`, when the permission stage did not already prove it. Bound: `urdd`, `[<op>_user_role_designation_permissions]`.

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

[Src/HelperFunctions/CourseScope/courseScope.js:110](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:110) - run by `resolveGrantScope (GRANT_SCOPE_SQL)`, unless the rows rode in the pipeline's caller statement. Bound: `urdd`, `[<op>_user_role_designation_permissions]`, `urdd`, `urdd`. The two `${...}` parts are the next two statements.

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

[Src/HelperFunctions/Authz/courseResolution.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseResolution.js:38) - run by `coursesForRow (COURSE_PATHS.courses)`, when the caller is course-scoped and `courseId` is sent. Bound: the row id.

```sql
SELECT course_id FROM courses WHERE course_id = ?
```

---

## GET /api/course/staff?courseId=N

### Web side

- Query `courseId`. Reads `candidates` (`userId,name,email`), `appointableRoles`, `staff` (`userId,urdd,name,role,permissions[].permissionName`), `grantablePermissions` (`permissionId,permissionName`), `mayDelegate`. The reply is bare (no `return` key).

### Execution order (after the common steps, inside the dispatcher)

1. `listCourseStaff(req, payload)` [Src/HelperFunctions/CourseStaff/courseStaff.js:970](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:970): `readCourseId` [Src/HelperFunctions/CourseStaff/courseStaff.js:85](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:85) (`asInt` [Src/HelperFunctions/CourseStaff/courseStaff.js:67](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:67)), refuse without it; `readActor` [Src/HelperFunctions/CourseStaff/courseStaff.js:91](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:91).
2. `hodRestriction(actor)` [Src/HelperFunctions/Authz/hodManagedUsers.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodManagedUsers.js:66): `departmentOfUrdd` [Src/HelperFunctions/Authz/departmentScope.js:52](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:52); if the actor heads a department, `isGlobalStaff` [Src/HelperFunctions/Obe/load/access.js:70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:70) (-> `holdsUnscoped` [Src/HelperFunctions/Obe/load/access.js:63](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:63)) lifts it. Returns null or `{departments}` (a failed department read restricts to none). `intIds` [Src/HelperFunctions/Authz/hodManagedUsers.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodManagedUsers.js:43).
3. If restricted: `assertHodCourses` [Src/HelperFunctions/Authz/hodManagedUsers.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodManagedUsers.js:152) -> `departmentOfCourse` [Src/HelperFunctions/Authz/departmentScope.js:88](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:88); a failure only turns `mayDelegate` off.
4. `projectDB()`, then in parallel:
   - `staffOnCourse(courseId)` [Src/HelperFunctions/CourseStaff/courseStaff.js:237](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:237): reads every active scoped grant in the system and filters in JS with `scopeCourses` [Src/HelperFunctions/CourseStaff/courseStaff.js:141](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:141) (-> `parseScope` [Src/HelperFunctions/CourseStaff/courseStaff.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:130), `asIntList` [Src/HelperFunctions/CourseStaff/courseStaff.js:72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:72)). Returns one entry per URDD with its permissions.
   - `permissionGroups()` [Src/HelperFunctions/CourseStaff/courseStaff.js:283](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:283).
   - `candidates(courseId, conn, departments)` [Src/HelperFunctions/CourseStaff/courseStaff.js:326](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:326): every active user with a role (HoD: own departments), flagged `enrolledInThisCourse`.
5. `actorGrants(actor)` [Src/HelperFunctions/CourseStaff/courseStaff.js:223](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:223): builds `grantablePermissions` and `mayDelegate` / `mayDelegateReason`. `finally` releases the connection.

### SQL

[Src/HelperFunctions/Authz/departmentScope.js:38-45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:38) - run by `departmentOfUrdd (HOD_DEPARTMENTS_SQL)`, always; `HOD_JOIN` is at [Src/HelperFunctions/Authz/departmentScope.js:25-31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:25). Bound: `actor`. The SQL is assembled in code; this is the source.

```js
const HOD_OF_COURSE_SQL = `EXISTS (SELECT 1 FROM ${HOD_JOIN}
        AND ur.user_role_designation_department_id = ?
        AND rdd.department_id = (SELECT p.department_id FROM ${CHAIN} WHERE c.course_id = ? AND c.status <> 'inactive' LIMIT 1))`;

/** The departments a URDD heads (`?` urdd): departmentOfUrdd's read, also folded into larger reads. */
const HOD_DEPARTMENTS_SQL = `SELECT DISTINCT rdd.department_id
       FROM ${HOD_JOIN}
        AND ur.user_role_designation_department_id = ?`;
```

[Src/HelperFunctions/Obe/load/access.js:51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:51) - run by `holdsUnscoped`, only for a head of department (twice). Bound: `actor`, `list_subcomponentmarks` / `view_obe_datahealth`.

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

[Src/HelperFunctions/Authz/departmentScope.js:91](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:91) - run by `departmentOfCourse`, only for a head of department; `${CHAIN}` is at [Src/HelperFunctions/Authz/departmentScope.js:19-22](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:19). Bound: `courseId`.

```sql
SELECT p.department_id FROM ${CHAIN}
  WHERE c.course_id = ? AND c.status <> 'inactive' LIMIT 1
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:239](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:239) - run by `staffOnCourse`, always. Bound: none.

```sql
SELECT u.user_role_designation_department_id AS urdd,
        usr.user_id, usr.first_name, usr.last_name, usr.email,
        r.role_name, d.designation_name,
        p.permission_id, p.permission_name, up.included_id
   FROM user_role_designation_permissions up
   JOIN user_roles_designations_department u
     ON u.user_role_designation_department_id = up.user_role_designation_department_id
   JOIN users usr ON usr.user_id = u.user_id
   JOIN roles_designations_department rdd
     ON rdd.role_designation_department_id = u.role_designation_department_id
   JOIN roles r ON r.role_id = rdd.role_id
   JOIN designations d ON d.designation_id = rdd.designation_id
   JOIN permissions p ON p.permission_id = up.permission_id
  WHERE up.status != 'inactive'
    AND u.status != 'inactive'
    AND up.included_id IS NOT NULL
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:291](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:291) - run by `permissionGroups`, always. Bound: none.

```sql
SELECT g.permission_group_id AS group_id, g.group_name, p.permission_id, p.permission_name
   FROM permission_groups g
   LEFT JOIN permission_groups_permissions gp
     ON gp.group_id = g.permission_group_id AND gp.status != 'inactive'
   LEFT JOIN permissions p ON p.permission_id = gp.permission_id
  WHERE g.status != 'inactive'
  ORDER BY g.group_name, p.permission_name
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:332](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:332) - run by `candidates`, always; `${deptSql}` adds `AND rdd.department_id IN (...)` for a HoD. Bound: none.

```sql
SELECT u.user_id, usr.first_name, usr.last_name, usr.email,
        r.role_name, d.designation_name,
        u.user_role_designation_department_id AS urdd
   FROM user_roles_designations_department u
   JOIN users usr ON usr.user_id = u.user_id
   JOIN roles_designations_department rdd
     ON rdd.role_designation_department_id = u.role_designation_department_id
   JOIN roles r ON r.role_id = rdd.role_id
   JOIN designations d ON d.designation_id = rdd.designation_id
  WHERE u.status != 'inactive' AND usr.status != 'inactive'
    ${deptSql}
  ORDER BY usr.first_name, usr.last_name
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:350](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:350) - run by `candidates (enrolled)`, always. Bound: `courseId`.

```sql
SELECT s.urdd_id
   FROM enrollements e
   JOIN studentsemesters ss ON ss.student_semester_id = e.student_semester_id
   JOIN students s ON s.student_user_id = ss.student_user_id
  WHERE e.course_id = ? AND e.status != 'inactive'
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:225](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:225) - run by `actorGrants`, when an actor URDD is present. Bound: `actor`.

```sql
SELECT p.permission_id, p.permission_name, up.included_id
   FROM user_role_designation_permissions up
   JOIN permissions p ON p.permission_id = up.permission_id
  WHERE up.user_role_designation_department_id = ?
    AND up.status != 'inactive'
```

Tables read: `user_role_designation_permissions`, `user_roles_designations_department`, `users`, `roles_designations_department`, `roles`, `designations`, `permissions`, `permission_groups`, `permission_groups_permissions`, `enrollements`, `studentsemesters`, `students`.

### Response and errors

`{courseId, staff[], permissionGroups[], candidates[{userId,name,email,roles[],enrolledInThisCourse}], grantablePermissions[], mayDelegate, mayDelegateReason, appointableRoles: ["TA","Lab Engineer","Instructor"]}`. 400 without `courseId`; 403 from permission or scope. `permissionGroups` and `mayDelegateReason` handling: the web does not read `permissionGroups`.

---

## POST /api/course/staff

### Web side

Body `courseId`, `userId` or `newUser {email, first_name, last_name}`, `role`, `departmentId: null`, `groupIds: []`, `permissionIds`. The reply is not read; the list is reloaded.

### Execution order (after the common steps)

1. `appointCourseStaff(req, payload, {replace: false})` [Src/HelperFunctions/CourseStaff/courseStaff.js:1028](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:1028): `readCourseId` [Src/HelperFunctions/CourseStaff/courseStaff.js:85](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:85), `readActor` [Src/HelperFunctions/CourseStaff/courseStaff.js:91](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:91), `role` (default `TA`), `departmentId`, `newUser`, `readAppointee` [Src/HelperFunctions/CourseStaff/courseStaff.js:114](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:114) (`appointeeUserId`/`user_id`, else the client's `userId` from `_clientPayload`, because the pipeline overwrites `userId` with the caller's), `readTargetUrdd` [Src/HelperFunctions/CourseStaff/courseStaff.js:102](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:102) (`?id=` or body `id`).
2. `readActorStanding` [Src/HelperFunctions/CourseStaff/courseStaff.js:462](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:462) (before a connection is held): `hodRestriction(actor)` [Src/HelperFunctions/Authz/hodManagedUsers.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodManagedUsers.js:66): `departmentOfUrdd` [Src/HelperFunctions/Authz/departmentScope.js:52](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:52); if the actor heads a department, `isGlobalStaff` [Src/HelperFunctions/Obe/load/access.js:70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:70) (-> `holdsUnscoped` [Src/HelperFunctions/Obe/load/access.js:63](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:63)) lifts it. Returns null or `{departments}` (a failed department read restricts to none). `intIds` [Src/HelperFunctions/Authz/hodManagedUsers.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodManagedUsers.js:43). If restricted `assertHodCourses` [Src/HelperFunctions/Authz/hodManagedUsers.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodManagedUsers.js:152) -> `departmentOfCourse` [Src/HelperFunctions/Authz/departmentScope.js:88](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:88) (error kept for later); else `callerIsSuperAdmin` [Src/HelperFunctions/Authz/userStatus.js:45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/userStatus.js:45) (`getActingUrdd` [Services/Middlewares/PermissionCheck/actionPerformer.js:134](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/PermissionCheck/actionPerformer.js:134), `tokenUserId` [Src/HelperFunctions/Authz/userStatus.js:39](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/userStatus.js:39), `isSuperAdmin` [Src/HelperFunctions/Authz/superAdmin.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:64)).
3. `projectDB()`, `releaseOnce` [Src/HelperFunctions/Db/releaseOnce.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Db/releaseOnce.js:29).
4. `resolveRequestedPermissions` [Src/HelperFunctions/CourseStaff/courseStaff.js:628](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:628): `permissionIds` plus members of `groupIds`; refuses an empty result.
5. `assertMayDelegate` [Src/HelperFunctions/CourseStaff/courseStaff.js:394](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:394): `actorGrants` [Src/HelperFunctions/CourseStaff/courseStaff.js:223](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:223); the actor needs some unscoped grant or one scoped to this course, and must hold (anywhere) every permission being granted.
6. HoD: re-throws the course refusal; forces `departmentId` into their departments.
7. `START TRANSACTION`.
8. `findOrCreateUser` [Src/HelperFunctions/CourseStaff/courseStaff.js:511](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:511) only if no `userId` and `newUser` is given: reuses a user with that email, else inserts one (username = email local part). `logMessage` only; no invitation or email is sent.
9. `resolveTargetUrdd` [Src/HelperFunctions/CourseStaff/courseStaff.js:563](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:563): role must be appointable; reuses the person's active URDD of that role, else inserts one against the first matching role/designation/department row.
10. `assertMayManageTarget` [Src/HelperFunctions/CourseStaff/courseStaff.js:475](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:475): refuses acting on yourself; HoD: course check plus `assertMayAppointUrdd` [Src/HelperFunctions/Authz/hodManagedUsers.js:169](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodManagedUsers.js:169); super admin passes; else `isJuniorTo` [Src/HelperFunctions/CourseStaff/courseStaff.js:218](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:218) -> `juniorsAmong` [Src/HelperFunctions/CourseStaff/courseStaff.js:211](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:211) -> `seniorityChains` [Src/HelperFunctions/CourseStaff/courseStaff.js:153](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:153) and `chainIsJunior` [Src/HelperFunctions/CourseStaff/courseStaff.js:201](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:201).
11. `grantScoped` [Src/HelperFunctions/CourseStaff/courseStaff.js:650](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:650) once per permission: insert, widen/reactivate, or skip (unscoped or already there).
12. `recordAssignment` [Src/HelperFunctions/Authz/courseRoleGrants.js:268](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:268): one `role_assignments` row per (person, course): insert, reactivate or change role.
13. `COMMIT`, release, `syncDepartmentOf` [Src/HelperFunctions/CourseStaff/courseStaff.js:957](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:957) -> `syncHodsOfCourse` [Src/HelperFunctions/Authz/hodCourseScope.js:134](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodCourseScope.js:134) (errors swallowed): `departmentOfCourse`, `invalidateReports` [Src/HelperFunctions/Authz/hodCourseScope.js:129](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodCourseScope.js:129) (in-memory department report cache), `syncDepartmentHods` [Src/HelperFunctions/Authz/hodCourseScope.js:68](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodCourseScope.js:68) -> `syncHods` [Src/HelperFunctions/Authz/hodCourseScope.js:79](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodCourseScope.js:79) -> `hodUrddsOfDepartments` [Src/HelperFunctions/Authz/departmentScope.js:62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:62) -> `syncHodCourseScope` [Src/HelperFunctions/Authz/hodCourseScope.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodCourseScope.js:40) (`courseIdsOfDepartment` [Src/HelperFunctions/Authz/departmentScope.js:135](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:135), `scopeJson` [Src/HelperFunctions/Authz/hodCourseScope.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodCourseScope.js:31)) rewrites each HoD's course scope.
14. On any error before commit: `ROLLBACK`, rethrow (a non-`SSC` database error becomes 500).

### SQL

`START TRANSACTION` / `COMMIT` / `ROLLBACK` are sent as written.

[Src/HelperFunctions/Authz/departmentScope.js:38-45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:38) - run by `departmentOfUrdd`, always. Bound: `actor`. The SQL is assembled in code; this is the source.

```js
const HOD_OF_COURSE_SQL = `EXISTS (SELECT 1 FROM ${HOD_JOIN}
        AND ur.user_role_designation_department_id = ?
        AND rdd.department_id = (SELECT p.department_id FROM ${CHAIN} WHERE c.course_id = ? AND c.status <> 'inactive' LIMIT 1))`;

/** The departments a URDD heads (`?` urdd): departmentOfUrdd's read, also folded into larger reads. */
const HOD_DEPARTMENTS_SQL = `SELECT DISTINCT rdd.department_id
       FROM ${HOD_JOIN}
        AND ur.user_role_designation_department_id = ?`;
```

[Src/HelperFunctions/Obe/load/access.js:51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:51) - run by `holdsUnscoped`, HoD only. Bound: `actor`, atom.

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

[Src/HelperFunctions/Authz/departmentScope.js:91](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:91) - run by `departmentOfCourse`, HoD only. Bound: `courseId`.

```sql
SELECT p.department_id FROM ${CHAIN}
  WHERE c.course_id = ? AND c.status <> 'inactive' LIMIT 1
```

[Src/HelperFunctions/Authz/superAdmin.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:31) - run by `isSuperAdmin`, non-HoD. Bound: `"super_admin_access"`, `actor`, token `userId`.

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

[Src/HelperFunctions/CourseStaff/courseStaff.js:634](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:634) - run by `resolveRequestedPermissions`, only when `groupIds` is non-empty (web sends `[]`). Bound: group ids.

```sql
SELECT DISTINCT gp.permission_id
   FROM permission_groups_permissions gp
  WHERE gp.status != 'inactive'
    AND gp.group_id IN (${groups.map(() => "?").join(",")})
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:225](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:225) - run by `actorGrants`, always. Bound: `actor`.

```sql
SELECT p.permission_id, p.permission_name, up.included_id
   FROM user_role_designation_permissions up
   JOIN permissions p ON p.permission_id = up.permission_id
  WHERE up.user_role_designation_department_id = ?
    AND up.status != 'inactive'
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:516](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:516) - run by `findOrCreateUser`, only without `userId` and with `newUser`. Bound: lowercased email.

```sql
SELECT user_id FROM users WHERE LOWER(TRIM(email)) = ? LIMIT 1
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:536](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:536) - run by `findOrCreateUser`, when no user has that email. Bound: email, username, first, last, phone, actor, actor.

```sql
INSERT INTO users (email, username, first_name, last_name, phone_no, status, created_by, updated_by)
  VALUES (?, ?, ?, ?, ?, 'active', ?, ?)
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:572](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:572) - run by `resolveTargetUrdd`, POST (PUT only without `?id=`). Bound: `userId`, role.

```sql
SELECT u.user_role_designation_department_id AS urdd
   FROM user_roles_designations_department u
   JOIN roles_designations_department rdd
     ON rdd.role_designation_department_id = u.role_designation_department_id
   JOIN roles r ON r.role_id = rdd.role_id
  WHERE u.user_id = ?
    AND LOWER(TRIM(r.role_name)) = LOWER(TRIM(?))
    AND u.status != 'inactive'
  LIMIT 1
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:591](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:591) - run by `resolveTargetUrdd`, when the person has no URDD of that role. Bound: role, departmentId, departmentId.

```sql
SELECT rdd.role_designation_department_id AS rddId
   FROM roles_designations_department rdd
   JOIN roles r ON r.role_id = rdd.role_id
  WHERE LOWER(TRIM(r.role_name)) = LOWER(TRIM(?))
    AND rdd.status != 'inactive'
    AND (? IS NULL OR rdd.department_id = ?)
  ORDER BY rdd.role_designation_department_id
  LIMIT 1
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:613](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:613) - run by `resolveTargetUrdd`, same. Bound: rddId, userId, actor, actor.

```sql
INSERT INTO user_roles_designations_department
    (role_designation_department_id, user_id, status, created_by, updated_by)
  VALUES (?, ?, 'active', ?, ?)
```

[Src/HelperFunctions/Authz/hodManagedUsers.js:176](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodManagedUsers.js:176) - run by `assertMayAppointUrdd`, HoD only. Bound: `targetUrdd`.

```sql
SELECT r.role_name, rdd.department_id
   FROM user_roles_designations_department ur
   JOIN roles_designations_department rdd ON rdd.role_designation_department_id = ur.role_designation_department_id AND rdd.status <> 'inactive'
   JOIN roles r ON r.role_id = rdd.role_id AND r.status <> 'inactive'
  WHERE ur.user_role_designation_department_id = ? AND ur.status <> 'inactive' LIMIT 1
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:158](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:158) - run by `seniorityChains`, non-HoD, not super admin. Bound: `targetUrdd`, `actor`.

```sql
SELECT urdd.user_role_designation_department_id AS urdd_id,
         d.designation_id, d.designation_name, d.senior_designation_id
    FROM user_roles_designations_department urdd
    JOIN roles_designations_department rdd
      ON rdd.role_designation_department_id = urdd.role_designation_department_id
    JOIN designations d ON d.designation_id = rdd.designation_id
   WHERE urdd.user_role_designation_department_id IN (${ids.map(() => "?").join(",")})
  UNION ALL
  SELECT NULL AS urdd_id, designation_id, designation_name, senior_designation_id
    FROM designations
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:652](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:652) - run by `grantScoped`, per permission. Bound: `targetUrdd`, permissionId.

```sql
SELECT user_role_designation_permission_id AS id, included_id, status
   FROM user_role_designation_permissions
  WHERE user_role_designation_department_id = ? AND permission_id = ?
  LIMIT 1
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:696](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:696) - run by `grantScoped`, existing row that needs widening. Bound: scope JSON, actor, row id.

```sql
UPDATE user_role_designation_permissions
    SET included_id = ?, status = 'active', updated_by = ?
  WHERE user_role_designation_permission_id = ?
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:707](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:707) - run by `grantScoped`, no row yet. Bound: `targetUrdd`, permissionId, `{"course_id":[courseId]}`, actor, actor.

```sql
INSERT INTO user_role_designation_permissions
    (user_role_designation_department_id, permission_id, included_id, status, created_by, updated_by)
  VALUES (?, ?, ?, 'active', ?, ?)
```

[Src/HelperFunctions/Authz/courseRoleGrants.js:276](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:276) - run by `recordAssignment`, always. Bound: `urdd`, `courseId`.

```sql
SELECT role_assignment_id AS id, status, assignment_role
   FROM role_assignments
  WHERE urdd_id = ? AND scope_type = 'course' AND scope_id = ?
  ORDER BY status = 'active' DESC, role_assignment_id
  LIMIT 1
```

[Src/HelperFunctions/Authz/courseRoleGrants.js:290](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:290) - run by `recordAssignment`, row exists but differs. Bound: role, actor, id.

```sql
UPDATE role_assignments
    SET status = 'active', assignment_role = ?, updated_by = ?
  WHERE role_assignment_id = ?
```

[Src/HelperFunctions/Authz/courseRoleGrants.js:301](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:301) - run by `recordAssignment`, no row. Bound: `urdd`, `courseId`, role, actor, actor.

```sql
INSERT INTO role_assignments
    (urdd_id, scope_type, scope_id, assignment_role, status, created_by, updated_by)
  VALUES (?, 'course', ?, ?, 'active', ?, ?)
```

[Src/HelperFunctions/Authz/departmentScope.js:91](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:91) - run by `departmentOfCourse (syncHodsOfCourse)`, after commit. Bound: `courseId`.

```sql
SELECT p.department_id FROM ${CHAIN}
  WHERE c.course_id = ? AND c.status <> 'inactive' LIMIT 1
```

[Src/HelperFunctions/Authz/departmentScope.js:72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:72) - run by `hodUrddsOfDepartments`, after commit; `${HOD_JOIN}` is at [Src/HelperFunctions/Authz/departmentScope.js:25-31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:25). Bound: `[departmentId]`.

```sql
SELECT DISTINCT ur.user_role_designation_department_id AS urdd FROM ${HOD_JOIN} ${where}
```

[Src/HelperFunctions/Authz/departmentScope.js:38-45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:38) - run by `departmentOfUrdd (syncHodCourseScope)`, per HoD. Bound: HoD urdd. The SQL is assembled in code; this is the source.

```js
const HOD_OF_COURSE_SQL = `EXISTS (SELECT 1 FROM ${HOD_JOIN}
        AND ur.user_role_designation_department_id = ?
        AND rdd.department_id = (SELECT p.department_id FROM ${CHAIN} WHERE c.course_id = ? AND c.status <> 'inactive' LIMIT 1))`;

/** The departments a URDD heads (`?` urdd): departmentOfUrdd's read, also folded into larger reads. */
const HOD_DEPARTMENTS_SQL = `SELECT DISTINCT rdd.department_id
       FROM ${HOD_JOIN}
        AND ur.user_role_designation_department_id = ?`;
```

[Src/HelperFunctions/Authz/departmentScope.js:138](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:138) - run by `courseIdsOfDepartment`, per HoD department. Bound: departmentId.

```sql
SELECT c.course_id FROM ${CHAIN}
  WHERE p.department_id = ? AND c.status <> 'inactive'
```

[Src/HelperFunctions/Authz/hodCourseScope.js:51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodCourseScope.js:51) - run by `syncHodCourseScope`, per HoD. Bound: `"HOD - Department"`, `{"course_id":[...]}`, actor, HoD urdd.

```sql
UPDATE user_role_designation_permissions up
   JOIN permission_groups_permissions gp ON gp.permission_id = up.permission_id AND gp.status = 'active'
   JOIN permission_groups g ON g.permission_group_id = gp.group_id AND g.group_name = ? AND g.status <> 'inactive'
    SET up.included_id = ?, up.updated_by = ?
  WHERE up.user_role_designation_department_id = ? AND up.status = 'active'
```

Writes: `user_role_designation_permissions`, `role_assignments`, `users`, `user_roles_designations_department` (only when a person or role is created), HoD scope rows. No email, notification, file or socket side effect.

### Response and errors

`{courseId, targetUrdd, userId, role, granted, inserted, updated, skippedBecauseUnscoped, revoked, assignment}`. 400: nobody named, no permission, bad role, missing email/first name, no role combination. 403: not staff on course, granting what you do not hold, appointing yourself, not junior, HoD limits, scope.

---

## PUT /api/course/staff?id=<target URDD>

### Web side

Offered only for non-instructor rows. Query `id`; body as POST with `userId` of the edited person. Reply not read. Switches cover only `add/update_subcomponentmarks` and `add/update_subcomponents` ([CourseStaffScreen.js:36](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseStaffScreen.js:36)).

### Execution order (after the common steps)

1. `appointCourseStaff(req, payload, {replace: true})` [Src/HelperFunctions/CourseStaff/courseStaff.js:1028](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:1028): `readCourseId` [Src/HelperFunctions/CourseStaff/courseStaff.js:85](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:85), `readActor` [Src/HelperFunctions/CourseStaff/courseStaff.js:91](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:91), `role` (default `TA`), `departmentId`, `newUser`, `readAppointee` [Src/HelperFunctions/CourseStaff/courseStaff.js:114](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:114) (`appointeeUserId`/`user_id`, else the client's `userId` from `_clientPayload`, because the pipeline overwrites `userId` with the caller's), `readTargetUrdd` [Src/HelperFunctions/CourseStaff/courseStaff.js:102](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:102) (`?id=` or body `id`).
2. `readActorStanding` [Src/HelperFunctions/CourseStaff/courseStaff.js:462](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:462) (before a connection is held): `hodRestriction(actor)` [Src/HelperFunctions/Authz/hodManagedUsers.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodManagedUsers.js:66): `departmentOfUrdd` [Src/HelperFunctions/Authz/departmentScope.js:52](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:52); if the actor heads a department, `isGlobalStaff` [Src/HelperFunctions/Obe/load/access.js:70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:70) (-> `holdsUnscoped` [Src/HelperFunctions/Obe/load/access.js:63](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:63)) lifts it. Returns null or `{departments}` (a failed department read restricts to none). `intIds` [Src/HelperFunctions/Authz/hodManagedUsers.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodManagedUsers.js:43). If restricted `assertHodCourses` [Src/HelperFunctions/Authz/hodManagedUsers.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodManagedUsers.js:152) -> `departmentOfCourse` [Src/HelperFunctions/Authz/departmentScope.js:88](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:88) (error kept for later); else `callerIsSuperAdmin` [Src/HelperFunctions/Authz/userStatus.js:45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/userStatus.js:45) (`getActingUrdd` [Services/Middlewares/PermissionCheck/actionPerformer.js:134](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/PermissionCheck/actionPerformer.js:134), `tokenUserId` [Src/HelperFunctions/Authz/userStatus.js:39](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/userStatus.js:39), `isSuperAdmin` [Src/HelperFunctions/Authz/superAdmin.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:64)).
3. `projectDB()`, `releaseOnce` [Src/HelperFunctions/Db/releaseOnce.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Db/releaseOnce.js:29).
4. `resolveRequestedPermissions` [Src/HelperFunctions/CourseStaff/courseStaff.js:628](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:628): `permissionIds` plus members of `groupIds`; refuses an empty result.
5. `assertMayDelegate` [Src/HelperFunctions/CourseStaff/courseStaff.js:394](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:394): `actorGrants` [Src/HelperFunctions/CourseStaff/courseStaff.js:223](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:223); the actor needs some unscoped grant or one scoped to this course, and must hold (anywhere) every permission being granted.
6. HoD: re-throws the course refusal; forces `departmentId` into their departments.
7. `START TRANSACTION`.
8. `findOrCreateUser` [Src/HelperFunctions/CourseStaff/courseStaff.js:511](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:511) only if no `userId` and `newUser` is given: reuses a user with that email, else inserts one (username = email local part). `logMessage` only; no invitation or email is sent.
9. Target = `?id=` URDD. (Without it, `resolveTargetUrdd` [Src/HelperFunctions/CourseStaff/courseStaff.js:563](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:563).)
10. `assertMayManageTarget` [Src/HelperFunctions/CourseStaff/courseStaff.js:475](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:475): refuses acting on yourself; HoD: course check plus `assertMayAppointUrdd` [Src/HelperFunctions/Authz/hodManagedUsers.js:169](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodManagedUsers.js:169); super admin passes; else `isJuniorTo` [Src/HelperFunctions/CourseStaff/courseStaff.js:218](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:218) -> `juniorsAmong` [Src/HelperFunctions/CourseStaff/courseStaff.js:211](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:211) -> `seniorityChains` [Src/HelperFunctions/CourseStaff/courseStaff.js:153](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:153) and `chainIsJunior` [Src/HelperFunctions/CourseStaff/courseStaff.js:201](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:201).
11. Replace: reads the target's active grants and calls `revokeScoped` [Src/HelperFunctions/CourseStaff/courseStaff.js:889](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:889) for each one on this course that is not in the new list.
12. `grantScoped` [Src/HelperFunctions/CourseStaff/courseStaff.js:650](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:650) once per permission: insert, widen/reactivate, or skip (unscoped or already there).
13. `roleOfUrdd` [Src/HelperFunctions/CourseStaff/courseStaff.js:935](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:935): the assignment role comes from the URDD, not the body.
14. `recordAssignment` [Src/HelperFunctions/Authz/courseRoleGrants.js:268](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:268): one `role_assignments` row per (person, course): insert, reactivate or change role.
15. `COMMIT`, release, `syncDepartmentOf` [Src/HelperFunctions/CourseStaff/courseStaff.js:957](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:957) -> `syncHodsOfCourse` [Src/HelperFunctions/Authz/hodCourseScope.js:134](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodCourseScope.js:134) (errors swallowed): `departmentOfCourse`, `invalidateReports` [Src/HelperFunctions/Authz/hodCourseScope.js:129](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodCourseScope.js:129) (in-memory department report cache), `syncDepartmentHods` [Src/HelperFunctions/Authz/hodCourseScope.js:68](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodCourseScope.js:68) -> `syncHods` [Src/HelperFunctions/Authz/hodCourseScope.js:79](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodCourseScope.js:79) -> `hodUrddsOfDepartments` [Src/HelperFunctions/Authz/departmentScope.js:62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:62) -> `syncHodCourseScope` [Src/HelperFunctions/Authz/hodCourseScope.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodCourseScope.js:40) (`courseIdsOfDepartment` [Src/HelperFunctions/Authz/departmentScope.js:135](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:135), `scopeJson` [Src/HelperFunctions/Authz/hodCourseScope.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodCourseScope.js:31)) rewrites each HoD's course scope.
16. On any error before commit: `ROLLBACK`, rethrow (a non-`SSC` database error becomes 500).

### SQL

[Src/HelperFunctions/Authz/departmentScope.js:38-45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:38) - run by `departmentOfUrdd`, always. Bound: `actor`. The SQL is assembled in code; this is the source.

```js
const HOD_OF_COURSE_SQL = `EXISTS (SELECT 1 FROM ${HOD_JOIN}
        AND ur.user_role_designation_department_id = ?
        AND rdd.department_id = (SELECT p.department_id FROM ${CHAIN} WHERE c.course_id = ? AND c.status <> 'inactive' LIMIT 1))`;

/** The departments a URDD heads (`?` urdd): departmentOfUrdd's read, also folded into larger reads. */
const HOD_DEPARTMENTS_SQL = `SELECT DISTINCT rdd.department_id
       FROM ${HOD_JOIN}
        AND ur.user_role_designation_department_id = ?`;
```

[Src/HelperFunctions/Obe/load/access.js:51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:51) - run by `holdsUnscoped`, HoD only. Bound: `actor`, atom.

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

[Src/HelperFunctions/Authz/departmentScope.js:91](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:91) - run by `departmentOfCourse`, HoD only. Bound: `courseId`.

```sql
SELECT p.department_id FROM ${CHAIN}
  WHERE c.course_id = ? AND c.status <> 'inactive' LIMIT 1
```

[Src/HelperFunctions/Authz/superAdmin.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:31) - run by `isSuperAdmin`, non-HoD. Bound: `"super_admin_access"`, `actor`, token `userId`.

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

[Src/HelperFunctions/CourseStaff/courseStaff.js:634](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:634) - run by `resolveRequestedPermissions`, only when `groupIds` is non-empty (web sends `[]`). Bound: group ids.

```sql
SELECT DISTINCT gp.permission_id
   FROM permission_groups_permissions gp
  WHERE gp.status != 'inactive'
    AND gp.group_id IN (${groups.map(() => "?").join(",")})
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:225](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:225) - run by `actorGrants`, always. Bound: `actor`.

```sql
SELECT p.permission_id, p.permission_name, up.included_id
   FROM user_role_designation_permissions up
   JOIN permissions p ON p.permission_id = up.permission_id
  WHERE up.user_role_designation_department_id = ?
    AND up.status != 'inactive'
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:516](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:516) - run by `findOrCreateUser`, only without `userId` and with `newUser`. Bound: lowercased email.

```sql
SELECT user_id FROM users WHERE LOWER(TRIM(email)) = ? LIMIT 1
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:536](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:536) - run by `findOrCreateUser`, when no user has that email. Bound: email, username, first, last, phone, actor, actor.

```sql
INSERT INTO users (email, username, first_name, last_name, phone_no, status, created_by, updated_by)
  VALUES (?, ?, ?, ?, ?, 'active', ?, ?)
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:572](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:572) - run by `resolveTargetUrdd`, POST (PUT only without `?id=`). Bound: `userId`, role.

```sql
SELECT u.user_role_designation_department_id AS urdd
   FROM user_roles_designations_department u
   JOIN roles_designations_department rdd
     ON rdd.role_designation_department_id = u.role_designation_department_id
   JOIN roles r ON r.role_id = rdd.role_id
  WHERE u.user_id = ?
    AND LOWER(TRIM(r.role_name)) = LOWER(TRIM(?))
    AND u.status != 'inactive'
  LIMIT 1
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:591](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:591) - run by `resolveTargetUrdd`, when the person has no URDD of that role. Bound: role, departmentId, departmentId.

```sql
SELECT rdd.role_designation_department_id AS rddId
   FROM roles_designations_department rdd
   JOIN roles r ON r.role_id = rdd.role_id
  WHERE LOWER(TRIM(r.role_name)) = LOWER(TRIM(?))
    AND rdd.status != 'inactive'
    AND (? IS NULL OR rdd.department_id = ?)
  ORDER BY rdd.role_designation_department_id
  LIMIT 1
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:613](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:613) - run by `resolveTargetUrdd`, same. Bound: rddId, userId, actor, actor.

```sql
INSERT INTO user_roles_designations_department
    (role_designation_department_id, user_id, status, created_by, updated_by)
  VALUES (?, ?, 'active', ?, ?)
```

[Src/HelperFunctions/Authz/hodManagedUsers.js:176](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodManagedUsers.js:176) - run by `assertMayAppointUrdd`, HoD only. Bound: `targetUrdd`.

```sql
SELECT r.role_name, rdd.department_id
   FROM user_roles_designations_department ur
   JOIN roles_designations_department rdd ON rdd.role_designation_department_id = ur.role_designation_department_id AND rdd.status <> 'inactive'
   JOIN roles r ON r.role_id = rdd.role_id AND r.status <> 'inactive'
  WHERE ur.user_role_designation_department_id = ? AND ur.status <> 'inactive' LIMIT 1
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:158](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:158) - run by `seniorityChains`, non-HoD, not super admin. Bound: `targetUrdd`, `actor`.

```sql
SELECT urdd.user_role_designation_department_id AS urdd_id,
         d.designation_id, d.designation_name, d.senior_designation_id
    FROM user_roles_designations_department urdd
    JOIN roles_designations_department rdd
      ON rdd.role_designation_department_id = urdd.role_designation_department_id
    JOIN designations d ON d.designation_id = rdd.designation_id
   WHERE urdd.user_role_designation_department_id IN (${ids.map(() => "?").join(",")})
  UNION ALL
  SELECT NULL AS urdd_id, designation_id, designation_name, senior_designation_id
    FROM designations
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:1101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:1101) - run by `appointCourseStaff`, replace only. Bound: `targetUrdd`.

```sql
SELECT permission_id, included_id
   FROM user_role_designation_permissions
  WHERE user_role_designation_department_id = ? AND status != 'inactive'
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:891](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:891) - run by `revokeScoped`, per grant on this course that is not kept. Bound: `targetUrdd`, permissionId.

```sql
SELECT user_role_designation_permission_id AS id, included_id
   FROM user_role_designation_permissions
  WHERE user_role_designation_department_id = ?
    AND permission_id = ?
    AND status != 'inactive'
  LIMIT 1
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:912](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:912) - run by `revokeScoped`, when no course is left in the scope. Bound: actor, row id.

```sql
UPDATE user_role_designation_permissions
    SET status = 'inactive', updated_by = ?
  WHERE user_role_designation_permission_id = ?
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:924](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:924) - run by `revokeScoped`, otherwise. Bound: new scope JSON, actor, row id.

```sql
UPDATE user_role_designation_permissions
    SET included_id = ?, updated_by = ?
  WHERE user_role_designation_permission_id = ?
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:652](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:652) - run by `grantScoped`, per permission. Bound: `targetUrdd`, permissionId.

```sql
SELECT user_role_designation_permission_id AS id, included_id, status
   FROM user_role_designation_permissions
  WHERE user_role_designation_department_id = ? AND permission_id = ?
  LIMIT 1
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:696](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:696) - run by `grantScoped`, existing row that needs widening. Bound: scope JSON, actor, row id.

```sql
UPDATE user_role_designation_permissions
    SET included_id = ?, status = 'active', updated_by = ?
  WHERE user_role_designation_permission_id = ?
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:707](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:707) - run by `grantScoped`, no row yet. Bound: `targetUrdd`, permissionId, `{"course_id":[courseId]}`, actor, actor.

```sql
INSERT INTO user_role_designation_permissions
    (user_role_designation_department_id, permission_id, included_id, status, created_by, updated_by)
  VALUES (?, ?, ?, 'active', ?, ?)
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:937](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:937) - run by `roleOfUrdd`, replace with `?id=`. Bound: `targetUrdd`.

```sql
SELECT r.role_name
   FROM user_roles_designations_department u
   JOIN roles_designations_department rdd
     ON rdd.role_designation_department_id = u.role_designation_department_id
   JOIN roles r ON r.role_id = rdd.role_id
  WHERE u.user_role_designation_department_id = ?
  LIMIT 1
```

[Src/HelperFunctions/Authz/courseRoleGrants.js:276](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:276) - run by `recordAssignment`, always. Bound: `urdd`, `courseId`.

```sql
SELECT role_assignment_id AS id, status, assignment_role
   FROM role_assignments
  WHERE urdd_id = ? AND scope_type = 'course' AND scope_id = ?
  ORDER BY status = 'active' DESC, role_assignment_id
  LIMIT 1
```

[Src/HelperFunctions/Authz/courseRoleGrants.js:290](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:290) - run by `recordAssignment`, row exists but differs. Bound: role, actor, id.

```sql
UPDATE role_assignments
    SET status = 'active', assignment_role = ?, updated_by = ?
  WHERE role_assignment_id = ?
```

[Src/HelperFunctions/Authz/courseRoleGrants.js:301](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:301) - run by `recordAssignment`, no row. Bound: `urdd`, `courseId`, role, actor, actor.

```sql
INSERT INTO role_assignments
    (urdd_id, scope_type, scope_id, assignment_role, status, created_by, updated_by)
  VALUES (?, 'course', ?, ?, 'active', ?, ?)
```

[Src/HelperFunctions/Authz/departmentScope.js:91](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:91) - run by `departmentOfCourse (syncHodsOfCourse)`, after commit. Bound: `courseId`.

```sql
SELECT p.department_id FROM ${CHAIN}
  WHERE c.course_id = ? AND c.status <> 'inactive' LIMIT 1
```

[Src/HelperFunctions/Authz/departmentScope.js:72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:72) - run by `hodUrddsOfDepartments`, after commit; `${HOD_JOIN}` is at [Src/HelperFunctions/Authz/departmentScope.js:25-31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:25). Bound: `[departmentId]`.

```sql
SELECT DISTINCT ur.user_role_designation_department_id AS urdd FROM ${HOD_JOIN} ${where}
```

[Src/HelperFunctions/Authz/departmentScope.js:38-45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:38) - run by `departmentOfUrdd (syncHodCourseScope)`, per HoD. Bound: HoD urdd. The SQL is assembled in code; this is the source.

```js
const HOD_OF_COURSE_SQL = `EXISTS (SELECT 1 FROM ${HOD_JOIN}
        AND ur.user_role_designation_department_id = ?
        AND rdd.department_id = (SELECT p.department_id FROM ${CHAIN} WHERE c.course_id = ? AND c.status <> 'inactive' LIMIT 1))`;

/** The departments a URDD heads (`?` urdd): departmentOfUrdd's read, also folded into larger reads. */
const HOD_DEPARTMENTS_SQL = `SELECT DISTINCT rdd.department_id
       FROM ${HOD_JOIN}
        AND ur.user_role_designation_department_id = ?`;
```

[Src/HelperFunctions/Authz/departmentScope.js:138](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:138) - run by `courseIdsOfDepartment`, per HoD department. Bound: departmentId.

```sql
SELECT c.course_id FROM ${CHAIN}
  WHERE p.department_id = ? AND c.status <> 'inactive'
```

[Src/HelperFunctions/Authz/hodCourseScope.js:51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodCourseScope.js:51) - run by `syncHodCourseScope`, per HoD. Bound: `"HOD - Department"`, `{"course_id":[...]}`, actor, HoD urdd.

```sql
UPDATE user_role_designation_permissions up
   JOIN permission_groups_permissions gp ON gp.permission_id = up.permission_id AND gp.status = 'active'
   JOIN permission_groups g ON g.permission_group_id = gp.group_id AND g.group_name = ? AND g.status <> 'inactive'
    SET up.included_id = ?, up.updated_by = ?
  WHERE up.user_role_designation_department_id = ? AND up.status = 'active'
```

Writes: `user_role_designation_permissions`, `role_assignments`, `users`, `user_roles_designations_department` (only when a person or role is created), HoD scope rows. No email, notification, file or socket side effect.

### Response, errors, mismatches

As POST. PUT revokes every grant the person holds on this course that is not behind a web switch (for example grants given through a permission group), so saving can silently remove access.

---

## DELETE /api/course/staff?id=<target URDD>&courseId=N

Accepted by the server; **the web never calls it**.

### Execution order (after the common steps)

1. `revokeCourseStaff` [Src/HelperFunctions/CourseStaff/courseStaff.js:1185](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:1185): `readCourseId`, `readActor`, `readTargetUrdd` (required).
2. `readActorStanding` [Src/HelperFunctions/CourseStaff/courseStaff.js:462](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:462) (before a connection is held): `hodRestriction(actor)` [Src/HelperFunctions/Authz/hodManagedUsers.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodManagedUsers.js:66): `departmentOfUrdd` [Src/HelperFunctions/Authz/departmentScope.js:52](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:52); if the actor heads a department, `isGlobalStaff` [Src/HelperFunctions/Obe/load/access.js:70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:70) (-> `holdsUnscoped` [Src/HelperFunctions/Obe/load/access.js:63](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:63)) lifts it. Returns null or `{departments}` (a failed department read restricts to none). `intIds` [Src/HelperFunctions/Authz/hodManagedUsers.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodManagedUsers.js:43). If restricted `assertHodCourses` [Src/HelperFunctions/Authz/hodManagedUsers.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodManagedUsers.js:152) -> `departmentOfCourse` [Src/HelperFunctions/Authz/departmentScope.js:88](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:88) (error kept for later); else `callerIsSuperAdmin` [Src/HelperFunctions/Authz/userStatus.js:45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/userStatus.js:45) (`getActingUrdd` [Services/Middlewares/PermissionCheck/actionPerformer.js:134](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/PermissionCheck/actionPerformer.js:134), `tokenUserId` [Src/HelperFunctions/Authz/userStatus.js:39](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/userStatus.js:39), `isSuperAdmin` [Src/HelperFunctions/Authz/superAdmin.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:64)).
3. `assertMayDelegate` [Src/HelperFunctions/CourseStaff/courseStaff.js:394](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:394): `actorGrants` [Src/HelperFunctions/CourseStaff/courseStaff.js:223](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:223); the actor needs some unscoped grant or one scoped to this course, and must hold (anywhere) every permission being granted. Called with an empty permission list.
4. `assertMayManageTarget` [Src/HelperFunctions/CourseStaff/courseStaff.js:475](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:475): refuses acting on yourself; HoD: course check plus `assertMayAppointUrdd` [Src/HelperFunctions/Authz/hodManagedUsers.js:169](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodManagedUsers.js:169); super admin passes; else `isJuniorTo` [Src/HelperFunctions/CourseStaff/courseStaff.js:218](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:218) -> `juniorsAmong` [Src/HelperFunctions/CourseStaff/courseStaff.js:211](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:211) -> `seniorityChains` [Src/HelperFunctions/CourseStaff/courseStaff.js:153](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:153) and `chainIsJunior` [Src/HelperFunctions/CourseStaff/courseStaff.js:201](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:201).
5. `START TRANSACTION`; read the target's active grants.
6. `revokeScoped` [Src/HelperFunctions/CourseStaff/courseStaff.js:889](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:889) for each grant scoped to this course.
7. `endAssignment` [Src/HelperFunctions/Authz/courseRoleGrants.js:312](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:312): deactivates the `role_assignments` row.
8. `COMMIT`, release, `syncDepartmentOf` [Src/HelperFunctions/CourseStaff/courseStaff.js:957](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:957) (as in POST).

### SQL

[Src/HelperFunctions/Authz/departmentScope.js:38-45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:38) - run by `departmentOfUrdd`, always. Bound: `actor`. The SQL is assembled in code; this is the source.

```js
const HOD_OF_COURSE_SQL = `EXISTS (SELECT 1 FROM ${HOD_JOIN}
        AND ur.user_role_designation_department_id = ?
        AND rdd.department_id = (SELECT p.department_id FROM ${CHAIN} WHERE c.course_id = ? AND c.status <> 'inactive' LIMIT 1))`;

/** The departments a URDD heads (`?` urdd): departmentOfUrdd's read, also folded into larger reads. */
const HOD_DEPARTMENTS_SQL = `SELECT DISTINCT rdd.department_id
       FROM ${HOD_JOIN}
        AND ur.user_role_designation_department_id = ?`;
```

[Src/HelperFunctions/Obe/load/access.js:51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:51) - run by `holdsUnscoped`, HoD only. Bound: `actor`, atom.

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

[Src/HelperFunctions/Authz/departmentScope.js:91](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:91) - run by `departmentOfCourse`, HoD only. Bound: `courseId`.

```sql
SELECT p.department_id FROM ${CHAIN}
  WHERE c.course_id = ? AND c.status <> 'inactive' LIMIT 1
```

[Src/HelperFunctions/Authz/superAdmin.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:31) - run by `isSuperAdmin`, non-HoD. Bound: `"super_admin_access"`, `actor`, token `userId`.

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

[Src/HelperFunctions/CourseStaff/courseStaff.js:225](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:225) - run by `actorGrants`, always. Bound: `actor`.

```sql
SELECT p.permission_id, p.permission_name, up.included_id
   FROM user_role_designation_permissions up
   JOIN permissions p ON p.permission_id = up.permission_id
  WHERE up.user_role_designation_department_id = ?
    AND up.status != 'inactive'
```

[Src/HelperFunctions/Authz/hodManagedUsers.js:176](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodManagedUsers.js:176) - run by `assertMayAppointUrdd`, HoD only. Bound: `targetUrdd`.

```sql
SELECT r.role_name, rdd.department_id
   FROM user_roles_designations_department ur
   JOIN roles_designations_department rdd ON rdd.role_designation_department_id = ur.role_designation_department_id AND rdd.status <> 'inactive'
   JOIN roles r ON r.role_id = rdd.role_id AND r.status <> 'inactive'
  WHERE ur.user_role_designation_department_id = ? AND ur.status <> 'inactive' LIMIT 1
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:158](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:158) - run by `seniorityChains`, non-HoD, not super admin. Bound: `targetUrdd`, `actor`.

```sql
SELECT urdd.user_role_designation_department_id AS urdd_id,
         d.designation_id, d.designation_name, d.senior_designation_id
    FROM user_roles_designations_department urdd
    JOIN roles_designations_department rdd
      ON rdd.role_designation_department_id = urdd.role_designation_department_id
    JOIN designations d ON d.designation_id = rdd.designation_id
   WHERE urdd.user_role_designation_department_id IN (${ids.map(() => "?").join(",")})
  UNION ALL
  SELECT NULL AS urdd_id, designation_id, designation_name, senior_designation_id
    FROM designations
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:1206](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:1206) - run by `revokeCourseStaff`, always. Bound: `targetUrdd`.

```sql
SELECT permission_id, included_id
   FROM user_role_designation_permissions
  WHERE user_role_designation_department_id = ? AND status != 'inactive'
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:891](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:891) - run by `revokeScoped`, per grant on this course. Bound: `targetUrdd`, permissionId.

```sql
SELECT user_role_designation_permission_id AS id, included_id
   FROM user_role_designation_permissions
  WHERE user_role_designation_department_id = ?
    AND permission_id = ?
    AND status != 'inactive'
  LIMIT 1
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:912](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:912) - run by `revokeScoped`, no course left. Bound: actor, row id.

```sql
UPDATE user_role_designation_permissions
    SET status = 'inactive', updated_by = ?
  WHERE user_role_designation_permission_id = ?
```

[Src/HelperFunctions/CourseStaff/courseStaff.js:924](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:924) - run by `revokeScoped`, otherwise. Bound: scope JSON, actor, row id.

```sql
UPDATE user_role_designation_permissions
    SET included_id = ?, updated_by = ?
  WHERE user_role_designation_permission_id = ?
```

[Src/HelperFunctions/Authz/courseRoleGrants.js:314](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:314) - run by `endAssignment`, always. Bound: actor, `urdd`, `courseId`.

```sql
UPDATE role_assignments SET status = 'inactive', updated_by = ?
  WHERE urdd_id = ? AND scope_type = 'course' AND scope_id = ? AND status != 'inactive'
```

[Src/HelperFunctions/Authz/departmentScope.js:91](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:91) - run by `departmentOfCourse (syncHodsOfCourse)`, after commit. Bound: `courseId`.

```sql
SELECT p.department_id FROM ${CHAIN}
  WHERE c.course_id = ? AND c.status <> 'inactive' LIMIT 1
```

[Src/HelperFunctions/Authz/departmentScope.js:72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:72) - run by `hodUrddsOfDepartments`, after commit; `${HOD_JOIN}` is at [Src/HelperFunctions/Authz/departmentScope.js:25-31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:25). Bound: `[departmentId]`.

```sql
SELECT DISTINCT ur.user_role_designation_department_id AS urdd FROM ${HOD_JOIN} ${where}
```

[Src/HelperFunctions/Authz/departmentScope.js:38-45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:38) - run by `departmentOfUrdd (syncHodCourseScope)`, per HoD. Bound: HoD urdd. The SQL is assembled in code; this is the source.

```js
const HOD_OF_COURSE_SQL = `EXISTS (SELECT 1 FROM ${HOD_JOIN}
        AND ur.user_role_designation_department_id = ?
        AND rdd.department_id = (SELECT p.department_id FROM ${CHAIN} WHERE c.course_id = ? AND c.status <> 'inactive' LIMIT 1))`;

/** The departments a URDD heads (`?` urdd): departmentOfUrdd's read, also folded into larger reads. */
const HOD_DEPARTMENTS_SQL = `SELECT DISTINCT rdd.department_id
       FROM ${HOD_JOIN}
        AND ur.user_role_designation_department_id = ?`;
```

[Src/HelperFunctions/Authz/departmentScope.js:138](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:138) - run by `courseIdsOfDepartment`, per HoD department. Bound: departmentId.

```sql
SELECT c.course_id FROM ${CHAIN}
  WHERE p.department_id = ? AND c.status <> 'inactive'
```

[Src/HelperFunctions/Authz/hodCourseScope.js:51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/hodCourseScope.js:51) - run by `syncHodCourseScope`, per HoD. Bound: `"HOD - Department"`, `{"course_id":[...]}`, actor, HoD urdd.

```sql
UPDATE user_role_designation_permissions up
   JOIN permission_groups_permissions gp ON gp.permission_id = up.permission_id AND gp.status = 'active'
   JOIN permission_groups g ON g.permission_group_id = gp.group_id AND g.group_name = ? AND g.status <> 'inactive'
    SET up.included_id = ?, up.updated_by = ?
  WHERE up.user_role_designation_department_id = ? AND up.status = 'active'
```

### Response

`{courseId, targetUrdd, deactivated, narrowed, linksEnded, columnsCleared: 0}`. The URDD itself is kept.

## Notes found while tracing

- `assertMayDelegate` collects "held" permissions from all of the actor's grants, including ones scoped to other courses ([Src/HelperFunctions/CourseStaff/courseStaff.js:423-429](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:423)), so a permission held only on course A can be granted on course B by someone with any grant on B.
- With `departmentId: null` (what the web sends) a newly created URDD takes the first matching role row in **any** department ([Src/HelperFunctions/CourseStaff/courseStaff.js:590-606](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:590)); only a head of department is forced into their own.
- `candidates` returns the name and email of every active user with a role to anyone who passes the list permission for one course (heads of department are limited).
- `staffOnCourse` scans all scoped grants on every GET.

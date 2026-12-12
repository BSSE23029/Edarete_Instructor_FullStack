# GET /api/course/outline

The whole course outline sheet. The web only uses its staff list, for the instructor name and TA count on the course screen's header band. Only GET is accepted. Saving is a different API (`/api/course/outline/save`), which the web does not call.

Shared stages (decrypt, token, URDD ownership, permission check, parameter check, envelope) are in [00-request-lifecycle.md](../00-request-lifecycle.md). Below, only what is specific to this API. Backend is Edarete_Node at `b8306b5e`. Static reading: nothing was run.

## 1. Web side

- [CourseScreen.js:110](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseScreen.js:110) `useApi(PATHS.outline, {course_id})`.
- Reads only `staff[]`: `role`, `name` ([CourseScreen.js:62](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseScreen.js:62) `staffOf`, [CourseScreen.js:71](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseScreen.js:71) `instructorOf`, [CourseScreen.js:82](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseScreen.js:82) `countTas`). Everything else in the reply is discarded.

## 2. API object

`CourseOutline_object`, [Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:82](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:82).

- Flags ([Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:89-91](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:89)): encryption on, `accessToken: true`, pagination off.
- Param ([Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:95)): `course_id` string, required, `req.query`.
- `permission: null` ([Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:103](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:103)): the adapter adds no actor guard or course scope, and the permission stage is skipped. All access checks are in the handler.
- `preProcessFunction: []`, empty query, `postProcessFunction: courseOutline` ([Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:96-99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:96)).

## 3. Execution order

1. No pre-process functions and no query. (Stage 12 still checks that the URDD belongs to the token user.)
2. Adapter post-process wrapper [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349): `restoreEscapedValues` (imported [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:40)), runs the handler, on a throw `answerSscError` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56), then `installEnvelope` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124) merges the handler result into the payload and `stripSecrets` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111) removes password keys.
3. `courseOutline(req, payload)` [Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:36](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:36). Returns `{return,total_count,message}`; refusals are `fail()` [Src/HelperFunctions/TeachingHome/teachingAccess.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:73).
4. `claimedUrdd` [Src/HelperFunctions/TeachingHome/teachingAccess.js:26](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:26), `coerceCourseId` [Src/HelperFunctions/Authz/courseReadAccess.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseReadAccess.js:50), `tokenUserId` [Src/HelperFunctions/TeachingHome/teachingAccess.js:20](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:20).
5. `callerOwnsUrdd(urdd, userId, payload)` [Src/HelperFunctions/Authz/urddOwnership.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147) -> `ownershipVerified` [Src/HelperFunctions/Authz/urddOwnership.js:133](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133) (normally true, no read), else `urddBelongsToUser` [Src/HelperFunctions/Authz/urddOwnership.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58) -> `lookupUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38).
6. `courseReadFacts({urdd,courseId,extras})` [Src/HelperFunctions/Authz/courseReadAccess.js:106](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseReadAccess.js:106): one UNION statement for staff scope, role assignments, enrolment, super admin, edit atom, org atom. `courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147) -> `scopeCourseIds` [Src/HelperFunctions/Authz/staffCourses.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:58). Any error becomes the "not enrolled" refusal. `via` = super_admin, staff or enrolment ([Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:66)).
7. `loadCourseOutline(courseId)` [Src/HelperFunctions/CourseOutline/courseOutline.js:197](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/courseOutline.js:197). Returns the sheet or null (course missing or inactive).
   - `outlineFeatures()` [Src/HelperFunctions/CourseOutline/courseOutline.js:80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/courseOutline.js:80): three `hasColumn` [Src/HelperFunctions/Schema/hasColumn.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:29) probes.
   - `courseStaff(courseId)` [Src/HelperFunctions/CourseOutline/courseOutline.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/courseOutline.js:101) (started in parallel; uses `firstTeacherEmployeeIdSql` [Src/HelperFunctions/Authz/courseStaffSql.js:123](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseStaffSql.js:123) -> `teacherRoleSql` [Src/HelperFunctions/Authz/courseStaffSql.js:117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseStaffSql.js:117) -> `taRoleSql` [Src/HelperFunctions/Authz/courseStaffSql.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseStaffSql.js:50)). De-duplicates by role+email, orders instructor, teacher, lab engineer, TA.
   - `Topics.topicsEnabledKnown` [Src/HelperFunctions/Topics/topicStore.js:42](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:42) / `topicsEnabled` [Src/HelperFunctions/Topics/topicStore.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:44).
   - `outlineHead` [Src/HelperFunctions/CourseOutline/outlineHead.js:109](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/outlineHead.js:109): `outlineHeadQueries` [Src/HelperFunctions/CourseOutline/outlineHead.js:67](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/outlineHead.js:67) (`derivedUnion` [Src/HelperFunctions/Schema/unionRead.js:148](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/unionRead.js:148) -> `derivedArm` [Src/HelperFunctions/Schema/unionRead.js:138](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/unionRead.js:138), `unionQuery` [Src/HelperFunctions/Schema/unionRead.js:84](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/unionRead.js:84), `unionSql` [Src/HelperFunctions/Schema/unionRead.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/unionRead.js:65)), three statements via `inOrder` [Src/HelperFunctions/Obe/load/parallel.js:15](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/parallel.js:15), then `shapeOutlineHead` [Src/HelperFunctions/CourseOutline/outlineHead.js:118](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/outlineHead.js:118) (`shapeInfo` [Src/HelperFunctions/Obe/load/course.js:106](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:106), `ticksFrom` [Src/HelperFunctions/CourseOutline/componentClos.js:153](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/componentClos.js:153), `cloMappingFrom` [Src/HelperFunctions/Obe/load/outcomes.js:204](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:204)).
   - `closFromRows` [Src/HelperFunctions/Obe/load/outcomes.js:51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:51) then `outlineClosFrom` [Src/HelperFunctions/CourseOutline/courseOutline.js:146](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/courseOutline.js:146) -> `closWithMaps` [Src/HelperFunctions/CourseOutline/courseOutline.js:153](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/courseOutline.js:153).
   - `courseReadings(components)` [Src/HelperFunctions/CourseOutline/courseOutline.js:174](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/courseOutline.js:174): Book components only (`kindOf` [Src/HelperFunctions/Student/assessmentAnalytics.js:42](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:42)), `linkOfConfig` [Src/HelperFunctions/SubcomponentLink.js:62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentLink.js:62).
   - `topicsOf` (inline, [Src/HelperFunctions/CourseOutline/courseOutline.js:216-219](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/courseOutline.js:216)): `Topics.R.buildTree` [Src/HelperFunctions/Topics/topicRules.js:169](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicRules.js:169), falling back to `topicsOfCode` [Src/HelperFunctions/Topics/topicStore.js:72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:72).
   - `D.readOutline` [Src/HelperFunctions/CourseOutline/outlineDocument.js:232](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/outlineDocument.js:232), `D.termFromDate` [Src/HelperFunctions/CourseOutline/outlineDocument.js:303](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/outlineDocument.js:303), `weightOf` [Src/HelperFunctions/CourseOutline/courseOutline.js:90](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/courseOutline.js:90), `isGraded` [Src/HelperFunctions/CourseOutline/courseOutline.js:98](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/courseOutline.js:98), `readColor` [Src/HelperFunctions/TeachingHome/componentColor.js:62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/componentColor.js:62).
8. Adds `mayEdit` (staff, holds `update_classcomponent`, outline columns exist) and `mayEditGithubOrg` (also `update_courses`) ([Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:73-75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:73)). No writes or side effects.

## 4. SQL

### Access

[Src/HelperFunctions/Authz/urddOwnership.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:40) - run by `lookupUrdd`, only if ownership was not already proven. Bound: `urdd`.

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

[Src/HelperFunctions/Authz/courseReadAccess.js:113-123](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseReadAccess.js:113) - run by `courseReadFacts`, always; the one statement that joins the five below. Bound: `urdd`, `urdd`, `urdd`, `courseId`, then each extra's params. The SQL is assembled in code; this is the source.

```js
const rows = await executeQuery(
  [
    SCOPE_ROWS_SQL,
    ASSIGNED_ROWS_SQL,
    `SELECT 'enrolment' AS kind, NULL AS included_id, er.enrollement_id AS course_id FROM (${ENROLMENT_FOR_STUDENT_SQL}) er`,
    ...list.map((x) => `SELECT '${x.kind}' AS kind, NULL AS included_id, NULL AS course_id FROM DUAL WHERE EXISTS (${x.sql})`),
  ].join("\n     UNION ALL\n     "),
  [urdd, urdd, urdd, courseId, ...list.flatMap((x) => x.params || [])],
  conn,
  false,
);
```

[Src/HelperFunctions/Authz/staffCourses.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:66) - run by `courseReadFacts (SCOPE_ROWS_SQL)`, part 1. Bound: `urdd`.

```sql
SELECT 'scope' AS kind, included_id, NULL AS course_id
   FROM user_role_designation_permissions
  WHERE user_role_designation_department_id = ?
    AND status != 'inactive'
    AND included_id IS NOT NULL
```

[Src/HelperFunctions/Authz/staffCourses.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:73) - run by `courseReadFacts (ASSIGNED_ROWS_SQL)`, part 2. Bound: `urdd`.

```sql
SELECT 'assigned' AS kind, NULL AS included_id, ra.scope_id AS course_id
   FROM role_assignments ra
   JOIN courses c ON c.course_id = ra.scope_id
  WHERE ra.urdd_id = ?
    AND ra.scope_type = 'course'
    AND ra.status != 'inactive'
    AND c.status = 'active'
```

[Src/HelperFunctions/Authz/studentEnrollment.js:72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/studentEnrollment.js:72) - run by `courseReadFacts (ENROLMENT_FOR_STUDENT_SQL)`, part 3. Bound: `urdd`, `courseId`.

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

[Src/HelperFunctions/Authz/superAdmin.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:31) - run by `courseReadFacts (extra super_admin)`, part 4, inside `EXISTS`. Bound: `"super_admin_access"`, `urdd`, `userId`.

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

[Services/Integrations/FlutterIde/requireLabAccess.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Integrations/FlutterIde/requireLabAccess.js:101) - run by `courseReadFacts (extras edit_atom, org_atom)`, parts 5 and 6, inside `EXISTS`. Bound: `urdd`, `update_classcomponent` / `update_courses`.

```sql
SELECT 1
   FROM user_role_designation_permissions g
   JOIN permissions p ON p.permission_id = g.permission_id
  WHERE g.user_role_designation_department_id = ?
    AND p.permission_name = ?
    AND g.status != 'inactive'
  LIMIT 1
```

### Sheet

[Src/HelperFunctions/Schema/hasColumn.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:48) - run by `hasColumn`, first time per process. Bound: `courses.outline`, `courses.color`, `classcomponent_clos.cloid`.

```sql
SELECT 1 AS present
   FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?
  LIMIT 1
```

[Src/HelperFunctions/CourseOutline/courseOutline.js:104](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/courseOutline.js:104) - run by `courseStaff`, always. Bound: `courseId`, `courseId`. `${FIRST_TEACHER_SQL_C}` is built by the code below.

```sql
SELECT x.role, x.urdd_id, u.first_name, u.last_name, u.email
  FROM (
    SELECT ra.assignment_role AS role, ra.urdd_id
      FROM role_assignments ra
     WHERE ra.scope_type = 'course' AND ra.status = 'active' AND ra.scope_id = ?
    UNION
    SELECT 'Instructor' AS role, e.urdd_id
      FROM courses c
      JOIN employees e ON e.employee_id = ${FIRST_TEACHER_SQL_C} AND e.status != 'inactive'
     WHERE c.course_id = ?
  ) x
  JOIN user_roles_designations_department urdd
    ON urdd.user_role_designation_department_id = x.urdd_id AND urdd.status != 'inactive'
  JOIN users u ON u.user_id = urdd.user_id AND u.status != 'inactive'
```

[Src/HelperFunctions/Authz/courseStaffSql.js:123-137](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseStaffSql.js:123) - run by `firstTeacherEmployeeIdSql("c.course_id")`, spliced into the statement above (string literals are hex-encoded). Bound: none. The SQL is assembled in code; this is the source.

```js
function firstTeacherEmployeeIdSql(courseIdExpr) {
  identifier(courseIdExpr, "course id expression");
  const inactive = hex("inactive");
  return (
    "(SELECT e_te.employee_id" +
    " FROM role_assignments ra_te" +
    ` JOIN employees e_te ON e_te.urdd_id = ra_te.urdd_id AND e_te.status <> ${inactive}` +
    " JOIN user_roles_designations_department u_te" +
    ` ON u_te.user_role_designation_department_id = ra_te.urdd_id AND u_te.status <> ${inactive}` +
    ` WHERE ra_te.scope_type = ${hex("course")}` +
    ` AND ra_te.scope_id = ${courseIdExpr}` +
    ` AND ra_te.status = ${hex("active")}` +
    ` AND ${teacherRoleSql("ra_te")}` +
    " ORDER BY ra_te.role_assignment_id LIMIT 1)"
  );
```

[Src/HelperFunctions/Authz/courseStaffSql.js:50-53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseStaffSql.js:50) - run by `taRoleSql(alias), negated by teacherRoleSql`, inside it. Bound: none. The SQL is assembled in code; this is the source.

```js
function taRoleSql(assignmentAlias) {
  identifier(assignmentAlias, "assignment alias");
  return `LOWER(TRIM(${assignmentAlias}.assignment_role)) IN (${TA_ROLES.map(hex).join(", ")})`;
}
```

[Src/HelperFunctions/Topics/topicStore.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:48) - run by `topicsEnabled`, until it has once answered true. Bound: none.

```sql
SELECT (SELECT COUNT(*) FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'lecturetopics' AND column_name = 'topic_name_uqkey') AS tree_found,
  (SELECT COUNT(*) FROM information_schema.tables
    WHERE table_schema = DATABASE() AND table_name = 'lecture_topic_links') AS links_found,
  (SELECT COUNT(*) FROM information_schema.tables
    WHERE table_schema = DATABASE() AND table_name = 'topics') AS old_table_found
```

[Src/HelperFunctions/CourseOutline/outlineHead.js:73-106](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/outlineHead.js:73) - run by `outlineHeadQueries`, always: statement 1 = course row CROSS JOIN course info; statement 2 = components, ticks, prerequisites, topics as one UNION ALL; statement 3 = CLO mappings. Bound: `[courseId, courseId]`; `courseId` per part; `courseId` x3. The SQL is assembled in code; this is the source.

```js
    sql: `SELECT ${cols.join(", ")}
       FROM (${COURSE_ROW_SELECT(features)}) r
       CROSS JOIN (${C.COURSE_INFO_SELECT(false)}
      WHERE c.course_id = ?
      LIMIT 1) i`,
    values: [courseId, courseId],
    split: (rows) => {
      const r = rowsOf(rows)[0];
      const pick = (prefix, names) => Object.fromEntries(names.map((c) => [c, r[`${prefix}__${c}`]]));
      return r ? { r: [pick("r", COURSE_ROW_COLUMNS)], i: [pick("i", C.COURSE_INFO_COLUMNS)] } : { r: [], i: [] };
    },
  };
  const parts = taggedUnion([
    { kind: "k", sql: COMPONENTS_SELECT(features), values: id, cols: ["component_id", "component_name", "component_type", "weightage", "component_policy", "color"], asc: ["x.component_id"] },
    features.ticks && { kind: "t", sql: TICKS_OF_COURSE_SELECT, values: id, cols: ["component_id", "cloid"], asc: ["x.cloid"] },
    { kind: "q", sql: PREREQS_SELECT("(SELECT c.planned_course_id FROM courses c WHERE c.course_id = ?)"), values: id, cols: ["planned_course_id", "course_name", "course_code"], asc: ["x.course_name"] },
    topics && {
      kind: "o",
      sql: `SELECT ${Topics.TOPIC_TREE_COLUMNS} FROM lecturetopics
             WHERE course_code = (SELECT TRIM(c.course_code) FROM courses c WHERE c.course_id = ? AND CHAR_LENGTH(c.course_code) > 0) AND status = 'active'`,
      values: id, cols: ["topic_id", "parent_topic_id", "topic_name", "description"], asc: ["x.topic_id"],
    },
  ]);
  // outcomes.cloMappings' own read and order, over the course's candidate CLOs.
  const mappings = {
    sql: `${O.CLO_MAPPINGS_SELECT} AND m.cloid IN (${COURSE_CLO_CANDIDATES})
      ORDER BY p.plonum, m.ploid, m.cloid`,
    values: [courseId, courseId, courseId],
    split: (rows) => ({ m: rowsOf(rows) }),
  };
  return [course, parts, mappings];
}

/**
```

[Src/HelperFunctions/CourseOutline/outlineHead.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/outlineHead.js:34) - run by `outlineHead statement 1 (COURSE_ROW_SELECT)`, always; `NULL` replaces `outline`/`color` when the column is absent. Bound: `courseId`.

```sql
SELECT c.course_id, c.course_code, c.planned_course_id, c.cloid, c.github_classroom_org,
        ${features.outline ? "c.outline" : "NULL AS outline"}, ${features.color ? "c.color" : "NULL AS color"},
        pc.course_name, pc.credit_hours, pc.type AS course_type, pc.course_description,
        s.semester_id, s.semester_name, s.semester_num, s.start_date, s.end_date,
        p.program_id, p.program_name
   FROM courses c
   LEFT JOIN plannedcourses pc ON pc.planned_course_id = c.planned_course_id
   LEFT JOIN semesters s ON s.semester_id = pc.semester_id
   LEFT JOIN programs p ON p.program_id = s.program_id
  WHERE c.course_id = ? AND c.status = 'active'
  LIMIT 1
```

[Src/HelperFunctions/Obe/load/course.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:43) - run by `outlineHead statement 1 (COURSE_INFO_SELECT, without policy)`, always, with `WHERE c.course_id = ? LIMIT 1`. Bound: `courseId`.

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

[Src/HelperFunctions/Obe/load/course.js:41-42](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:41) - run by `CLO_JSON(alias, linkId)`, spliced into it. Bound: none. The SQL is assembled in code; this is the source.

```js
const CLO_JSON = (alias, linkId) => `JSON_OBJECT('o', ${linkId}, 'cloid', ${alias}.cloid, 'clonum', cl.clonum, 'clodomain_name', cl.clodomain_name,
                 'description', cl.description, 'clo_status', cl.status)`;
```

[Src/HelperFunctions/CourseOutline/outlineHead.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/outlineHead.js:56) - run by `outlineHead statement 2 (COMPONENTS_SELECT)`, always; ordered by component_id. Bound: `courseId`.

```sql
SELECT component_id, component_name, component_type, weightage, component_policy${features.color ? ", color" : ", NULL AS color"}
   FROM classcomponent
  WHERE course_id = ? AND status = 'active'
```

[Src/HelperFunctions/CourseOutline/componentClos.js:121](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/componentClos.js:121) - run by `outlineHead statement 2 (TICKS_OF_COURSE_SELECT)`, when `classcomponent_clos` exists; ordered by cloid. Bound: `courseId`.

```sql
SELECT x.component_id, x.cloid FROM classcomponent_clos x
  JOIN classcomponent cc ON cc.component_id = x.component_id AND cc.course_id = ? AND cc.status = 'active'
  WHERE x.status = 'active'
```

[Src/HelperFunctions/CourseOutline/outlineHead.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/outlineHead.js:48) - run by `outlineHead statement 2 (PREREQS_SELECT)`, always; the planned course placeholder is `(SELECT c.planned_course_id FROM courses c WHERE c.course_id = ?)`; ordered by course_name. Bound: `courseId`.

```sql
SELECT pr.pre_req_course_id AS planned_course_id, pc.course_name,
        (SELECT c2.course_code FROM courses c2
          WHERE c2.planned_course_id = pc.planned_course_id
          ORDER BY (c2.status = 'active') DESC, c2.course_id DESC LIMIT 1) AS course_code
   FROM prereqs pr
   JOIN plannedcourses pc ON pc.planned_course_id = pr.pre_req_course_id
  WHERE pr.planned_course_id = ${plannedSql} AND pr.status = 'active'
```

[Src/HelperFunctions/CourseOutline/outlineHead.js:91](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/outlineHead.js:91) - run by `outlineHead statement 2 (topics part)`, only when topics are already known to be on. Bound: `courseId`.

```sql
SELECT ${Topics.TOPIC_TREE_COLUMNS} FROM lecturetopics
  WHERE course_code = (SELECT TRIM(c.course_code) FROM courses c WHERE c.course_id = ? AND CHAR_LENGTH(c.course_code) > 0) AND status = 'active'
```

[Src/HelperFunctions/Obe/load/outcomes.js:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:167) - run by `outlineHead statement 3 (CLO_MAPPINGS_SELECT)`, always; appended `AND m.cloid IN (candidates) ORDER BY p.plonum, m.ploid, m.cloid`. Bound: `courseId` x3.

```sql
SELECT m.clomapping_ploid, m.cloid, m.ploid, m.clointensity_name, p.plonum, p.ploname, p.program_id
   FROM clomappingplo m
   JOIN plo p ON p.ploid = m.ploid AND p.status = 'active'
  WHERE m.status = 'active'
```

[Src/HelperFunctions/CourseOutline/outlineHead.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/outlineHead.js:61) - run by `outlineHead statement 3 (COURSE_CLO_CANDIDATES)`, the `IN (...)` list. Bound: `courseId` x3.

```sql
SELECT cc.cloid FROM course_clos cc WHERE cc.course_id = ? AND cc.status = 'active'
  UNION SELECT c.cloid FROM courses c WHERE c.course_id = ? AND c.cloid IS NOT NULL
  UNION SELECT pcc.cloid FROM plannedcourse_clos pcc JOIN courses c ON c.planned_course_id = pcc.planned_course_id
         WHERE c.course_id = ? AND pcc.status = 'active'
```

[Src/HelperFunctions/CourseOutline/courseOutline.js:179](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/courseOutline.js:179) - run by `courseReadings`, only with a Book component. Bound: book component ids.

```sql
SELECT sub_component_id, component_id, sub_component_num, config
   FROM subcomponents
  WHERE status = 'active' AND (is_public IS NULL OR is_public <> 0) AND component_id IN (${ph(bookIds)})
  ORDER BY sub_component_id
```

[Src/HelperFunctions/Topics/topicStore.js:75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:75) - run by `topicsOfCode`, when topics are on but were not part of statement 2 (first request per process), if the course has a code. Bound: trimmed course code. `${TOPIC_TREE_COLUMNS}` is `lectures_topic_id AS topic_id, parent_topic_id, topic_name, description`.

```sql
SELECT ${TOPIC_TREE_COLUMNS} FROM lecturetopics
  WHERE course_code = ? AND status = 'active' ORDER BY lectures_topic_id
```

**Tables read:** `courses`, `plannedcourses`, `semesters`, `programs`, `prereqs`, `clo`, `course_clos`, `plannedcourse_clos`, `classcomponent`, `classcomponent_clos`, `clomappingplo`, `plo`, `subcomponents`, `lecturetopics`, `role_assignments`, `employees`, `users`, role/permission tables, `enrollements`, `studentsemesters`, `students`, `information_schema`. **Written:** none.

## 5. Response, refusals, mismatches

`return` keys ([Src/HelperFunctions/CourseOutline/courseOutline.js:241-278](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/courseOutline.js:241)): `courseId, enabled{outline,color}, revision, header{code,title,creditHours,type,semester,program,term,termSuggestion,batch}, staff[{role,name,email}], description, catalogDescription, materials, readings, prerequisites, prerequisiteNote, clos, components, weightTotal, schedule, sections, color, githubOrg, topics, invalidFields?, mayEdit, mayEditGithubOrg`.

Refusals (HTTP 200 `return.error`): no identity; bad `course_id`; "That role does not belong to you."; "You are not enrolled in this course and do not run it." (also any failed access read); "That course does not exist or is not active."; any other thrown message is returned as is (`e.message`, [Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:78](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:78)), which can expose database error text. Missing `course_id` is 400 `E99`.

Mismatches and notes:
- The web fetches the full sheet to show two figures.
- `countTas` matches `TA` / `Lab Engineer` case-sensitively; `instructorOf` is case-insensitive. Roles written by `/course/staff` use that casing; casing of older rows is not verified.
- Enrolled students receive staff email addresses.

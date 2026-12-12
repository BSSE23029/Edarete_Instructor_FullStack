# /api/SubcomponentBundleEdit (GET, PUT)

GET reads one assessment as a form-shaped record (edit, copy, show its paper). PUT saves an edited assessment. The web calls both; no other method is declared.

Shared stages (decrypt, token, URDD ownership, permission check, parameter check, envelope) are in [00-request-lifecycle.md](../00-request-lifecycle.md). Below, only what is specific to this API. Backend is Edarete_Node at `b8306b5e`. Static reading: nothing was run.

## Web side

- GET `?id=`: [NewAssessmentScreen.js:202](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:202) (edit), [NewAssessmentScreen.js:558](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:558) (copy, `CopySheet.pick`), [ItemScreen.js:103](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:103), [StudentWorkScreen.js:46](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:46).
- PUT `?id=`: [NewAssessmentScreen.js:323](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:323) `create()`.

## API object

`SubcomponentBundleEdit_object`, [Src/Apis/ProjectSpecificApis/SubcomponentBundleEdit/SubcomponentBundleEdit.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/SubcomponentBundleEdit/SubcomponentBundleEdit.js:32).

- Config: encryption on, `accessToken: true`, pagination off. `parameters: {steps: []}`, nothing declared or validated.
- Permission: View `view_subcomponents`, Update `update_subcomponents`. `courseScope: { table: "subcomponents" }` (the `id` is a `sub_component_id`).
- Both `queryPayload`s return null; all work is in the inline `postProcessFunction`. The `preProcessFunction: []` sits inside `query` and has no effect; the adapter still adds the two guards.

## Functions that run for both methods

1. `makeActorGuardPreProcess(step)` (pre-process 1, name `__edareteActorGuard`) [Src/HelperFunctions/Authz/actorGuard.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:99), added by the adapter [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371). Takes `req`, payload. Requires a numeric `actionPerformerURDD`, resolves the token user (`tokenUserId` [Src/HelperFunctions/Authz/actorGuard.js:41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:41)), pins the checked URDD onto payload, query and body. Returns null; refuses 403 `E41` via `refuse` [Src/HelperFunctions/Authz/actorGuard.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:34).
   - `permissionFor` [Src/HelperFunctions/CourseScope/courseScope.js:348](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:348) and `operationFor` [Src/HelperFunctions/CourseScope/courseScope.js:339](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:339) pick the permission name for this method. `readMode("URDD_IDENTITY")` [Src/HelperFunctions/Authz/urddOwnership.js:86](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:86) (default `enforce`).
   - `callerOwnsUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147) -> `ownershipVerified` [Src/HelperFunctions/Authz/urddOwnership.js:133](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133); no read if the pipeline already proved it, else `urddBelongsToUser` [Src/HelperFunctions/Authz/urddOwnership.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58) -> `lookupUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38). If it fails: `classifyUrddForUser` [Src/HelperFunctions/Authz/urddOwnership.js:117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:117) -> `ownerOfUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:97), and for a stale own role `urddForUser` [Src/HelperFunctions/Authz/actingUrdd.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44) substitutes another of the caller's roles.
   - `frameworkVerified` [Src/HelperFunctions/Authz/actorGuard.js:93](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:93), else `holdsPermission` [Src/HelperFunctions/Authz/actorGuard.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:64).
2. `makeCourseScopePreProcess(step)` (pre-process 2) [Src/HelperFunctions/CourseScope/courseScope.js:361](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:361). Resolves the `id` to its course through `subcomponents` and checks it, and any `courseId` in the request, against the caller's scope.
   - `grantScopePart` [Src/HelperFunctions/CourseScope/courseScope.js:127](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:127) / `scopeNames` [Src/HelperFunctions/CourseScope/courseScope.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:101), then `resolveGrantScope` [Src/HelperFunctions/CourseScope/courseScope.js:139](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:139): reads grants and attachments, `parseScopeCell` [Src/HelperFunctions/CourseScope/courseScope.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:65), `courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147) (-> `scopeCourseIds` [Src/HelperFunctions/Authz/staffCourses.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:58) -> `parseScope` [Src/HelperFunctions/CourseStaff/courseStaff.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:130)). A teaching role attached to nothing is scoped to no course (`isCourseScopedPermission` [Src/HelperFunctions/CourseScope/courseScope.js:53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:53), `roleForUrdd` [Src/HelperFunctions/CourseScope/courseScope.js:80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:80), `courseGroupsForRole` [Src/HelperFunctions/Authz/courseRoleGrants.js:143](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:143)). Sets `permission_scope`, clears `permission_results`.
   - `courseScopeGuard` [Src/HelperFunctions/Authz/courseScopeGuard.js:204](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:204): `guardMode` [Src/HelperFunctions/Authz/courseScopeGuard.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:56), `scopedCourseIds` [Src/HelperFunctions/Authz/courseScopeGuard.js:83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:83), `excludedCourseIds` [Src/HelperFunctions/Authz/courseScopeGuard.js:113](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:113), `directlyNamedCourseIds` [Src/HelperFunctions/Authz/courseScopeGuard.js:122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:122) (`courseId`, `course_id`, `courses_courseId`, `CourseId`), `targetRowId` [Src/HelperFunctions/Authz/courseScopeGuard.js:159](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:159), `targetTable` [Src/HelperFunctions/Authz/courseScopeGuard.js:142](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:142), `coursesForRow` [Src/HelperFunctions/Authz/courseScopeGuard.js:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:167). An unscoped caller returns early. Throws `SSC: E41` "this permission does not cover that course", answered 403.
3. `queryResolver`: payload functions return null, no SQL.
4. Adapter post-process wrapper [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349): `restoreEscapedValues` (imported [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:40)), runs the handler, on a throw `answerSscError` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56), then `installEnvelope` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124) merges the handler result into the payload and `stripSecrets` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111) removes password keys.

Guard SQL (both methods; `<perm>` is the method's permission):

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

[Src/HelperFunctions/Authz/actorGuard.js:55](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:55) - run by `holdsPermission`, when the permission stage did not already prove it. Bound: `urdd`, `[<perm>]`.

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

[Src/HelperFunctions/CourseScope/courseScope.js:110](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:110) - run by `resolveGrantScope (GRANT_SCOPE_SQL)`, unless the rows rode in the pipeline's caller statement. Bound: `urdd`, `[<perm>]`, `urdd`, `urdd`. The two `${...}` parts are the next two statements.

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

[Src/HelperFunctions/Authz/courseResolution.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseResolution.js:48) - run by `coursesForRow (COURSE_PATHS.subcomponents)`, only when the caller is course-scoped. Bound: the row id.

```sql
SELECT cc.course_id
   FROM subcomponents sc
   JOIN classcomponent cc ON cc.component_id = sc.component_id
  WHERE sc.sub_component_id = ?
```

---

## GET /api/SubcomponentBundleEdit?id=N

### Web side

Reads the first record: `componentId.value`, `subcomponent_*`, `questions` (JSON string: `id, qType, codeContent, cloid, questionMarks, duration, options, modelAnswer, inObe`), `advanced_*` ([draft.js:62](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/assessment/draft.js:62) `draftFromBundle`; [clo.js:69](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/marking/clo.js:69) `paperOf`).

### Execution order (after the common steps)

1. Inline handler [Src/Apis/ProjectSpecificApis/SubcomponentBundleEdit/SubcomponentBundleEdit.js:70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/SubcomponentBundleEdit/SubcomponentBundleEdit.js:70): `projectDB()`, `getSubcomponentBundle(conn, id)`, `releaseConnection`.
2. `getSubcomponentBundle` [Src/HelperFunctions/SubcomponentBundleEdit.js:546](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:546) (`nz`): throws "Missing subcomponent id." / "Subcomponent not found." Returns a one-element array.
   - Reads the subcomponent with its component (**no status filter**); `isAutoWeightage` [Src/HelperFunctions/Weightage/itemWeightage.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Weightage/itemWeightage.js:43).
   - `visibleToForForm` [Src/HelperFunctions/Authz/subcomponentVisibility.js:200](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/subcomponentVisibility.js:200) -> `readVisibleTo` [Src/HelperFunctions/Authz/subcomponentVisibility.js:68](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/subcomponentVisibility.js:68) (query only if the item is restricted to some students).
   - `parseConfig` [Src/HelperFunctions/SubcomponentConfigPreserve.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentConfigPreserve.js:66), `readConfigSettings` [Src/HelperFunctions/SubcomponentConfigPreserve.js:81](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentConfigPreserve.js:81); maps stored settings to `advanced_*`: `prefillQuizPlay` [Src/HelperFunctions/quizPlayConfig.js:63](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/quizPlayConfig.js:63), `normalizeFloor` [Services/SysFunctions/appCheck.js:131](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/appCheck.js:131), `questionCodeOfConfig` [Src/HelperFunctions/SubcomponentQuestionCode.js:138](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentQuestionCode.js:138), `parsePushMode` [Src/HelperFunctions/Github/collaboratorAccess.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/collaboratorAccess.js:31), `normalizeTiers` [Src/HelperFunctions/Github/lateSubmission.js:70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/lateSubmission.js:70).
   - Reads the questions, then `topicsOfItemQuestions` [Src/HelperFunctions/Topics/questionTopics.js:71](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/questionTopics.js:71) (-> `topicsEnabled` [Src/HelperFunctions/Topics/topicStore.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:44)).
   - Per question: `linesOfConfig` [Src/HelperFunctions/SubcomponentDocument/answerLines.js:35](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentDocument/answerLines.js:35), `questionInObe` [Src/HelperFunctions/Obe/load/shape.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:95), one query for CLOs and one for the solution.
3. Handler returns `{return: [record], total_count: 1}`; a validation error becomes `return.error`; other errors return "Failed to load subcomponent." with `details: error.message`.

### SQL

[Src/HelperFunctions/SubcomponentBundleEdit.js:556](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:556) - run by `getSubcomponentBundle`, always. Bound: `id`.

```sql
SELECT s.component_id, cc.course_id, cc.component_name, cc.status AS component_status,
        s.sub_component_num, s.total_marks,
        s.weightage, s.date, s.start_time, s.end_time, s.is_public, s.config,
        s.github_classroom_id, s.github_classroom_org, s.github_assignment_slug,
        s.github_invitation_url, s.github_template_repo_url,
        s.github_allowed_paths, s.github_code_layout
   FROM subcomponents s
   LEFT JOIN classcomponent cc ON cc.component_id = s.component_id
  WHERE s.sub_component_id = ?
```

[Src/HelperFunctions/Authz/subcomponentVisibility.js:203-208](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/subcomponentVisibility.js:203) - run by `visibleToForForm`, only when config has `visibleToStudents`; `${ROSTER_SQL}` is the next block. Bound: urdds. The SQL is assembled in code; this is the source.

```js
const rows = await executeQuery(
  `${ROSTER_SQL} WHERE s.urdd_id IN (${ids.map(() => "?").join(",")})`,
  ids,
  conn,
  false,
);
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

[Src/HelperFunctions/SubcomponentBundleEdit.js:723](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:723) - run by `getSubcomponentBundle`, always. Bound: `id`.

```sql
SELECT question_id, cloid, question_num, description, question_type, question_marks, config
   FROM questions WHERE sub_component_id = ? AND status != 'inactive'
  ORDER BY question_id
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

[Src/HelperFunctions/Topics/questionTopics.js:74](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/questionTopics.js:74) - run by `topicsOfItemQuestions`, when topics are on. Bound: `id`.

```sql
SELECT question_id, lectures_topic_id FROM questions WHERE sub_component_id = ? AND status != 'inactive'
```

[Src/HelperFunctions/SubcomponentBundleEdit.js:773](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:773) - run by `getSubcomponentBundle`, per question. Bound: `question_id`.

```sql
SELECT cloid FROM question_clos WHERE question_id = ? AND status != 'inactive' ORDER BY question_clo_id
```

[Src/HelperFunctions/SubcomponentBundleEdit.js:783](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:783) - run by `getSubcomponentBundle`, per question. Bound: `question_id`.

```sql
SELECT options FROM questionssolution WHERE question_id = ? AND status != 'inactive' LIMIT 1
```

Tables read: `subcomponents`, `classcomponent`, `questions`, `question_clos`, `questionssolution`; conditionally roster tables. Written: none.

### Response and mismatches

`return: [{courseId, componentId{value,label}, subcomponent_*, showAdvanced, visibleToStudents, advanced_*, questions (JSON string), githubEnabled, github_*}]`.

- The record includes MCQ correct flags and model answers; access rests on `view_subcomponents` and course scope.
- A deactivated assessment is still returned.
- The web ignores `github_*`, `answerLines` and `topicId`.

---

## PUT /api/SubcomponentBundleEdit?id=N

### Web side

Body from [body.js:88](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/assessment/body.js:88) `buildBody`: `courseId`, `componentId`, `subcomponent_subComponentNum/totalMarks/weightage/date/startTime/endTime/isPublic`, `questions` (JSON string from [questionWire.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/assessment/questionWire.js:97) `buildQuestions`), `githubEnabled: 'false'` and empty `github_*`, `advanced_*`, `addRubric: 'false'`. Each kept question carries `id`. The reply data is not read.

### Execution order (after the common steps)

1. Inline handler ([Src/Apis/ProjectSpecificApis/SubcomponentBundleEdit/SubcomponentBundleEdit.js:70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/SubcomponentBundleEdit/SubcomponentBundleEdit.js:70), PUT branch): merges body and payload, `projectDB()`, `releaseOnce` [Src/HelperFunctions/Db/releaseOnce.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Db/releaseOnce.js:29), `START TRANSACTION`.
2. `updateSubcomponentBundle(conn, id, payload)` [Src/HelperFunctions/SubcomponentBundleEdit.js:916](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:916).
   - `subcomponentHasSubmissions` [Src/HelperFunctions/SubcomponentBundleEdit.js:154](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:154): counts marks, submissions, question evaluations. With any, the component and total marks may not change (`sameMark` [Src/HelperFunctions/Marks/markValue.js:77](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marks/markValue.js:77); throws on `componentId` / `subcomponent_totalMarks`).
   - Name required. `componentId` from the body, else the stored one.
   - `deriveCourseGithub` [Src/HelperFunctions/SubcomponentBundleCreation.js:266](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:266), `resolveGithubAssignment` [Src/HelperFunctions/Github/githubAssignmentSwitch.js:81](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/githubAssignmentSwitch.js:81) (`githubAnswered` [Src/HelperFunctions/Github/githubAssignmentSwitch.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/githubAssignmentSwitch.js:66)); for a GitHub lab without a slug `deriveSlugForComponent` [Src/HelperFunctions/Github/assignmentRepo.js:231](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/assignmentRepo.js:231) -> `deriveSlugPrefixForComponent` [Src/HelperFunctions/Github/assignmentRepo.js:186](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/assignmentRepo.js:186) (`semesterSegment` [Src/HelperFunctions/Github/assignmentRepo.js:81](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/assignmentRepo.js:81), `normalizeSegment` [Src/HelperFunctions/Github/assignmentRepo.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/assignmentRepo.js:56)), `slugFromPrefix` [Src/HelperFunctions/Github/assignmentRepo.js:216](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/assignmentRepo.js:216). The web always sends `githubEnabled: 'false'`.
   - `resolveRubricCourseId` [Src/HelperFunctions/SubcomponentBundleCreation.js:227](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:227) -> `deriveCourseId` [Src/HelperFunctions/SubcomponentBundleCreation.js:252](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:252).
   - `buildConfig` [Src/HelperFunctions/SubcomponentBundleEdit.js:247](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:247): maps `advanced_*` to the stored JSON. Uses `unwrap`, `s`, `truthy`; `normalizeFloor` [Services/SysFunctions/appCheck.js:131](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/appCheck.js:131); `readSentQuestionCode` [Src/HelperFunctions/SubcomponentQuestionCode.js:68](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentQuestionCode.js:68); `applyTaskDetectionConfig` [Src/HelperFunctions/SubcomponentBundleCreation.js:455](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:455) (-> `stringList` [Src/HelperFunctions/SubcomponentBundleCreation.js:404](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:404)); `applyQuizPlayConfig` [Src/HelperFunctions/quizPlayConfig.js:52](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/quizPlayConfig.js:52) (-> `normalizeSkipMode` [Src/HelperFunctions/quizPlayConfig.js:25](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/quizPlayConfig.js:25), `normalizeSkipLimit` [Src/HelperFunctions/quizPlayConfig.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/quizPlayConfig.js:31)); `applyLabSetupConfig` [Src/HelperFunctions/Labs/labSetupConfig.js:23](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Labs/labSetupConfig.js:23); `normalizeTiers` [Src/HelperFunctions/Github/lateSubmission.js:70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/lateSubmission.js:70); `toMysqlDateTime` [Src/HelperFunctions/Time/mysqlDateTime.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Time/mysqlDateTime.js:61); `visibleToForSave` [Src/HelperFunctions/Authz/subcomponentVisibility.js:186](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/subcomponentVisibility.js:186) (only with `visibleToStudents`); `syncRubricRecord` [Src/HelperFunctions/RubricSync.js:136](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/RubricSync.js:136) -> `ownRubricRow` [Src/HelperFunctions/RubricSync.js:116](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/RubricSync.js:116) only when `addRubric` is true (the web sends `'false'`). Rubric errors are swallowed.
   - `mergeStoredSubcomponentConfig` [Src/HelperFunctions/SubcomponentConfigPreserve.js:263](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentConfigPreserve.js:263) (`parseConfig`, `readConfigSettings`, `keepServerOwnedKeys` [Src/HelperFunctions/SubcomponentConfigPreserve.js:131](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentConfigPreserve.js:131), `carryForwardUnknownKeys` [Src/HelperFunctions/SubcomponentConfigPreserve.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentConfigPreserve.js:101)): stored keys the form did not send are kept.
   - `toMysqlDateTime`, `weightageToStore` [Src/HelperFunctions/Weightage/itemWeightage.js:165](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Weightage/itemWeightage.js:165); UPDATE `subcomponents`.
   - Reads existing questions and used numbers; `parseQuestions` [Src/HelperFunctions/SubcomponentBundleEdit.js:404](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:404); `planQuestionTopics` [Src/HelperFunctions/Topics/questionTopics.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/questionTopics.js:34).
   - **If question evaluations exist** (frozen): `buildQuestionColumns` [Src/HelperFunctions/SubcomponentBundleEdit.js:473](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:473), `frozenQuestionEdits` [Src/HelperFunctions/frozenQuestionEdits.js:26](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/frozenQuestionEdits.js:26) (adding or removing questions throws); updates statements only, then OBE flag / duration (`readSentInObe`, `questionDurationOf` [Src/HelperFunctions/SubcomponentBundleEdit.js:447](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:447), `withQuestionDuration` [Src/HelperFunctions/SubcomponentBundleEdit.js:459](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:459), `withInObe`), then CLO changes (`changedCloIds` [Src/HelperFunctions/SubcomponentBundleEdit.js:114](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:114), `reconcileQuestionClos` [Src/HelperFunctions/SubcomponentBundleEdit.js:869](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:869)), `writeQuestionTopic` [Src/HelperFunctions/Topics/questionTopics.js:60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/questionTopics.js:60); returns `restricted: true`.
   - **Otherwise**, per question: `buildQuestionColumns` [Src/HelperFunctions/SubcomponentBundleEdit.js:473](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:473) (`toCloIds` [Src/HelperFunctions/SubcomponentBundleEdit.js:102](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:102), `questionMarksField` [Src/HelperFunctions/SubcomponentBundleEdit.js:512](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:512), `readSentAnswerLines`, `readSentInObe`, `withInObe`; an invalid existing question is skipped). Existing: `editedQuestionConfig` [Src/HelperFunctions/SubcomponentBundleEdit.js:436](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:436) (`carryQuestionConfig` [Src/HelperFunctions/SubcomponentDocument/answerLines.js:52](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentDocument/answerLines.js:52), `keepObeWeight` [Src/HelperFunctions/SubcomponentBundleEdit.js:424](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:424) -> `questionObeWeight`, `editConfig` [Src/HelperFunctions/Obe/load/configMerge.js:60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/configMerge.js:60), `setQuestionWeight` [Src/HelperFunctions/Obe/load/configMerge.js:86](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/configMerge.js:86)), UPDATE, `upsertSolution` [Src/HelperFunctions/SubcomponentBundleEdit.js:883](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:883) -> `buildSolutionPayload` [Src/HelperFunctions/SubcomponentBundleEdit.js:518](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:518), `reconcileQuestionClos`, `writeQuestionTopic`. New: INSERT and the same. Questions not sent are set inactive (only if at least one was sent).
3. `COMMIT`, release.
4. `syncExtensionBonus(id, {actorUrdd})` [Src/HelperFunctions/Lifelines/extensionBonus.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Lifelines/extensionBonus.js:56) -> `mutateLedger` [Src/HelperFunctions/Lifelines/lifelineStore.js:404](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Lifelines/lifelineStore.js:404); `logLabActivity` [Src/HelperFunctions/LabActivityLog.js:57](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/LabActivityLog.js:57) if a round is granted. Never throws.
5. `broadcastSubcomponentConfig(id, {reason: "subcomponent-form"})` [Src/HelperFunctions/LiveConfigBroadcast.js:107](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/LiveConfigBroadcast.js:107): `configService.getSubcomponentConfig` [Src/Sockets/Controllers/Services/configService.js:145](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Sockets/Controllers/Services/configService.js:145); for the `lab` and `quiz` socket services replaces the cached room config, and if it changed emits the new settings to each connected student socket (`stableJson` [Src/HelperFunctions/LiveConfigBroadcast.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/LiveConfigBroadcast.js:50), `emitConfigToSocket` [Src/HelperFunctions/LiveConfigBroadcast.js:79](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/LiveConfigBroadcast.js:79), `effectiveConfigFor` [Src/Sockets/Controllers/Services/configService.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Sockets/Controllers/Services/configService.js:101)), then `emitRoomStatusToHost` (its own reads were not traced). Returns `{delivered}`.
6. Handler returns the result plus `liveStudentsUpdated`; on error `ROLLBACK` and `return.error` (`dbErrorToMessage` for database errors).

### SQL

`START TRANSACTION`, `COMMIT`, `ROLLBACK` are sent as written.

[Src/HelperFunctions/SubcomponentBundleEdit.js:156](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:156) - run by `subcomponentHasSubmissions`, always. Bound: `id` x3.

```sql
SELECT
  (SELECT COUNT(*) FROM subcomponentmarks
    WHERE sub_component_id = ? AND status = 'active') AS marks,
  (SELECT COUNT(*) FROM studentsubmissions
    WHERE sub_component_id = ? AND status = 'active') AS submissions,
  (SELECT COUNT(*) FROM questionevaluations qe
     JOIN questions q ON q.question_id = qe.question_id
    WHERE q.sub_component_id = ? AND qe.status = 'active') AS evaluations
```

[Src/HelperFunctions/SubcomponentBundleEdit.js:951](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:951) - run by `updateSubcomponentBundle`, only when there is student work. Bound: `id`.

```sql
SELECT component_id, total_marks, weightage FROM subcomponents
  WHERE sub_component_id = ? LIMIT 1
```

[Src/HelperFunctions/SubcomponentBundleEdit.js:1004](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:1004) - run by `updateSubcomponentBundle`, only when no `componentId` is sent. Bound: `id`.

```sql
SELECT component_id FROM subcomponents WHERE sub_component_id = ?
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

[Src/HelperFunctions/SubcomponentBundleCreation.js:256](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:256) - run by `deriveCourseId`, rubric course, topics, CLO check. Bound: componentId.

```sql
SELECT cc.course_id FROM classcomponent cc WHERE cc.component_id = ? LIMIT 1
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

[Src/HelperFunctions/SubcomponentConfigPreserve.js:269](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentConfigPreserve.js:269) - run by `mergeStoredSubcomponentConfig`, always. Bound: `id`.

```sql
SELECT config FROM subcomponents WHERE sub_component_id = ?
```

[Src/HelperFunctions/SubcomponentBundleEdit.js:1050](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:1050) - run by `updateSubcomponentBundle`, always. Bound: componentId, name, date, start, end, totalMarks, weightage, is_public, config, classroomId, classroomOrg, slug, invitationUrl, templateRepoUrl, allowedPaths, codeLayout, actor, `id`.

```sql
UPDATE subcomponents
    SET component_id = COALESCE(?, component_id),
        sub_component_num = ?, date = ?, start_time = ?, end_time = ?,
        total_marks = ?, weightage = ?, is_public = ?, config = ?,
        github_classroom_id = ?, github_classroom_org = ?, github_assignment_slug = ?,
        github_invitation_url = ?, github_template_repo_url = ?, github_allowed_paths = ?,
        github_code_layout = ?,
        updated_by = ?, updated_at = NOW()
  WHERE sub_component_id = ?
```

[Src/HelperFunctions/SubcomponentBundleEdit.js:1113](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:1113) - run by `updateSubcomponentBundle`, always. Bound: `id`.

```sql
SELECT question_id, cloid, description, config FROM questions WHERE sub_component_id = ? AND status != 'inactive'
```

[Src/HelperFunctions/SubcomponentBundleEdit.js:1131](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:1131) - run by `updateSubcomponentBundle`, always. Bound: `id`.

```sql
SELECT question_num FROM questions WHERE sub_component_id = ? AND status = 'active'
```

[Src/HelperFunctions/Topics/topicStore.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/topicStore.js:48) - run by `topicsEnabled`, only if a question has a `topicId`. Bound: none.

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

[Src/HelperFunctions/SubcomponentBundleEdit.js:1217](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:1217) - run by `updateSubcomponentBundle`, frozen: changed statements. Bound: description, actor, qid, `id`.

```sql
UPDATE questions
    SET description = ?, updated_by = ?, updated_at = NOW()
  WHERE question_id = ? AND sub_component_id = ?
```

[Src/HelperFunctions/SubcomponentBundleEdit.js:1252](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:1252) - run by `updateSubcomponentBundle`, frozen: OBE flag or time changed. Bound: config, actor, qid, `id`.

```sql
UPDATE questions SET config = ?, updated_by = ?, updated_at = NOW() WHERE question_id = ? AND sub_component_id = ?
```

[Src/HelperFunctions/SubcomponentBundleEdit.js:1271](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:1271) - run by `updateSubcomponentBundle`, frozen: per question. Bound: qid.

```sql
SELECT cloid FROM question_clos WHERE question_id = ? AND status != 'inactive'
```

[Src/HelperFunctions/SubcomponentBundleEdit.js:1281](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:1281) - run by `updateSubcomponentBundle`, frozen: CLOs changed. Bound: cloid, actor, qid, `id`.

```sql
UPDATE questions SET cloid = ?, updated_by = ?, updated_at = NOW() WHERE question_id = ? AND sub_component_id = ?
```

[Src/HelperFunctions/SubcomponentBundleEdit.js:1361](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:1361) - run by `updateSubcomponentBundle`, normal: existing question. Bound: cloid, number, description, type, marks, config, actor, qid, `id`.

```sql
UPDATE questions
    SET cloid = ?, question_num = ?, description = ?, question_type = ?, question_marks = ?,
        config = ?, updated_by = ?, updated_at = NOW()
  WHERE question_id = ? AND sub_component_id = ?
```

[Src/HelperFunctions/SubcomponentBundleEdit.js:1383](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:1383) - run by `updateSubcomponentBundle`, normal: new question. Bound: `id`, cloid, number, description, type, marks, config, actor, actor.

```sql
INSERT INTO questions
    (sub_component_id, cloid, question_num, description, question_type, question_marks,
     config, status, created_by, updated_by, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, NOW(), NOW())
```

[Src/HelperFunctions/SubcomponentBundleEdit.js:886](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:886) - run by `upsertSolution`, per question (normal path). Bound: qid.

```sql
SELECT questions_help_guide_id FROM questionssolution WHERE question_id = ? AND status != 'inactive' LIMIT 1
```

[Src/HelperFunctions/SubcomponentBundleEdit.js:894](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:894) - run by `upsertSolution`, solution exists. Bound: options, actor, solution id.

```sql
UPDATE questionssolution SET options = ?, updated_by = ?, updated_at = NOW()
  WHERE questions_help_guide_id = ?
```

[Src/HelperFunctions/SubcomponentBundleEdit.js:902](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:902) - run by `upsertSolution`, otherwise. Bound: qid, options, actor, actor.

```sql
INSERT INTO questionssolution (question_id, options, status, created_by, updated_by, created_at, updated_at)
  VALUES (?, ?, 'active', ?, ?, NOW(), NOW())
```

[Src/HelperFunctions/SubcomponentBundleEdit.js:870](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:870) - run by `reconcileQuestionClos`, when CLOs are written. Bound: qid.

```sql
DELETE FROM question_clos WHERE question_id = ?
```

[Src/HelperFunctions/SubcomponentBundleEdit.js:873](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:873) - run by `reconcileQuestionClos`, per CLO. Bound: qid, cloid, actor, actor.

```sql
INSERT IGNORE INTO question_clos
    (question_id, cloid, status, created_by, updated_by, created_at, updated_at)
  VALUES (?, ?, 'active', ?, ?, NOW(), NOW())
```

[Src/HelperFunctions/Topics/questionTopics.js:63](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Topics/questionTopics.js:63) - run by `writeQuestionTopic`, only with a `topicId`. Bound: topic id, actor, qid, `id`.

```sql
UPDATE questions SET lectures_topic_id = ?, updated_by = ?, updated_at = NOW() WHERE question_id = ? AND sub_component_id = ?
```

[Src/HelperFunctions/SubcomponentBundleEdit.js:1409](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:1409) - run by `updateSubcomponentBundle`, per omitted question. Bound: actor, qid, `id`.

```sql
UPDATE questions SET status = 'inactive', updated_by = ?, updated_at = NOW()
  WHERE question_id = ? AND sub_component_id = ?
```

[Src/HelperFunctions/SubcomponentBundleEdit.js:1416](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:1416) - run by `updateSubcomponentBundle`, per omitted question. Bound: actor, qid.

```sql
UPDATE questionssolution SET status = 'inactive', updated_by = ?, updated_at = NOW()
  WHERE question_id = ?
```

[Src/HelperFunctions/Lifelines/lifelineStore.js:413](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Lifelines/lifelineStore.js:413) - run by `mutateLedger`, after commit. Bound: `id`.

```sql
SELECT config FROM subcomponents
  WHERE sub_component_id = ? AND status != 'inactive'
  FOR UPDATE
```

[Src/HelperFunctions/Lifelines/lifelineStore.js:448](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Lifelines/lifelineStore.js:448) - run by `mutateLedger`, only when the ledger changes. Bound: config JSON, `id`.

```sql
UPDATE subcomponents SET config = ? WHERE sub_component_id = ?
```

[Src/HelperFunctions/LabActivityLog.js:107](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/LabActivityLog.js:107) - run by `logLabActivity`, only when a round is granted. Bound: actor, `id`, text, actor, actor.

```sql
INSERT INTO socket_activity_log (urdd_id, sub_component_id, activity_description, created_by, updated_by)
  VALUES (?, ?, ?, ?, ?)
```

[Src/Sockets/Controllers/Services/configService.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Sockets/Controllers/Services/configService.js:147) - run by `getSubcomponentConfig`, after commit. Bound: `id`.

```sql
SELECT config FROM subcomponents WHERE sub_component_id = ? AND status != 'inactive'
```

**Tables read:** `subcomponents`, `subcomponentmarks`, `studentsubmissions`, `questionevaluations`, `questions`, `question_clos`, `questionssolution`, `classcomponent`, `courses`, `plannedcourses`, `semesters`; conditionally `rubrics`, `lecturetopics`, roster tables.
**Written:** `subcomponents`, `questions`, `questionssolution`, `question_clos`; conditionally `rubrics`, `socket_activity_log`. **Side effect:** websocket push to students in a live lab or quiz.

### Response, refusals, mismatches

Success: `return: {subComponentId, questionsUpdated, questionsInserted, questionsDeleted, questionsSkipped, restricted?, message, liveStudentsUpdated}`. Refusals: HTTP 200 `return.error` with `field`; 403 from guards.

Web/server mismatches (already in [02-endpoints.md](../02-endpoints.md)): the web sends `githubEnabled: 'false'` and empty `github_*`, which clears GitHub settings on every save; it sends `answerLines: ''`, which resets custom answer lines.

**Found while tracing (static reading, not tested):**
- The new `componentId` is not checked ([Src/HelperFunctions/SubcomponentBundleEdit.js:1001-1010](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:1001)): the guard resolves the assessment's current course only. With no student work, a course-scoped teacher can move an assessment into another course's component by sending that id (with their own or no `courseId`).
- PUT skips checks that create performs: the course outline's per-component CLO limit (`assertComponentClos`), the component being active, and "graded needs a question".
- Neither method filters on `subcomponents.status`, so a deactivated assessment can still be edited.

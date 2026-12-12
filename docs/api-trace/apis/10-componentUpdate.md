# `PUT /api/teaching/component/update`

Saves a whole component: name, graded, weightage, best-of policy, colour and CLO ticks. Called by the Edit component screen.

All backend references are `Edarete_Node` `b8306b5e`; web references are the working tree. Static reading only: nothing was run. Sealed (`VITE_BACKEND=edarete`) mode is assumed. The 19 shared middleware stages are in [00-request-lifecycle.md](../00-request-lifecycle.md) and are not repeated here.

## Web side

`ComponentFormScreen` "Save changes" ([ComponentFormScreen.js:227](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ComponentFormScreen.js:227)), body: `component_id`, `name`, `graded`, `weightage`, `policy`, `color` (only when the form has one), `cloIds`. The form is filled by `formOf` ([ComponentFormScreen.js:36](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ComponentFormScreen.js:36)), which defaults an empty `policy` to `'N'`.

Chain: screen `send(request)` helper -> [index.js:235](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:235) `callApi` (adds token and URDD, retries a GET once if the server was never reached, signs out on 401) -> [client.js:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:144) `send` (adds `actionPerformerURDD`, seals, `version=1.0`; throws `ApiError` on non-2xx or on `return.error`). The reply body is not read; only success or the error message. On success the screen returns to the course, which reloads.

## API object

`global.TeachingComponentUpdate_object`, [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentUpdate.js:60-104](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentUpdate.js:60).
- `parameters: true`, `pagination: false`; encryption and access token on; no OTP; `queryPayload: ""`.
- `requestMethod: "PUT"`, `permission: "update_classcomponent"`, `courseScope: false`.
- Params, all body, none required: `component_id` number, `name` string, `graded` boolean, `weightage` number, `policy` string, `color` string, `cloIds` array.

The object is not used as written. At boot the framework adapter rewrites it ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:312-417](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:312)): the singular `preProcessFunction` is copied to `preProcessFunctions` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:325-328](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:325)), `database: "mainDb"` is removed ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:336-338](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:336)), the post-process is wrapped ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:344-368](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:344)) and, when a `permission` is declared, two guard steps are put first ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371-377](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371)).

## Execution order

1. **Pre-process 1: actor guard** (`__edareteActorGuard`), built by `makeActorGuardPreProcess` [Src/HelperFunctions/Authz/actorGuard.js:99-156](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:99). Takes `req`, `decryptedPayload`; returns null.
- `permissionFor(declared, req)` [Src/HelperFunctions/CourseScope/courseScope.js:348](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:348) (with `operationFor` [Src/HelperFunctions/CourseScope/courseScope.js:339](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:339)) gives `update_classcomponent`.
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
5. **`updateComponent`** (handler) [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentUpdate.js:34-58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentUpdate.js:34):
   1. `claimedUrdd(req, dp)` [Src/HelperFunctions/TeachingHome/teachingAccess.js:26-29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:26): body then query `actionPerformerURDD`, or null. `tokenUserId(dp)` [Src/HelperFunctions/TeachingHome/teachingAccess.js:20-23](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:20): `decodedToken.userId ?? id ?? dp.userId`. `coerceCourseId(value)` [Src/HelperFunctions/Authz/courseReadAccess.js:50-57](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseReadAccess.js:50): digits-only positive safe integer, else null (used for every id here).
   2. `parseComponent(body)` [Src/HelperFunctions/TeachingHome/teachingComponent.js:116-165](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:116) (pure): `name` 1-255; `graded` boolean; `kindOf(name, type)` [Src/HelperFunctions/Student/assessmentAnalytics.js:42-48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:42) must agree with `graded`; `weightage` via `parseWeight` [Src/HelperFunctions/TeachingHome/teachingComponent.js:103-110](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:103) (0-100, required if graded, else 0 or absent); `policy` up to 255, best-of rules via `looksLikeRule` [Src/HelperFunctions/ComponentTypes/bestPolicy.js:39](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/ComponentTypes/bestPolicy.js:39) / `parseBestPolicy` [Src/HelperFunctions/ComponentTypes/bestPolicy.js:24-31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/ComponentTypes/bestPolicy.js:24) (`formatBestPolicy` [Src/HelperFunctions/ComponentTypes/bestPolicy.js:34-36](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/ComponentTypes/bestPolicy.js:34)), graded only; `color` via `parseRequestedColor` [Src/HelperFunctions/TeachingHome/componentColor.js:72-78](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/componentColor.js:72); `cloIds` up to 30 positive integers, deduplicated, none when not graded. Messages [Src/HelperFunctions/TeachingHome/teachingComponent.js:71-100](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:71).
   3. `findComponent(componentId)` [Src/HelperFunctions/TeachingHome/teachingComponent.js:274-294](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:274) (active component of an active course) -> "does not exist or has been removed".
   4. `runsCourse({urdd, userId, courseId})` [Src/HelperFunctions/TeachingHome/teachingAccess.js:32-36](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:32): true for course staff or a super admin.
   - `courseIdsForUrdd(urdd, conn, req)` [Src/HelperFunctions/Authz/staffCourses.js:153-155](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:153) -> `staffSourceRows` [Src/HelperFunctions/Authz/staffCourses.js:95-101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:95) (reads SQL: staff sources) -> `courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147-150](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147) -> `scopedFrom` / `assignedFrom` [Src/HelperFunctions/Authz/staffCourses.js:121-122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:121) -> `scopeCourseIds` [Src/HelperFunctions/Authz/staffCourses.js:58-63](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:58) -> `parseScope` ([Src/HelperFunctions/CourseStaff/courseStaff.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:130), tolerant parser of `included_id`).
   - Not staff: `isSuperAdmin({userId, urdd})` [Src/HelperFunctions/Authz/superAdmin.js:64-75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:64) (SQL: super admin); any query error answers false. The course comes from the component, not the request. False -> "You do not run this course."
   5. `activeItemCount` [Src/HelperFunctions/TeachingHome/teachingComponent.js:297-300](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:297), then `changeProblem(component, value, items)` [Src/HelperFunctions/TeachingHome/teachingComponent.js:320-327](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:320): with items, graded-ness and kind may not change.
   6. `nameTakenByOther` [Src/HelperFunctions/TeachingHome/teachingComponent.js:303-314](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:303).
   7. `ticksProblem(courseId, cloIds)` [Src/HelperFunctions/TeachingHome/teachingComponent.js:173-186](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:173): nothing to check when empty. `hasComponentClos` [Src/HelperFunctions/CourseOutline/componentClos.js:28](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/componentClos.js:28) -> `hasColumn` [Src/HelperFunctions/Schema/hasColumn.js:29-38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:29) -> `probeColumn` [Src/HelperFunctions/Schema/hasColumn.js:40-61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:40); reads the course; `courseClos` [Src/HelperFunctions/Obe/load/outcomes.js:69-73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:69) -> `courseInfo` [Src/HelperFunctions/Obe/load/course.js:75-82](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:75) (`hasPolicyTable` [Src/HelperFunctions/Obe/load/policyStore.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:31), `shapeInfo` [Src/HelperFunctions/Obe/load/course.js:106-130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:106), `streamOf` [Src/HelperFunctions/Obe/calc/courseStream.js:35](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/courseStream.js:35), `parseCreditHours` [Src/HelperFunctions/Obe/calc/gpa.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/gpa.js:31)) -> `closFromRows` [Src/HelperFunctions/Obe/load/outcomes.js:51-62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:51) -> `mapClo` [Src/HelperFunctions/Obe/load/outcomes.js:29-40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:29), `dedupeClos` [Src/HelperFunctions/Obe/load/outcomes.js:42-45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:42), `cloCode` [Src/HelperFunctions/Obe/load/shape.js:249-254](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:249). (The object passed has no `_cloRows`, so `courseInfo` is re-read by id.)
   8. `requireActingUrdd(dp, req, "changing a course component")` [Src/HelperFunctions/Authz/actingUrdd.js:116-126](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:116): the URDD for `created_by`/`updated_by`; throws if none. -> `resolveActingUrdd` [Src/HelperFunctions/Authz/actingUrdd.js:76-96](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:76) -> `lookupUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:38-53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38) on the declared URDD, else `urddForUser(dp.userId)` [Src/HelperFunctions/Authz/actingUrdd.js:44-56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44).
   9. `colorKeyGiven` = the body has a `color` key.
   10. `K.updateComponent({component, value, colorKeyGiven, actor})` [Src/HelperFunctions/TeachingHome/teachingComponent.js:335-389](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:335): `hasColorColumn` [Src/HelperFunctions/TeachingHome/componentColor.js:30-50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/componentColor.js:30); ticks = `[]` if not graded, else `cloIds`; written only if defined and `hasComponentClos`, inside `withTransaction(fn)` [Src/HelperFunctions/Obe/load/writes.js:87-111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:87): `projectDB()` connection, `START TRANSACTION`, `COMMIT` or `ROLLBACK`, release. with `setComponentTicks(q, {componentId, cloIds, actorUrdd})` [Src/HelperFunctions/CourseOutline/componentClos.js:97-113](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/componentClos.js:97); `ER_DUP_ENTRY` -> `duplicate`; zero affected rows and `findComponent` null -> `gone`; then `gradedWeightTotal(courseId)` [Src/HelperFunctions/TeachingHome/teachingComponent.js:207-220](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:207) -> `kindOf`, `num` [Src/HelperFunctions/Student/assessmentAnalytics.js:21-25](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:21).
   11. Errors: `duplicate` / `gone` messages; else "Could not save the component." `fail(message)` [Src/HelperFunctions/TeachingHome/teachingAccess.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:73): `{ return: { error: true, message }, total_count: 0, message: "Error" }` (HTTP 200).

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

[Src/HelperFunctions/TeachingHome/teachingComponent.js:277-281](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:277), run by `findComponent`, always; again after an update that changed nothing. Bound: `componentId`.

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
[Src/HelperFunctions/TeachingHome/teachingComponent.js:298](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:298), run by `activeItemCount`, always. Bound: `componentId`.

```sql
SELECT COUNT(*) AS n FROM subcomponents WHERE component_id = ? AND status = 'active'
```
[Src/HelperFunctions/TeachingHome/teachingComponent.js:307-309](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:307), run by `nameTakenByOther`, when the kind check passes. Bound: `courseId, name, componentId`.

```sql
SELECT component_id FROM classcomponent
          WHERE course_id = ? AND status = 'active' AND TRIM(component_name) = ? AND component_id <> ?
          LIMIT 1
```
[Src/HelperFunctions/Schema/hasColumn.js:48-51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:48), run by `probeColumn`, cold cache, `classcomponent_clos.cloid`, `obe_policies.obe_policy_id`. Bound: `table`, `column`.

```sql
SELECT 1 AS present
         FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?
        LIMIT 1
```
[Src/HelperFunctions/TeachingHome/teachingComponent.js:176](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:176), run by `ticksProblem`, only when `cloIds` is non-empty. Bound: `courseId`.

```sql
SELECT course_id, cloid, planned_course_id FROM courses WHERE course_id = ? AND status = 'active' LIMIT 1
```
[Src/HelperFunctions/Obe/load/course.js:41-42](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:41), run by `courseInfo`, fragment `CLO_JSON` (only with `cloIds`). Bound: none.

```sql
const CLO_JSON = (alias, linkId) => `JSON_OBJECT('o', ${linkId}, 'cloid', ${alias}.cloid, 'clonum', cl.clonum, 'clodomain_name', cl.clodomain_name,
                 'description', cl.description, 'clo_status', cl.status)`;
```
[Src/HelperFunctions/Obe/load/course.js:43-62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:43), run by `courseInfo`, only with `cloIds`; `policy_json` only when `obe_policies` exists. Bound: see tail.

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
[Src/HelperFunctions/Obe/load/course.js:76-78](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:76), run by `courseInfo`, the select above plus this tail. Bound: `courseId`.

```sql
${COURSE_INFO_SELECT(await PS.hasPolicyTable())}
      WHERE c.course_id = ?
      LIMIT 1
```
`requireActingUrdd` re-runs the `lookupUrdd` SQL above (always, for the declared URDD) and, only if that finds nothing, the `urddForUser` SQL.
[Src/HelperFunctions/TeachingHome/componentColor.js:35-40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/componentColor.js:35), run by `hasColorColumn`, only when the body has `color` (cached). Bound: `"classcomponent"`, `"color"`.

```sql
SELECT 1 AS present
         FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = ?
          AND COLUMN_NAME = ?
        LIMIT 1
```
[Src/HelperFunctions/TeachingHome/teachingComponent.js:351](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:351), run by `updateComponent`, always. `sets` = `component_type = ?, component_name = ?, weightage = ?, component_policy = ?[, color = ?], updated_by = ?`. Bound: values, then `componentId, courseId`.

```sql
UPDATE classcomponent SET ${sets.join(", ")} WHERE component_id = ? AND course_id = ? AND status = 'active'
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
[Src/HelperFunctions/CourseOutline/componentClos.js:100-101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/componentClos.js:100), run by `setComponentTicks`, in the transaction, when ticks are written; the `AND cloid NOT IN (...)` clause only when ids are kept. Bound: `actor, componentId, ...keep`.

```sql
UPDATE classcomponent_clos SET status = 'inactive', updated_by = ?
      WHERE component_id = ? AND status = 'active'${keep.length ? ` AND cloid NOT IN (${keep.map(() => "?").join(",")})` : ""}
```
[Src/HelperFunctions/CourseOutline/componentClos.js:106-108](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/componentClos.js:106), run by `setComponentTicks`, when at least one CLO is ticked. Bound: `(componentId, cloId, actor, actor)` per CLO.

```sql
INSERT INTO classcomponent_clos (component_id, cloid, status, created_by, updated_by)
       VALUES ${keep.map(() => "(?, ?, 'active', ?, ?)").join(", ")}
       ON DUPLICATE KEY UPDATE status = 'active', updated_by = VALUES(updated_by)
```
[Src/HelperFunctions/TeachingHome/teachingComponent.js:210](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:210), run by `gradedWeightTotal`, after a successful write. Bound: `courseId`.

```sql
SELECT component_name, component_type, weightage FROM classcomponent WHERE course_id = ? AND status = 'active'
```

No emails, notifications, files or websocket events.

**Tables read:** `user_roles_designations_department`, `roles_designations_department`, `roles`, `user_role_designation_permissions`, `permissions`, `role_assignments`, `classcomponent`, `courses`, `subcomponents`, `information_schema.COLUMNS`, and with `cloIds` `course_clos`, `plannedcourse_clos`, `clo`, `plannedcourses`, `semesters`, `programs`, `obe_policies`.
**Written:** `classcomponent`, `classcomponent_clos`.

## Response, refusals, mismatches

Success `return`: `{component: {componentId, name, type, kind, graded, weightage, policy, color?, cloIds?}, weightTotal}`.
Refusals: 401; 403 `E41`; otherwise HTTP 200 `return: {error, message}`.

Notes and mismatches:
- The web omits `color` when it has none, so it never sends the `color: null` reset.
- The web always sends `cloIds` and `ticksProblem` rejects the whole save if any one is not a current CLO of the course. A stored tick for a CLO no longer on the course would be offered in no checkbox yet still be sent (removal through the CLO endpoint switches ticks off; other removal routes not checked).
- Items are counted outside the transaction, so an item added between the check and the update is not seen.

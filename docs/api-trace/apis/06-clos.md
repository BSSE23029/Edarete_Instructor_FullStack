# `/api/teaching/course/clos`: GET, POST, PUT, DELETE

A course's CLOs for course settings: read (with sharing, usage, PLO mapping), add, change, remove. **The web calls GET only.** No screen calls POST, PUT or DELETE (`PATHS.clos` appears only in `useApi` reads).

All backend references are `Edarete_Node` `b8306b5e`; web references are the working tree. Static reading only: nothing was run. Sealed (`VITE_BACKEND=edarete`) mode is assumed. The 19 shared middleware stages are in [00-request-lifecycle.md](../00-request-lifecycle.md) and are not repeated here.

## Web side (GET)

| Screen / hook | Call | Reply fields read |
|---|---|---|
| New/Edit component | [ComponentFormScreen.js:98](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ComponentFormScreen.js:98) `useApi(PATHS.clos, {course_id})` | `clos[].cloId`, name via `cloName` |
| New assessment | [NewAssessmentScreen.js:195](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:195) (only once a course is picked) | `clos[]` as picker options |
| Item | [ItemScreen.js:105](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:105) | `clos[]` for labels and the re-tag picker |
| Student work | [StudentWorkScreen.js:49](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:49) (`useQuestionInfo`, skipped without `courseId`) | `clos[]` for labels |

Chain: screen -> [useApi.js:24](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useApi.js:24) `useApi` -> [index.js:235](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:235) `callApi` (adds token and URDD, retries a GET once if the server was never reached, signs out on 401) -> [client.js:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:144) `send` (adds `actionPerformerURDD`, seals, `version=1.0`; throws `ApiError` on non-2xx or on `return.error`). Sent: `GET ?version=1.0&course_id=N`.
Labels come from `cloName` [clo.js:20](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/marking/clo.js:20) (`number`, else `code`, else `label`; `label` is not sent) and `cloOptionsOf` [clo.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/marking/clo.js:29) (`cloId`).

## API object

`global.TeachingCourseClos_object`, [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:152-196](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:152). One object for four methods (`requestMethod` list); `teachingCourseClos` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:144-150](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:144) dispatches on `req.method`.

- Flags: `parameters: true`, `multistep: false`, `pagination: false`; `platformEncryption`, `accessToken` on; no OTP. `queryPayload: ""`.
- `permission: "view_clo"` (all methods); `courseScope: false`. Writes check a second atom inside the handler.
- Params (all `required: false`): `course_id` number (query), `clo_id` number (query), `description` string (body), `domain` string, `number` string, `level` string, `plos` array (body). Real validation is in the handler and `parseClo`.

The object is not used as written. At boot the framework adapter rewrites it ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:312-417](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:312)): the singular `preProcessFunction` is copied to `preProcessFunctions` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:325-328](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:325)), `database: "mainDb"` is removed ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:336-338](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:336)), the post-process is wrapped ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:344-368](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:344)) and, when a `permission` is declared, two guard steps are put first ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371-377](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371)).

## Common steps (all four methods)

**Pre-process 1: actor guard** (`__edareteActorGuard`), built by `makeActorGuardPreProcess` [Src/HelperFunctions/Authz/actorGuard.js:99-156](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:99). Takes `req`, `decryptedPayload`; returns null.
- `permissionFor(declared, req)` [Src/HelperFunctions/CourseScope/courseScope.js:348](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:348) (with `operationFor` [Src/HelperFunctions/CourseScope/courseScope.js:339](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:339)) gives `view_clo`.
- `readMode("URDD_IDENTITY","enforce")` [Src/HelperFunctions/Authz/urddOwnership.js:86-89](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:86); `off` skips the whole guard.
- `actionPerformerURDD` must be all digits, else `refuse` (403 `E41`).
- `tokenUserId(req, decryptedPayload)` [Src/HelperFunctions/Authz/actorGuard.js:41-52](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:41): decoded token's user id, else verifies the `accesstoken` header.
- `callerOwnsUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:147-150](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147) -> `ownershipVerified` [Src/HelperFunctions/Authz/urddOwnership.js:133-139](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133) (no read when the shared pipeline already proved ownership), else `urddBelongsToUser` [Src/HelperFunctions/Authz/urddOwnership.js:58-79](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58) -> `lookupUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:38-53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38) (SQL: lookupUrdd).
- Not owned: `classifyUrddForUser` [Src/HelperFunctions/Authz/urddOwnership.js:117-122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:117) -> `ownerOfUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:97-106](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:97); own but stale (or, in `warn` mode, anything but another user's) is replaced by `urddForUser` [Src/HelperFunctions/Authz/actingUrdd.js:44-56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44); otherwise `refuse` "that actionPerformerURDD is not yours".
- Pins the checked URDD on `decryptedPayload`, `req.query`, `req.body`.
- `frameworkVerified` [Src/HelperFunctions/Authz/actorGuard.js:93-97](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:93) skips the next read when the shared permission check already proved the atom; else `holdsPermission` [Src/HelperFunctions/Authz/actorGuard.js:64-67](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:64) (SQL: holdsPermission). Missing atom -> `refuse`.
- `refuse` [Src/HelperFunctions/Authz/actorGuard.js:34-39](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:34): `LogError(res, 403, "permissionHandler", message, "E41")` writes the error reply and log, then throws.

**Pre-process 2: course scope** (`makeCourseScopePreProcess`, [Src/HelperFunctions/CourseScope/courseScope.js:361](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:361)). The object declares `courseScope: false`, so its inner `ask` returns null and the step does nothing and runs no SQL; its `contextRead` / `discardsPermissionResults` hooks also answer null / false.

**Query step.** `queryPayload` is `""`: the framework resolver runs no endpoint SQL (the adapter wraps the empty value, still empty).

**Post-process wrapper** (adapter) [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349-366](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349): `restoreEscapedValues(dp)` [Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61), clears the (empty) query output, calls the handler, then `installEnvelope` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124-156](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124), which re-shapes the outgoing body so the handler's `return` / `total_count` / `message` sit at payload level and runs `stripSecrets` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111-122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111) (drops `*password` keys). A handler throw carrying `SSC: Exx` is turned into its status by `answerSscError` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56-66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56).

Shared helpers:
- `claimedUrdd(req, dp)` [Src/HelperFunctions/TeachingHome/teachingAccess.js:26-29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:26): body then query `actionPerformerURDD`, or null. `tokenUserId(dp)` [Src/HelperFunctions/TeachingHome/teachingAccess.js:20-23](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:20): `decodedToken.userId ?? id ?? dp.userId`.
- `coerceCourseId(value)` [Src/HelperFunctions/Authz/courseReadAccess.js:50-57](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseReadAccess.js:50): digits-only positive safe integer, else null (used for every id here).
- `fail(message, extra)` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:39](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:39): `{ return: { error: true, message, ...extra }, total_count: 0, message: "Error" }`. `failFrom(e, fallback)` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:41-50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:41): a `CloError` [Src/HelperFunctions/TeachingHome/courseClos.js:78-83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:78) keeps its message / `code` / `questions` (thrown by `refuse` [Src/HelperFunctions/TeachingHome/courseClos.js:84-86](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:84)); `ER_DUP_ENTRY` -> "saved by someone else"; anything else -> `fallback`. Messages: [Src/HelperFunctions/TeachingHome/courseClos.js:50-76](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:50).

### Guard SQL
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


### `loadCourseClos` (used by GET, and again to build every write's reply)
`loadCourseClos(courseId)` [Src/HelperFunctions/TeachingHome/courseClos.js:276-319](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:276), takes a checked course id; returns `{courseId, source, program, plos[], clos[]}`; throws `CloError(notFound, NOT_FOUND)`.
1. `courseInfo(courseId)` [Src/HelperFunctions/Obe/load/course.js:75-82](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:75) (started early). Calls `hasPolicyTable` [Src/HelperFunctions/Obe/load/policyStore.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:31) -> `hasColumn` [Src/HelperFunctions/Schema/hasColumn.js:29-38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:29) -> `probeColumn` [Src/HelperFunctions/Schema/hasColumn.js:40-61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:40) (cached), then `shapeInfo` [Src/HelperFunctions/Obe/load/course.js:106-130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:106) -> `streamOf` [Src/HelperFunctions/Obe/calc/courseStream.js:35](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/courseStream.js:35), `parseCreditHours` [Src/HelperFunctions/Obe/calc/gpa.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/gpa.js:31), `ymd` [Src/HelperFunctions/Obe/load/shape.js:237-246](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:237), `attachCarried` [Src/HelperFunctions/Obe/load/course.js:94-104](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:94) (hidden `_cloRows`, `_policyRows`), `jsonList` [Src/HelperFunctions/Obe/load/course.js:69-72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:69) -> `parseJson` [Src/HelperFunctions/Obe/load/shape.js:34-43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:34). Throws `COURSE_NOT_FOUND`.
2. `courseRow(courseId)` [Src/HelperFunctions/TeachingHome/courseClos.js:134-149](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:134): active course with its programme.
3. `courseClos(info)` [Src/HelperFunctions/Obe/load/outcomes.js:69-73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:69) -> `closFromRows` [Src/HelperFunctions/Obe/load/outcomes.js:51-62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:51) -> `mapClo` [Src/HelperFunctions/Obe/load/outcomes.js:29-40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:29) -> `cloCode` [Src/HelperFunctions/Obe/load/shape.js:249-254](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:249); `dedupeClos` [Src/HelperFunctions/Obe/load/outcomes.js:42-45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:42). Source order: `course_clos`, else `courses.cloid`, else `plannedcourse_clos`. No SQL of its own.
4. In parallel:
   - `cloFacts(courseId, ids)` [Src/HelperFunctions/TeachingHome/courseClos.js:251-274](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:251): `hasComponentClos` [Src/HelperFunctions/CourseOutline/componentClos.js:28](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/componentClos.js:28) -> `hasColumn`; one `UNION ALL` of `LINKED_SQL`, `LEGACY_SQL`, `PLANNED_SQL`, `NUMBER_SQL`, `QUESTION_USE_SQL`, `COMPONENT_USE_SQL`.
   - `cloMappings(ids)` [Src/HelperFunctions/Obe/load/outcomes.js:186-201](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:186) -> `intId` [Src/HelperFunctions/Obe/load/shape.js:25-31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:25), `cloMappingFrom` [Src/HelperFunctions/Obe/load/outcomes.js:204-215](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:204) -> `ploCode` [Src/HelperFunctions/Obe/load/shape.js:257-262](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:257).
   - `programPlos(programId)` [Src/HelperFunctions/Obe/load/outcomes.js:225-228](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:225) -> `ploFrom` [Src/HelperFunctions/Obe/load/outcomes.js:218](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:218); skipped without a programme.
5. Shapes each CLO: `owned` = source is `course_clos` and no other holder; `level` = first mapping with `emphasis`.

#### SQL of loadCourseClos
[Src/HelperFunctions/Schema/hasColumn.js:48-51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:48), run by `probeColumn`, on a cold or expired cache for `obe_policies.obe_policy_id` and `classcomponent_clos.cloid`. Bound: `table`, `column`.

```sql
SELECT 1 AS present
         FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?
        LIMIT 1
```
`courseInfo` selects from the template below; the `policy_json` sub-select is included only when `obe_policies` exists. `${CLO_JSON(alias, link)}` expands to the first block.

[Src/HelperFunctions/Obe/load/course.js:41-42](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:41), run by `courseInfo (CLO_JSON fragment)`, always. Bound: none.

```sql
const CLO_JSON = (alias, linkId) => `JSON_OBJECT('o', ${linkId}, 'cloid', ${alias}.cloid, 'clonum', cl.clonum, 'clodomain_name', cl.clodomain_name,
                 'description', cl.description, 'clo_status', cl.status)`;
```
[Src/HelperFunctions/Obe/load/course.js:43-62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:43), run by `courseInfo`, always. Bound: `courseId` (via the next block).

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
[Src/HelperFunctions/Obe/load/course.js:76-78](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:76), run by `courseInfo`, always: the select above plus this tail. Bound: `courseId`.

```sql
${COURSE_INFO_SELECT(await PS.hasPolicyTable())}
      WHERE c.course_id = ?
      LIMIT 1
```
[Src/HelperFunctions/TeachingHome/courseClos.js:138-144](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:138), run by `courseRow`, always (the writes add `FOR UPDATE`). Bound: `courseId`.

```sql
SELECT c.course_id, c.cloid, c.planned_course_id, p.program_id, p.program_name
           FROM courses c
           LEFT JOIN plannedcourses pc ON pc.planned_course_id = c.planned_course_id
           LEFT JOIN semesters s ON s.semester_id = pc.semester_id
           LEFT JOIN programs p ON p.program_id = s.program_id
          WHERE c.course_id = ? AND c.status = 'active'
          LIMIT 1${lock ? " FOR UPDATE" : ""}
```
**cloFacts parts** (each wrapped in `( )` and joined with `UNION ALL`; only when the course has CLOs). `ph(ids)` is one `?` per CLO; `sel` is the literal `kind` column list passed at [Src/HelperFunctions/TeachingHome/courseClos.js:255-261](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:255).

[Src/HelperFunctions/TeachingHome/courseClos.js:255-261](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:255), run by `cloFacts (select lists)`, always. Bound: none.

```sql
    LINKED_SQL(courseId, cloIds, "'linked' AS kind, cloid, COUNT(DISTINCT course_id) AS n, NULL AS clonum"),
    LEGACY_SQL(courseId, cloIds, "'legacy' AS kind, cloid, COUNT(*) AS n, NULL AS clonum"),
    PLANNED_SQL(cloIds, "'planned' AS kind, cloid, NULL AS n, NULL AS clonum"),
    NUMBER_SQL(cloIds, "'number' AS kind, cloid, NULL AS n, clonum"),
    QUESTION_USE_SQL(courseId, cloIds, "'questions' AS kind, t.cloid, COUNT(DISTINCT t.question_id) AS n, NULL AS clonum"),
  ];
  if (withTicks) parts.push(COMPONENT_USE_SQL(courseId, cloIds, "'components' AS kind, x.cloid, COUNT(*) AS n, NULL AS clonum"));
```
[Src/HelperFunctions/TeachingHome/courseClos.js:160-161](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:160), run by `LINKED_SQL`, arm `linked`. Bound: `courseId`, `cloIds`.

```sql
SELECT ${sel} FROM course_clos WHERE status = 'active' AND course_id <> ? AND cloid IN (${ph(ids)}) GROUP BY cloid
```
[Src/HelperFunctions/TeachingHome/courseClos.js:162-163](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:162), run by `LEGACY_SQL`, arm `legacy`. Bound: `courseId`, `cloIds`.

```sql
SELECT ${sel} FROM courses WHERE course_id <> ? AND cloid IN (${ph(ids)}) GROUP BY cloid
```
[Src/HelperFunctions/TeachingHome/courseClos.js:164-165](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:164), run by `PLANNED_SQL`, arm `planned`. Bound: `cloIds`.

```sql
SELECT DISTINCT ${sel} FROM plannedcourse_clos WHERE status = 'active' AND cloid IN (${ph(ids)})
```
[Src/HelperFunctions/TeachingHome/courseClos.js:166](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:166), run by `NUMBER_SQL`, arm `number`. Bound: `cloIds`.

```sql
SELECT ${sel} FROM clo WHERE cloid IN (${ph(ids)})
```
[Src/HelperFunctions/TeachingHome/courseClos.js:168-180](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:168), run by `QUESTION_USE_SQL`, arm `questions`. Bound: `cloIds`, `cloIds`, `courseId`.

```sql
SELECT ${sel}
         FROM (
           SELECT qc.question_id, qc.cloid FROM question_clos qc WHERE qc.status = 'active' AND qc.cloid IN (${ph(ids)})
           UNION
           SELECT qu.question_id, qu.cloid FROM questions qu
            WHERE qu.cloid IN (${ph(ids)})
              AND NOT EXISTS (SELECT 1 FROM question_clos z WHERE z.question_id = qu.question_id AND z.status = 'active')
         ) t
         JOIN questions qs ON qs.question_id = t.question_id AND qs.status = 'active'
         JOIN subcomponents sc ON sc.sub_component_id = qs.sub_component_id AND sc.status = 'active'
         JOIN classcomponent cc ON cc.component_id = sc.component_id AND cc.status = 'active'
        WHERE cc.course_id = ?
        GROUP BY t.cloid
```
[Src/HelperFunctions/TeachingHome/courseClos.js:184-188](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:184), run by `COMPONENT_USE_SQL`, arm `components`, only when `classcomponent_clos` exists. Bound: `courseId`, `cloIds`.

```sql
SELECT ${sel}
         FROM classcomponent_clos x
         JOIN classcomponent cc ON cc.component_id = x.component_id AND cc.status = 'active'
        WHERE x.status = 'active' AND cc.course_id = ? AND x.cloid IN (${ph(ids)})
        GROUP BY x.cloid
```
[Src/HelperFunctions/Obe/load/outcomes.js:167-170](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:167), run by `cloMappings (CLO_MAPPINGS_SELECT)`, when the course has CLOs. Bound: see next.

```sql
SELECT m.clomapping_ploid, m.cloid, m.ploid, m.clointensity_name, p.plonum, p.ploname, p.program_id
       FROM clomappingplo m
       JOIN plo p ON p.ploid = m.ploid AND p.status = 'active'
      WHERE m.status = 'active'
```
[Src/HelperFunctions/Obe/load/outcomes.js:195-199](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:195), run by `cloMappings`, completes the select above; `${extra}` is empty here (no programme filter). Bound: `cloIds`.

```sql
${CLO_MAPPINGS_SELECT} AND m.cloid IN (${ph(ids)})${extra}
      ORDER BY p.plonum, m.ploid, m.cloid
```
[Src/HelperFunctions/Obe/load/outcomes.js:172](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:172), run by `programPlos (PROGRAM_PLOS_SELECT)`, when the course has a programme; `ORDER BY plonum, ploid` is appended at [Src/HelperFunctions/Obe/load/outcomes.js:226](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:226). Bound: `programId`.

```sql
SELECT ploid, plonum, ploname FROM plo WHERE program_id = ? AND status = 'active'
```

## GET

Execution: actor guard -> scope no-op -> wrapper -> `getClos` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:65-87](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:65):
1. `claimedUrdd`, `coerceCourseId(query.course_id)`; refusals "No caller identity" / "course_id must be a course id."
2. `runsCourseWith({urdd, userId, courseId, extras})` [Src/HelperFunctions/TeachingHome/teachingAccess.js:46-54](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:46): one read of staff facts, super admin and four `may_*` flags. -> `courseReadFacts` [Src/HelperFunctions/Authz/courseReadAccess.js:106-132](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseReadAccess.js:106) -> `courseIdsFromRows`. `MAY_ATOMS` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:63](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:63) = `add_clo`, `update_clo`, `delete_clo`, `update_clomappingplo`; each extra is `HOLDS_PERMISSION_SQL`. Not staff and not super admin -> "You do not run this course."
3. `loadCourseClos` (above). Reply `{ ...sheet, may: {add, edit, remove, map} }`, `total_count` = number of CLOs.

### SQL (GET only)
[Src/HelperFunctions/Authz/courseReadAccess.js:113-122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseReadAccess.js:113), run by `courseReadFacts`, always; the template that assembles one `UNION ALL` of the arms below. Each extra becomes a `SELECT ... WHERE EXISTS (...)` arm. Bound: `urdd, urdd, urdd, courseId`, then each extra's params.

```sql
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
```
[Src/HelperFunctions/Authz/staffCourses.js:66-70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:66), run by `courseReadFacts`, arm `scope`. Bound: `urdd`.

```sql
SELECT 'scope' AS kind, included_id, NULL AS course_id
       FROM user_role_designation_permissions
      WHERE user_role_designation_department_id = ?
        AND status != 'inactive'
        AND included_id IS NOT NULL
```
[Src/HelperFunctions/Authz/staffCourses.js:73-79](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:73), run by `courseReadFacts`, arm `assigned`. Bound: `urdd`.

```sql
SELECT 'assigned' AS kind, NULL AS included_id, ra.scope_id AS course_id
       FROM role_assignments ra
       JOIN courses c ON c.course_id = ra.scope_id
      WHERE ra.urdd_id = ?
        AND ra.scope_type = 'course'
        AND ra.status != 'inactive'
        AND c.status = 'active'
```
[Src/HelperFunctions/Authz/studentEnrollment.js:72-85](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/studentEnrollment.js:72), run by `courseReadFacts`, arm `enrolment` (read but unused by this API). Bound: `urdd`, `courseId`.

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
[Src/HelperFunctions/Authz/superAdmin.js:31-43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:31), run by `courseReadFacts`, extra `super_admin`. Bound: `"super_admin_access"`, `urdd`, `userId`.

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
[Src/HelperFunctions/Authz/actorGuard.js:55-62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:55), run by `courseReadFacts`, extras `may_add`, `may_edit`, `may_remove`, `may_map`. Bound: `urdd`, `[atom]`.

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

## POST (no web caller)

Body `{course_id, description, domain?, number?, level?, plos?}`. Execution: guard -> `postClo` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:89-104](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:89):
1. `caller` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:53-60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:53): `claimedUrdd`, `coerceCourseId`, `runsCourse({urdd, userId, courseId})` [Src/HelperFunctions/TeachingHome/teachingAccess.js:32-36](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:32): true for course staff or a super admin.
   - `courseIdsForUrdd(urdd, conn, req)` [Src/HelperFunctions/Authz/staffCourses.js:153-155](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:153) -> `staffSourceRows` [Src/HelperFunctions/Authz/staffCourses.js:95-101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:95) (reads SQL: staff sources) -> `courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147-150](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147) -> `scopedFrom` / `assignedFrom` [Src/HelperFunctions/Authz/staffCourses.js:121-122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:121) -> `scopeCourseIds` [Src/HelperFunctions/Authz/staffCourses.js:58-63](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:58) -> `parseScope` ([Src/HelperFunctions/CourseStaff/courseStaff.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:130), tolerant parser of `included_id`).
   - Not staff: `isSuperAdmin({userId, urdd})` [Src/HelperFunctions/Authz/superAdmin.js:64-75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:64) (SQL: super admin); any query error answers false.
2. `parseClo(body)` [Src/HelperFunctions/TeachingHome/courseClos.js:98-130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:98) -> `text` / `has` [Src/HelperFunctions/TeachingHome/courseClos.js:90-91](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:90): `description` required, at most 255; `domain` one of `DOMAINS` ([Src/HelperFunctions/Obe/calc/bloom.js:17](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/bloom.js:17)) case-insensitive; `number` up to 20; `level` up to 20; `plos` up to 30 positive integers, deduplicated. Limits [Src/HelperFunctions/TeachingHome/courseClos.js:46](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:46).
3. `holdsPermission(urdd, ["add_clo"])`; with `plos` or `level`, also `["update_clomappingplo"]`.
4. `requireActingUrdd(dp, req, "adding a course CLO")` [Src/HelperFunctions/Authz/actingUrdd.js:116-126](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:116): the URDD for `created_by`/`updated_by`; throws if none. -> `resolveActingUrdd` [Src/HelperFunctions/Authz/actingUrdd.js:76-96](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:76) -> `lookupUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:38-53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38) on the declared URDD, else `urddForUser(dp.userId)` [Src/HelperFunctions/Authz/actingUrdd.js:44-56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44).
5. `addCourseClo({courseId, actor, value})` [Src/HelperFunctions/TeachingHome/courseClos.js:379-398](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:379), inside `withTransaction` [Src/HelperFunctions/Obe/load/writes.js:87-111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:87) (`projectDB()`, `START TRANSACTION` / `COMMIT` / `ROLLBACK`, release):
   - `courseRow(courseId, q, true)` (locks); `resolved(row)` [Src/HelperFunctions/TeachingHome/courseClos.js:151-156](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:151) -> `courseClos` -> `courseInfo` (a second, non-transaction connection).
   - Refuses at 30 CLOs; `numbersOf` [Src/HelperFunctions/TeachingHome/courseClos.js:341-344](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:341); `nextNumber` [Src/HelperFunctions/TeachingHome/courseClos.js:335-338](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:335); duplicate by `sameNumber` [Src/HelperFunctions/TeachingHome/courseClos.js:339](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:339); `plos`/`level` without a programme -> "no PLOs to map".
   - `materialise` [Src/HelperFunctions/TeachingHome/courseClos.js:324-332](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:324) (copies a legacy / planned list into `course_clos`), inserts `clo` and `course_clos`.
   - `writeMappings` [Src/HelperFunctions/TeachingHome/courseClos.js:347-372](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:347) when `plos` or `level`: `programPlos`; foreign PLO or level without PLO refused; deactivates dropped rows, updates kept, inserts new.
6. Reply `{cloId, ...loadCourseClos}` (no `may`).

## PUT (no web caller)

Body `{course_id, clo_id, description?, domain?, number?, level?, plos?}`. Execution: guard -> `putClo` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:106-125](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:106):
1. `caller`; `coerceCourseId(clo_id)`; `parseClo(body, {partial: true})` (only sent keys).
2. Text keys need `update_clo`; `plos`/`level` need `update_clomappingplo` (`holdsPermission`).
3. `requireActingUrdd(..., "changing a course CLO")`.
4. `updateCourseClo` [Src/HelperFunctions/TeachingHome/courseClos.js:405-441](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:405) in `withTransaction`: `courseRow` lock, `resolved`, CLO must be on the course; `sharing` [Src/HelperFunctions/TeachingHome/courseClos.js:193-209](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:193) (three parallel reads on the transaction); not owned -> `code: "SHARED"`. Number clash via `numbersOf`. `UPDATE clo`; then `writeMappings` (if `plos`) or a level-only update of existing mappings.
5. Reply `{cloId, ...loadCourseClos}`.

## DELETE (no web caller)

`?course_id=N&clo_id=M`. Execution: guard -> `deleteClo` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:127-141](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:127):
1. `caller`, `clo_id` from query then body; `holdsPermission(["delete_clo"])`; `requireActingUrdd(..., "removing a course CLO")`.
2. `removeCourseClo` [Src/HelperFunctions/TeachingHome/courseClos.js:450-479](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:450): `hasComponentClos` first, then `withTransaction`: `courseRow` lock, `resolved`, on course, not the last one; `questionUse` [Src/HelperFunctions/TeachingHome/courseClos.js:216-224](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:216) > 0 -> `code: "IN_USE", questions`; `sharing`; `materialise`; unlink in `course_clos`; switch off component ticks; if owned also its mappings and the `clo` row.
3. Reply `{cloId, removed: true, deleted, ...loadCourseClos}`.

## SQL used by the writes

[Src/HelperFunctions/Authz/staffCourses.js:66-70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:66), run by `staffSourceRows (first arm of STAFF_SOURCE_SQL)`, in `caller()`. Bound: `urdd`.

```sql
SELECT 'scope' AS kind, included_id, NULL AS course_id
       FROM user_role_designation_permissions
      WHERE user_role_designation_department_id = ?
        AND status != 'inactive'
        AND included_id IS NOT NULL
```

[Src/HelperFunctions/Authz/staffCourses.js:73-79](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:73), run by `staffSourceRows (second arm)`, in `caller()`. Bound: `urdd`.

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

[Src/HelperFunctions/Obe/load/writes.js:93-102](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/writes.js:93), run by `withTransaction`, around every write: `START TRANSACTION`, then `COMMIT`, or `ROLLBACK` on any throw. Bound: none.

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
`courseRow` (above) runs with ` FOR UPDATE`; `courseInfo` and `programPlos` SQL are as above.

[Src/HelperFunctions/TeachingHome/courseClos.js:343](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:343), run by `numbersOf`, POST; PUT when `number` is sent. Bound: `cloIds`.

```sql
SELECT cloid, clonum FROM clo WHERE cloid IN (${ph(cloIds)})
```
[Src/HelperFunctions/TeachingHome/courseClos.js:326-331](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:326), run by `materialise`, POST and DELETE, only when the list is not read from `course_clos` and is not empty. Bound: `(course_id, cloid, actor, actor)` per CLO.

```sql
INSERT INTO course_clos (course_id, cloid, status, created_by, updated_by)
     VALUES ${list.clos.map(() => "(?, ?, 'active', ?, ?)").join(", ")}
     ON DUPLICATE KEY UPDATE status = 'active', updated_by = VALUES(updated_by)
```
[Src/HelperFunctions/TeachingHome/courseClos.js:392](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:392), run by `addCourseClo`, POST. Bound: `number, domain, description, actor, actor`.

```sql
INSERT INTO clo (clonum, clodomain_name, description, status, created_by, updated_by) VALUES (?, ?, ?, 'active', ?, ?)
```
[Src/HelperFunctions/TeachingHome/courseClos.js:394](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:394), run by `addCourseClo`, POST. Bound: `courseId, cloId, actor, actor`.

```sql
INSERT INTO course_clos (course_id, cloid, status, created_by, updated_by) VALUES (?, ?, 'active', ?, ?)
```
[Src/HelperFunctions/TeachingHome/courseClos.js:354-355](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:354), run by `writeMappings`, when mappings are written. Bound: `cloId`, `programId`.

```sql
SELECT m.clomapping_ploid, m.ploid FROM clomappingplo m JOIN plo p ON p.ploid = m.ploid
        WHERE m.cloid = ? AND m.status = 'active' AND p.program_id = ? FOR UPDATE
```
[Src/HelperFunctions/TeachingHome/courseClos.js:360](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:360), run by `writeMappings`, mappings to drop. Bound: `actor`, ids.

```sql
UPDATE clomappingplo SET status = 'inactive', updated_by = ? WHERE clomapping_ploid IN (${ph(drop)})
```
[Src/HelperFunctions/TeachingHome/courseClos.js:362](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:362), run by `writeMappings`, mappings kept. Bound: `level|null`, `actor`, ids.

```sql
UPDATE clomappingplo SET clointensity_name = ?, updated_by = ? WHERE clomapping_ploid IN (${ph(keep)})
```
[Src/HelperFunctions/TeachingHome/courseClos.js:367-368](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:367), run by `writeMappings`, PLOs newly mapped. Bound: `(cloId, ploId, level, actor, actor)` per PLO.

```sql
INSERT INTO clomappingplo (cloid, ploid, clointensity_name, status, created_by, updated_by)
       VALUES ${add.map(() => "(?, ?, ?, 'active', ?, ?)").join(", ")}
```
`sharing` (PUT, DELETE) runs `LINKED_SQL`, `LEGACY_SQL`, `PLANNED_SQL` above with their default select lists, and `questionUse` (DELETE) runs `QUESTION_USE_SQL` with its default:

[Src/HelperFunctions/TeachingHome/courseClos.js:160-165](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:160), run by `sharing builders (default `sel`)`, PUT, DELETE. Bound: as above.

```sql
const LINKED_SQL = (courseId, ids, sel = "cloid, COUNT(DISTINCT course_id) AS n") =>
  [`SELECT ${sel} FROM course_clos WHERE status = 'active' AND course_id <> ? AND cloid IN (${ph(ids)}) GROUP BY cloid`, [courseId, ...ids]];
const LEGACY_SQL = (courseId, ids, sel = "cloid, COUNT(*) AS n") =>
  [`SELECT ${sel} FROM courses WHERE course_id <> ? AND cloid IN (${ph(ids)}) GROUP BY cloid`, [courseId, ...ids]];
const PLANNED_SQL = (ids, sel = "cloid") =>
  [`SELECT DISTINCT ${sel} FROM plannedcourse_clos WHERE status = 'active' AND cloid IN (${ph(ids)})`, ids];
```
[Src/HelperFunctions/TeachingHome/courseClos.js:167-182](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:167), run by `QUESTION_USE_SQL builder (default `sel`)`, DELETE. Bound: `cloIds, cloIds, courseId`.

```sql
const QUESTION_USE_SQL = (courseId, ids, sel = "t.cloid, COUNT(DISTINCT t.question_id) AS n") => [
  `SELECT ${sel}
         FROM (
           SELECT qc.question_id, qc.cloid FROM question_clos qc WHERE qc.status = 'active' AND qc.cloid IN (${ph(ids)})
           UNION
           SELECT qu.question_id, qu.cloid FROM questions qu
            WHERE qu.cloid IN (${ph(ids)})
              AND NOT EXISTS (SELECT 1 FROM question_clos z WHERE z.question_id = qu.question_id AND z.status = 'active')
         ) t
         JOIN questions qs ON qs.question_id = t.question_id AND qs.status = 'active'
         JOIN subcomponents sc ON sc.sub_component_id = qs.sub_component_id AND sc.status = 'active'
         JOIN classcomponent cc ON cc.component_id = sc.component_id AND cc.status = 'active'
        WHERE cc.course_id = ?
        GROUP BY t.cloid`,
  [...ids, ...ids, courseId],
];
```
[Src/HelperFunctions/TeachingHome/courseClos.js:423](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:423), run by `updateCourseClo`, PUT with `description`, `domain` or `number`; `sets` holds `description = ?`, `clodomain_name = ?`, `clonum = ?` as sent. Bound: values, `actor`, `cloId`.

```sql
UPDATE clo SET ${sets.join(", ")}, updated_by = ? WHERE cloid = ? AND status = 'active'
```
[Src/HelperFunctions/TeachingHome/courseClos.js:431](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:431), run by `updateCourseClo`, PUT with `level` and no `plos`, course has a programme. Bound: `cloId`, `programId`.

```sql
SELECT m.clomapping_ploid FROM clomappingplo m JOIN plo p ON p.ploid = m.ploid WHERE m.cloid = ? AND m.status = 'active' AND p.program_id = ? FOR UPDATE
```
[Src/HelperFunctions/TeachingHome/courseClos.js:436](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:436), run by `updateCourseClo`, same, when mappings exist. Bound: `level`, `actor`, ids.

```sql
UPDATE clomappingplo SET clointensity_name = ?, updated_by = ? WHERE clomapping_ploid IN (${ph(mapped)})
```
[Src/HelperFunctions/TeachingHome/courseClos.js:464](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:464), run by `removeCourseClo`, DELETE. Bound: `actor, courseId, cloId`.

```sql
UPDATE course_clos SET status = 'inactive', updated_by = ? WHERE course_id = ? AND cloid = ?
```
[Src/HelperFunctions/TeachingHome/courseClos.js:467-469](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:467), run by `removeCourseClo`, DELETE, when `classcomponent_clos` exists. Bound: `actor, courseId, cloId`.

```sql
UPDATE classcomponent_clos x JOIN classcomponent cc ON cc.component_id = x.component_id
            SET x.status = 'inactive', x.updated_by = ?
          WHERE cc.course_id = ? AND x.cloid = ? AND x.status = 'active'
```
[Src/HelperFunctions/TeachingHome/courseClos.js:474](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:474), run by `removeCourseClo`, DELETE of an owned CLO. Bound: `actor, cloId`.

```sql
UPDATE clomappingplo SET status = 'inactive', updated_by = ? WHERE cloid = ? AND status = 'active'
```
[Src/HelperFunctions/TeachingHome/courseClos.js:475](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:475), run by `removeCourseClo`, DELETE of an owned CLO. Bound: `actor, cloId`.

```sql
UPDATE clo SET status = 'inactive', updated_by = ? WHERE cloid = ?
```

No emails, notifications, files or websocket events.

**Tables read:** `user_roles_designations_department`, `roles_designations_department`, `roles`, `user_role_designation_permissions`, `permissions`, `role_assignments`, `courses`, `enrollements`, `studentsemesters`, `students`, `plannedcourses`, `semesters`, `programs`, `clo`, `course_clos`, `plannedcourse_clos`, `obe_policies`, `clomappingplo`, `plo`, `question_clos`, `questions`, `subcomponents`, `classcomponent`, `classcomponent_clos`, `information_schema.COLUMNS`.
**Written:** POST `clo`, `course_clos`, `clomappingplo`; PUT `clo`, `clomappingplo`; DELETE `course_clos`, `classcomponent_clos`, `clomappingplo`, `clo`.

## Response, refusals, mismatches

Success: `{ courseId, source, program: {programId,name}|null, plos: [{ploId,code,name}], clos: [{cloId, code, number, description, domain, level, plos:[{ploId,code}], owned, shared:{courses,planned}, used:{questions,components}}] }`, plus `may` (GET) or `cloId` (writes).
Refusals: missing token 401 (shared session gate); guard 403 `E41`; handler refusals HTTP 200 `return.error` with `message` and optionally `code` (`NOT_FOUND`, `SHARED`, `IN_USE`) and `questions`.

Mismatches and defects:
- `level` is read from `m.emphasis` ([Src/HelperFunctions/TeachingHome/courseClos.js:310](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:310)), but `cloMappings` returns the field as `bloomLevel` ([Src/HelperFunctions/Obe/load/outcomes.js:213](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:213)). So `clos[].level` is always null, even after a level was saved. Web screens traced here do not read it.
- A PUT that sends `plos` without `level` writes `level ?? null` onto the kept mappings ([Src/HelperFunctions/TeachingHome/courseClos.js:427](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:427)), clearing the stored level.
- The web reads `label` as a last fallback; it is not sent.

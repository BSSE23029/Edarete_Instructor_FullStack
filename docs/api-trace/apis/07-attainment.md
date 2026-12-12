# `GET /api/obe/course/clo/attainment`

Each student's percentage per CLO and the class share that met the KPI. Called by the course's OBE tab and the student report screen.

All backend references are `Edarete_Node` `b8306b5e`; web references are the working tree. Static reading only: nothing was run. Sealed (`VITE_BACKEND=edarete`) mode is assumed. The 19 shared middleware stages are in [00-request-lifecycle.md](../00-request-lifecycle.md) and are not repeated here.

## Web side

| Screen | Call | Fields read |
|---|---|---|
| Course, OBE tab (`ObeTab` [CourseObe.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseObe.js:29)) | [CourseObe.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseObe.js:31) `useApi(PATHS.attainment, {course_id})` | `definition.marksKpi` ([CourseObe.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseObe.js:64)); `clos[].cloId, code, classAverage.value, attained, studentsMet, studentsAssessed` ([CourseObe.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseObe.js:130), [CourseObe.js:181](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseObe.js:181)) |
| Student report | [StudentScreen.js:90](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentScreen.js:90), only when a report CLO has no `met` | `definition.marksKpi`, `definition.comparator` |

Chain: `useApi` [useApi.js:24](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useApi.js:24) -> [index.js:235](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:235) `callApi` (adds token and URDD, retries a GET once if the server was never reached, signs out on 401) -> [client.js:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:144) `send` (adds `actionPerformerURDD`, seals, `version=1.0`; throws `ApiError` on non-2xx or on `return.error`). Sent: `GET ?version=1.0&course_id=N`. The web sends none of the optional parameters.

## API object

`global.ObeCourseCloAttainment_object`, [Src/Apis/ProjectSpecificApis/Obe/CourseCloAttainment/ObeCourseCloAttainment.js:49-87](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseCloAttainment/ObeCourseCloAttainment.js:49).
- `pagination: false`; encryption and access token on; no OTP.
- `requestMethod: "GET"`, `permission: "view_obe_cloattainment"`, `courseScope: { table: "courses" }`.
- Params (query, no validations): `course_id` **required**; `weighting`, `comparator`, `marks_kpi`, `student_kpi`, `detail`, `components` optional.
- `preProcessFunctions: [courseAccessContextStep]`, `queryPayload: ""`, `postProcessFunction: obeCourseCloAttainment`.

The object is not used as written. At boot the framework adapter rewrites it ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:312-417](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:312)): the singular `preProcessFunction` is copied to `preProcessFunctions` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:325-328](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:325)), `database: "mainDb"` is removed ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:336-338](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:336)), the post-process is wrapped ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:344-368](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:344)) and, when a `permission` is declared, two guard steps are put first ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371-377](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371)). Final pre-process list: actor guard, course scope, `courseAccessContextStep`.

## Execution order

### 1. Declared reads (`contextRead`), taken by the shared caller statement before any step
`courseScope`'s `grantScopePart` [Src/HelperFunctions/CourseScope/courseScope.js:127](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:127) (-> `scopeNames` [Src/HelperFunctions/CourseScope/courseScope.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:101)) and `courseAccessContextStep.contextRead` [Src/HelperFunctions/Obe/load/access.js:143-153](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:143) -> `courseAccessFactsParams` [Src/HelperFunctions/Obe/load/access.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:130). Their SQL (grant scope, course access facts, below) rides in the pipeline's single statement ([Services/SysFunctions/callerContext.project.js:208](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/callerContext.project.js:208)); `contextRowsFor` [Services/SysFunctions/callerContext.project.js:359](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/callerContext.project.js:359) hands rows back only for the same key after ownership passed. Otherwise each step reads for itself.

### 2. **Pre-process 1: actor guard** (`__edareteActorGuard`), built by `makeActorGuardPreProcess` [Src/HelperFunctions/Authz/actorGuard.js:99-156](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:99). Takes `req`, `decryptedPayload`; returns null.
- `permissionFor(declared, req)` [Src/HelperFunctions/CourseScope/courseScope.js:348](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:348) (with `operationFor` [Src/HelperFunctions/CourseScope/courseScope.js:339](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:339)) gives `view_obe_cloattainment`.
- `readMode("URDD_IDENTITY","enforce")` [Src/HelperFunctions/Authz/urddOwnership.js:86-89](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:86); `off` skips the whole guard.
- `actionPerformerURDD` must be all digits, else `refuse` (403 `E41`).
- `tokenUserId(req, decryptedPayload)` [Src/HelperFunctions/Authz/actorGuard.js:41-52](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:41): decoded token's user id, else verifies the `accesstoken` header.
- `callerOwnsUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:147-150](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147) -> `ownershipVerified` [Src/HelperFunctions/Authz/urddOwnership.js:133-139](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133) (no read when the shared pipeline already proved ownership), else `urddBelongsToUser` [Src/HelperFunctions/Authz/urddOwnership.js:58-79](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58) -> `lookupUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:38-53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38) (SQL: lookupUrdd).
- Not owned: `classifyUrddForUser` [Src/HelperFunctions/Authz/urddOwnership.js:117-122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:117) -> `ownerOfUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:97-106](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:97); own but stale (or, in `warn` mode, anything but another user's) is replaced by `urddForUser` [Src/HelperFunctions/Authz/actingUrdd.js:44-56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44); otherwise `refuse` "that actionPerformerURDD is not yours".
- Pins the checked URDD on `decryptedPayload`, `req.query`, `req.body`.
- `frameworkVerified` [Src/HelperFunctions/Authz/actorGuard.js:93-97](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:93) skips the next read when the shared permission check already proved the atom; else `holdsPermission` [Src/HelperFunctions/Authz/actorGuard.js:64-67](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:64) (SQL: holdsPermission). Missing atom -> `refuse`.
- `refuse` [Src/HelperFunctions/Authz/actorGuard.js:34-39](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:34): `LogError(res, 403, "permissionHandler", message, "E41")` writes the error reply and log, then throws.

### 3. Pre-process: course scope
`makeCourseScopePreProcess` step [Src/HelperFunctions/CourseScope/courseScope.js:361-414](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:361). Returns `{read: scope, excludeTables: []}`.
- `permissionFor`, then `resolveGrantScope(urdd, permission, preRead)` [Src/HelperFunctions/CourseScope/courseScope.js:139](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:139): `parseScopeCell` [Src/HelperFunctions/CourseScope/courseScope.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:65) merges `included_id` / `excluded_id`; with no `course_id` named by a grant (and `COURSE_SCOPE_FROM_ATTACHMENT` not `off`) the URDD's attached courses become the scope via `courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147-150](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147) (-> `scopedFrom`, `assignedFrom`, `scopeCourseIds` [Src/HelperFunctions/Authz/staffCourses.js:58-63](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:58), `parseScope` [Src/HelperFunctions/CourseStaff/courseStaff.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:130)). `isCourseScopedPermission` [Src/HelperFunctions/CourseScope/courseScope.js:53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:53) (`permissionEntity` [Src/HelperFunctions/CourseScope/courseScope.js:47](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:47) -> `obe_cloattainment`, not a listed filter) is false, so `roleForUrdd` is not run.
- Sets `permission_results = null`, `permission_scope = scope`.
- `courseScopeGuard` [Src/HelperFunctions/Authz/courseScopeGuard.js:204-379](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:204): `guardMode` [Src/HelperFunctions/Authz/courseScopeGuard.js:56-61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:56), `scopedCourseIds` [Src/HelperFunctions/Authz/courseScopeGuard.js:83-89](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:83), `excludedCourseIds` [Src/HelperFunctions/Authz/courseScopeGuard.js:113-119](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:113), `directlyNamedCourseIds` [Src/HelperFunctions/Authz/courseScopeGuard.js:122-135](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:122) (`course_id`), `targetRowId` [Src/HelperFunctions/Authz/courseScopeGuard.js:159-164](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:159) (key `id`, not sent, so no row lookup and no SQL). A named course excluded or outside the scope -> `LogError` 403 `E41` and rethrow.

### 4. Pre-process: `obeCourseAccessContext`
[Src/HelperFunctions/Obe/load/access.js:143](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:143): does nothing at its own turn.

### 5. Query step and post-process wrapper
**Query step.** `queryPayload` is `""`: the framework resolver runs no endpoint SQL (the adapter wraps the empty value, still empty).

**Post-process wrapper** (adapter) [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349-366](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349): `restoreEscapedValues(dp)` [Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61), clears the (empty) query output, calls the handler, then `installEnvelope` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124-156](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124), which re-shapes the outgoing body so the handler's `return` / `total_count` / `message` sit at payload level and runs `stripSecrets` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111-122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111) (drops `*password` keys). A handler throw carrying `SSC: Exx` is turned into its status by `answerSscError` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56-66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56).

### 6. Handler `obeCourseCloAttainment` [Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseCloAttainment.js:15-67](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseCloAttainment.js:15)
`obeReply(req, dp, errorMessage, work)` [Src/HelperFunctions/Obe/load/reply.js:45-63](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/reply.js:45): URDD or `NO_IDENTITY`; `input(name)` reads query, then payload, then body; thrown errors become `failBody` [Src/HelperFunctions/Obe/load/reply.js:27-31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/reply.js:27) with `codeOf` [Src/HelperFunctions/Obe/load/reply.js:33-37](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/reply.js:33) (uncoded -> `OBE_ERROR` "Could not compute CLO attainment.").

6.1 **Options.** `cloOptionsFrom(input)` [Src/HelperFunctions/Obe/load/run.js:95-104](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/run.js:95) -> `methodParam` [Src/HelperFunctions/Obe/load/run.js:85-90](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/run.js:85) -> `canonicalMethod` [Src/HelperFunctions/Obe/policy.js:145-149](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/policy.js:145); `enumParam` [Src/HelperFunctions/Obe/load/shape.js:194-199](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:194); `numberParam` [Src/HelperFunctions/Obe/load/shape.js:202-207](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:202) (0-100); `withSources` [Src/HelperFunctions/Obe/load/run.js:47-62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/run.js:47). `detail` -> `enumParam(["items"])`; `components` -> `idListParam` [Src/HelperFunctions/Obe/load/shape.js:213-219](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:213) (-> `intId` [Src/HelperFunctions/Obe/load/shape.js:25-31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:25)). All throw `obeError` [Src/HelperFunctions/Obe/load/shape.js:229-234](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:229) `INVALID_PARAMETER`.

6.2 **Access.** `courseAccess(urdd, course_id, req)` [Src/HelperFunctions/Obe/load/access.js:92-110](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:92) -> `coerceCourseId`, `courseAccessFacts` [Src/HelperFunctions/Obe/load/access.js:156-171](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:156) -> `parseJsonList` [Src/HelperFunctions/Obe/load/access.js:173-182](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:173), `scopeCourseIds`. A failed read refuses `NOT_YOUR_COURSE`. Order of verdicts: global OBE staff (`COURSE_NOT_FOUND` if course inactive), department HOD, course staff, enrolled student (`myEnrollmentId`), else `NOT_YOUR_COURSE`.

6.3 **Course.** `courseInfo(courseId)` [Src/HelperFunctions/Obe/load/course.js:75-82](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:75): `hasPolicyTable` [Src/HelperFunctions/Obe/load/policyStore.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:31) -> `hasColumn` [Src/HelperFunctions/Schema/hasColumn.js:29-38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:29) -> `probeColumn` [Src/HelperFunctions/Schema/hasColumn.js:40-61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:40); `shapeInfo` [Src/HelperFunctions/Obe/load/course.js:106-130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:106) -> `streamOf` [Src/HelperFunctions/Obe/calc/courseStream.js:35](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/courseStream.js:35), `parseCreditHours` [Src/HelperFunctions/Obe/calc/gpa.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/gpa.js:31), `ymd` [Src/HelperFunctions/Obe/load/shape.js:237-246](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:237), `attachCarried` [Src/HelperFunctions/Obe/load/course.js:94-104](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:94), `jsonList`, `parseJson` [Src/HelperFunctions/Obe/load/shape.js:34-43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:34). Throws `COURSE_NOT_FOUND`.

6.4 **Run.** `runCloAttainment(course, {options, releasedOnly: !isStaff, components})` [Src/HelperFunctions/Obe/load/run.js:148-158](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/run.js:148) -> `runCloAttainments` [Src/HelperFunctions/Obe/load/run.js:173-214](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/run.js:173):
- `courseClos(c)` [Src/HelperFunctions/Obe/load/outcomes.js:69-73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:69) -> `closFromRows` [Src/HelperFunctions/Obe/load/outcomes.js:51-62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:51) -> `mapClo` [Src/HelperFunctions/Obe/load/outcomes.js:29-40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:29), `dedupeClos` [Src/HelperFunctions/Obe/load/outcomes.js:42-45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:42), `cloCode` [Src/HelperFunctions/Obe/load/shape.js:249-254](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:249).
- In parallel: `evidenceStructures` and `rosters(ids, {includeWithdrawn: true})` [Src/HelperFunctions/Obe/load/course.js:231-243](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:231) -> `keptEnrolmentSql` [Src/HelperFunctions/Enrollment/enrollmentState.js:106-109](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Enrollment/enrollmentState.js:106) -> `withdrawnGradeSql` [Src/HelperFunctions/Enrollment/enrollmentState.js:101-103](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Enrollment/enrollmentState.js:101); `mapStudent` [Src/HelperFunctions/Obe/load/course.js:183-206](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:183) -> `obeExclusion` [Src/HelperFunctions/Enrollment/enrollmentState.js:67-72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Enrollment/enrollmentState.js:67), `enrolmentState`, `storedUseInObe`, `isoDateTime` [Src/HelperFunctions/Obe/load/course.js:177-181](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:177).
- `evidenceStructures(courses, cloSets)` [Src/HelperFunctions/Obe/load/evidence.js:49-61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:49):
  - `gradedFor(ids, {withQuestions: true})` [Src/HelperFunctions/Obe/load/marks.js:77-119](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:77): `gradedComponentSql` [Src/HelperFunctions/ComponentTypes/componentTypes.js:145-148](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/ComponentTypes/componentTypes.js:145); `mapComponent` [Src/HelperFunctions/Obe/load/marks.js:28-37](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:28) (`kindOf` [Src/HelperFunctions/Student/assessmentAnalytics.js:42-48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:42), `parseBestPolicy` [Src/HelperFunctions/ComponentTypes/bestPolicy.js:24-31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/ComponentTypes/bestPolicy.js:24), `numOrNull` [Src/HelperFunctions/Obe/load/shape.js:17-22](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:17)); `mapActivity` [Src/HelperFunctions/Obe/load/marks.js:39-54](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:39) (`parseConfig` [Src/HelperFunctions/Obe/load/shape.js:46-53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:46)); `questionRow`, `tagRowsOf` [Src/HelperFunctions/Obe/load/marks.js:57-68](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:57).
  - `cloMapFrom(questions, tagRows)` [Src/HelperFunctions/Obe/load/outcomes.js:136-152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:136); tags outside the course list -> `closById` [Src/HelperFunctions/Obe/load/outcomes.js:104-113](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:104).
  - `buildStructure` [Src/HelperFunctions/Obe/load/evidence.js:64-174](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:64): one item per CLO-tagged question (`questionObeWeight` [Src/HelperFunctions/Obe/load/shape.js:77-85](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:77), `questionInObe` [Src/HelperFunctions/Obe/load/shape.js:95-101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:95)); `courseItemWeightages` [Src/HelperFunctions/Weightage/itemWeightage.js:103-119](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Weightage/itemWeightage.js:103) -> `effectiveWeightages` [Src/HelperFunctions/Weightage/itemWeightage.js:87-95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Weightage/itemWeightage.js:87) -> `weightageSplit` [Src/HelperFunctions/Weightage/itemWeightage.js:61-80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Weightage/itemWeightage.js:61) -> `fixedWeightage`, `componentWeightage`, `round4`; `countsByClo` [Src/HelperFunctions/Obe/load/evidence.js:193-205](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:193); `notInObeWarnings` [Src/HelperFunctions/Obe/load/evidence.js:181-190](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:181).
- `onlyComponents(structure, components)` [Src/HelperFunctions/Obe/load/evidence.js:219-238](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:219).
- In parallel: `evidenceMarks` [Src/HelperFunctions/Obe/load/evidence.js:249-252](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:249) -> `marksFor` [Src/HelperFunctions/Obe/load/marks.js:152-183](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:152) (`idList` [Src/HelperFunctions/Obe/load/marks.js:143](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:143), `latestEvaluationFilter` [Src/HelperFunctions/Evaluations/questionEvaluationStore.js:224-232](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Evaluations/questionEvaluationStore.js:224), `marksIndex` [Src/HelperFunctions/Obe/load/marks.js:132-140](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:132) -> `dedupeLatest` [Src/HelperFunctions/Obe/load/shape.js:142-167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:142)); and `storedOptionsForCourse(c, "CLO")` [Src/HelperFunctions/Obe/load/policyStore.js:134-137](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:134) -> `byType` [Src/HelperFunctions/Obe/load/policyStore.js:123-127](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:123), `shapeRow` [Src/HelperFunctions/Obe/load/policyStore.js:37-52](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:37), `storedFromRows` [Src/HelperFunctions/Obe/load/policyStore.js:116-120](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:116) -> `rowToOptions` [Src/HelperFunctions/Obe/load/policyStore.js:93-105](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:93). Only when `_policyRows` is absent: `storedOptions` [Src/HelperFunctions/Obe/load/policyStore.js:111-113](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:111) -> `programPolicyRows` [Src/HelperFunctions/Obe/load/policyStore.js:75-78](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:75) -> `departmentOfProgram` [Src/HelperFunctions/Obe/load/policyStore.js:58-62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:58), `departmentPolicyRows` [Src/HelperFunctions/Obe/load/policyStore.js:65-72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:65) (returns `{}` without the table).
- `evidenceScores(structure, everyone, {releasedOnly: true, pre})` [Src/HelperFunctions/Obe/load/evidence.js:244-246](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:244) -> `scoreItems` [Src/HelperFunctions/Obe/load/evidence.js:259-313](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:259): `visible` [Src/HelperFunctions/Obe/load/marks.js:235-237](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:235) -> `isReleased` [Src/HelperFunctions/Student/assessmentAnalytics.js:67-73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:67) -> `hasGradingResult` [Src/HelperFunctions/Marking/sheetStore.js:189-202](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetStore.js:189); `toMark` [Src/HelperFunctions/Obe/calc/numbers.js:33-55](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/numbers.js:33); `activityScore` [Src/HelperFunctions/Obe/load/marks.js:240-247](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:240); `duplicateWarning` [Src/HelperFunctions/Obe/load/marks.js:274-284](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:274); `overMaxWarning` [Src/HelperFunctions/Obe/load/marks.js:255-260](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:255). Note `releasedOnly` is always true here, for staff too.
- `mergeOver` [Src/HelperFunctions/Obe/load/policyStore.js:140-144](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:140) (request over department row), `computeCloAttainment` [Src/HelperFunctions/Obe/calc/cloAttainment.js:158-247](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/cloAttainment.js:158) for in-OBE students (and again for left-out ones): `resolveOptions` [Src/HelperFunctions/Obe/policy.js:155-164](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/policy.js:155), `cloItemSets` [Src/HelperFunctions/Obe/calc/cloAttainment.js:69-115](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/cloAttainment.js:69), `newTally` / `tallyAdd` / `tallyValue` [Src/HelperFunctions/Obe/calc/cloAttainment.js:129-151](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/cloAttainment.js:129), `readScore` [Src/HelperFunctions/Obe/calc/cloAttainment.js:118-122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/cloAttainment.js:118), `itemWeight` [Src/HelperFunctions/Obe/calc/cloAttainment.js:50-60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/cloAttainment.js:50), `formatPercent` [Src/HelperFunctions/Obe/calc/numbers.js:78-81](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/numbers.js:78), `meets` [Src/HelperFunctions/Obe/calc/numbers.js:108-112](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/numbers.js:108), `mean` [Src/HelperFunctions/Obe/calc/stats.js:13](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/stats.js:13), `spread` [Src/HelperFunctions/Obe/calc/spread.js:25-36](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/spread.js:25), `spreadFigures` [Src/HelperFunctions/Obe/calc/spread.js:43-47](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/spread.js:43), `roundHalfUp` [Src/HelperFunctions/Obe/calc/numbers.js:60-66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/numbers.js:60).
- `normaliseWarnings` [Src/HelperFunctions/Obe/load/run.js:37-44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/run.js:37) -> `warningText` [Src/HelperFunctions/Obe/calc/warningText.js:25](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/warningText.js:25); `obePopulation` [Src/HelperFunctions/Enrollment/enrollmentState.js:85-91](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Enrollment/enrollmentState.js:85). Adds `COURSE_CLO_LEGACY_ONLY`, `NO_COURSE_CLOS`. A per-course error is re-thrown.

6.5 **Shaping.** `PS.sourcesWith` [Src/HelperFunctions/Obe/load/policyStore.js:152-161](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:152); a student keeps only their own row (even if left out of OBE: `inObe: false`); with `detail=items` `cloBreakdown(run)` [Src/HelperFunctions/Obe/load/cloBreakdown.js:42-89](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/cloBreakdown.js:42) (not used by the web) -> `computeCloBreakdown` [Src/HelperFunctions/Obe/calc/cloBreakdown.js:62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/cloBreakdown.js:62) (`cloItemSets`, node keys [Src/HelperFunctions/Obe/calc/cloBreakdown.js:47-50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/cloBreakdown.js:47)), `figures`/`rowOut`/`notCounted` [Src/HelperFunctions/Obe/load/cloBreakdown.js:15-36](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/cloBreakdown.js:15), `spreadFigures`. Display helpers: `marksText` [Src/HelperFunctions/Obe/load/display.js:28](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/display.js:28), `definitionDisplays` [Src/HelperFunctions/Obe/load/display.js:53-59](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/display.js:53), `summaryRow` [Src/HelperFunctions/Obe/load/display.js:62-67](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/display.js:62), `kpiText`, `numText`, `countText`, `pct`, `pctText`, `statusText`, `markText`, `mapValues` ([Src/HelperFunctions/Obe/load/display.js:16-50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/display.js:16)); `studentKpiNote` [Src/HelperFunctions/Obe/load/run.js:69-78](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/run.js:69).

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


### Course scope
[Src/HelperFunctions/CourseScope/courseScope.js:110-119](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:110), run by `resolveGrantScope`, always (here or inside the caller statement); `SCOPE_ROWS_SQL` and `ASSIGNED_ROWS_SQL` are the next two blocks. Bound: `urdd`, `[permission]`, `urdd`, `urdd`.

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
[Src/HelperFunctions/Authz/staffCourses.js:66-70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:66), run by `resolveGrantScope`, sub-select. Bound: `urdd`.

```sql
SELECT 'scope' AS kind, included_id, NULL AS course_id
       FROM user_role_designation_permissions
      WHERE user_role_designation_department_id = ?
        AND status != 'inactive'
        AND included_id IS NOT NULL
```
[Src/HelperFunctions/Authz/staffCourses.js:73-79](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:73), run by `resolveGrantScope`, sub-select. Bound: `urdd`.

```sql
SELECT 'assigned' AS kind, NULL AS included_id, ra.scope_id AS course_id
       FROM role_assignments ra
       JOIN courses c ON c.course_id = ra.scope_id
      WHERE ra.urdd_id = ?
        AND ra.scope_type = 'course'
        AND ra.status != 'inactive'
        AND c.status = 'active'
```

### Course access facts
[Src/HelperFunctions/Obe/load/access.js:123-129](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:123), run by `courseAccessFacts`, always (here or in the caller statement); the embedded fragments follow. Bound: `urdd, list_subcomponentmarks, urdd, view_obe_datahealth, courseId, urdd, courseId, urdd, urdd, courseId, urdd, courseId`.

```sql
SELECT EXISTS (${UNSCOPED_GRANT_SQL}) AS g_read,
            EXISTS (${UNSCOPED_GRANT_SQL}) AS g_obe,
            EXISTS (SELECT 1 FROM courses WHERE course_id = ? AND status != 'inactive') AS course_live,
            ${HOD_OF_COURSE_SQL} AS hod,
            (SELECT JSON_ARRAYAGG(sr.included_id) FROM (${SCOPE_ROWS_SQL}) sr) AS scopes,
            EXISTS (SELECT 1 FROM (${ASSIGNED_ROWS_SQL}) ar WHERE ar.course_id = ?) AS assigned,
            (SELECT er.enrollement_id FROM (${ENROLMENT_FOR_STUDENT_SQL}) er) AS enrolment_id
```
[Src/HelperFunctions/Obe/load/access.js:51-61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:51), run by `courseAccessFacts`, fragment `UNSCOPED_GRANT_SQL`, used twice. Bound: `urdd`, atom.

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
[Src/HelperFunctions/Authz/departmentScope.js:38-40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:38), run by `courseAccessFacts`, fragment `HOD_OF_COURSE_SQL`. Bound: `urdd`, `courseId`.

```sql
const HOD_OF_COURSE_SQL = `EXISTS (SELECT 1 FROM ${HOD_JOIN}
        AND ur.user_role_designation_department_id = ?
        AND rdd.department_id = (SELECT p.department_id FROM ${CHAIN} WHERE c.course_id = ? AND c.status <> 'inactive' LIMIT 1))`;
```
[Src/HelperFunctions/Authz/departmentScope.js:25-31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:25), run by `courseAccessFacts`, fragment `HOD_JOIN`. Bound: none.

```sql
user_roles_designations_department ur
       JOIN roles_designations_department rdd
         ON rdd.role_designation_department_id = ur.role_designation_department_id AND rdd.status <> 'inactive'
       JOIN roles r ON r.role_id = rdd.role_id AND r.status <> 'inactive'
      WHERE ur.status <> 'inactive'
        AND LOWER(TRIM(r.role_name)) = 'hod'
        AND rdd.department_id IS NOT NULL
```
[Src/HelperFunctions/Authz/departmentScope.js:19-22](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:19), run by `courseAccessFacts`, fragment `CHAIN`. Bound: none.

```sql
const CHAIN = `courses c
       JOIN plannedcourses pc ON pc.planned_course_id = c.planned_course_id AND pc.status <> 'inactive'
       JOIN semesters s ON s.semester_id = pc.semester_id AND s.status <> 'inactive'
       JOIN programs p ON p.program_id = s.program_id AND p.status <> 'inactive'`;
```
[Src/HelperFunctions/Authz/staffCourses.js:66-70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:66), run by `courseAccessFacts`, fragment `SCOPE_ROWS_SQL`. Bound: `urdd`.

```sql
SELECT 'scope' AS kind, included_id, NULL AS course_id
       FROM user_role_designation_permissions
      WHERE user_role_designation_department_id = ?
        AND status != 'inactive'
        AND included_id IS NOT NULL
```
[Src/HelperFunctions/Authz/staffCourses.js:73-79](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:73), run by `courseAccessFacts`, fragment `ASSIGNED_ROWS_SQL`. Bound: `urdd`.

```sql
SELECT 'assigned' AS kind, NULL AS included_id, ra.scope_id AS course_id
       FROM role_assignments ra
       JOIN courses c ON c.course_id = ra.scope_id
      WHERE ra.urdd_id = ?
        AND ra.scope_type = 'course'
        AND ra.status != 'inactive'
        AND c.status = 'active'
```
[Src/HelperFunctions/Authz/studentEnrollment.js:72-85](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/studentEnrollment.js:72), run by `courseAccessFacts`, fragment `ENROLMENT_FOR_STUDENT_SQL`. Bound: `urdd`, `courseId`.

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

### Course, roster, evidence
[Src/HelperFunctions/Schema/hasColumn.js:48-51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:48), run by `probeColumn`, cold cache, for `obe_policies.obe_policy_id`. Bound: `table`, `column`.

```sql
SELECT 1 AS present
         FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?
        LIMIT 1
```
[Src/HelperFunctions/Obe/load/course.js:41-42](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:41), run by `courseInfo`, fragment `CLO_JSON`. Bound: none.

```sql
const CLO_JSON = (alias, linkId) => `JSON_OBJECT('o', ${linkId}, 'cloid', ${alias}.cloid, 'clonum', cl.clonum, 'clodomain_name', cl.clodomain_name,
                 'description', cl.description, 'clo_status', cl.status)`;
```
[Src/HelperFunctions/Obe/load/course.js:43-62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:43), run by `courseInfo`, always; `policy_json` only when `obe_policies` exists. Bound: see tail.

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
[Src/HelperFunctions/Obe/load/course.js:76-78](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:76), run by `courseInfo`, always (the select above plus this tail). Bound: `courseId`.

```sql
${COURSE_INFO_SELECT(await PS.hasPolicyTable())}
      WHERE c.course_id = ?
      LIMIT 1
```
[Src/HelperFunctions/Obe/load/course.js:208-217](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:208), run by `rosters`, ROSTER_SELECT. Bound: see next.

```sql

  SELECT e.enrollement_id, e.course_id, e.status AS enrolment_status, e.group_name, e.grade, e.enrolled_date, e.use_in_obe,
         st.student_user_id, st.urdd_id, st.reg_num, st.batch, st.program_id,
         NULLIF(TRIM(CONCAT_WS(' ', u.first_name, u.last_name)), '') AS name
    FROM enrollements e
    JOIN studentsemesters ss ON ss.student_semester_id = e.student_semester_id AND ss.status != 'inactive'
    JOIN students st ON st.student_user_id = ss.student_user_id AND st.status != 'inactive'
    JOIN user_roles_designations_department urdd
      ON urdd.user_role_designation_department_id = st.urdd_id AND urdd.status != 'inactive'
    JOIN users u ON u.user_id = urdd.user_id AND u.status != 'inactive'
```
[Src/HelperFunctions/Obe/load/course.js:236-238](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:236), run by `rosters`, always; the withdrawn predicate expands to `(e.status = 'active' OR UPPER(TRIM(e.grade)) = 'W')`. Bound: `[courseId]`.

```sql
${ROSTER_SELECT}
      WHERE e.course_id IN (?) AND ${includeWithdrawn ? keptEnrolmentSql("e") : "e.status = 'active'"}
      ORDER BY st.reg_num, e.enrollement_id
```
`gradedFor` is one statement; the `withQuestions` branch is taken here. `${gradedComponentSql("cc")}` expands to `LOWER(TRIM(cc.component_type)) IN ('graded', <graded kind names>)`.

[Src/HelperFunctions/Obe/load/marks.js:64-65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:64), run by `gradedFor`, fragment `CLO_TAGS_SQL("q")`. Bound: none.

```sql
const CLO_TAGS_SQL = (alias) => `(SELECT GROUP_CONCAT(qc.cloid ORDER BY qc.question_clo_id SEPARATOR ',')
            FROM question_clos qc WHERE qc.question_id = ${alias}.question_id AND qc.status = 'active')`;
```
[Src/HelperFunctions/Obe/load/marks.js:83-92](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:83), run by `gradedFor`, always. Bound: `[courseId]`.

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
[Src/HelperFunctions/ComponentTypes/componentTypes.js:145-148](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/ComponentTypes/componentTypes.js:145), run by `gradedComponentSql`, predicate builder; the kind names are at [Src/HelperFunctions/ComponentTypes/componentTypes.js:61-78](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/ComponentTypes/componentTypes.js:61). Bound: none.

```sql
function gradedComponentSql(alias = "classcomponent") {
  const values = [norm(GRADED), ...GRADED_KINDS].map((v) => `'${v}'`).join(", ");
  return `LOWER(TRIM(${alias}.component_type)) IN (${values})`;
}
```
[Src/HelperFunctions/Obe/load/outcomes.js:107-110](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:107), run by `closById`, only when a question tag names a CLO outside the course list. Bound: CLO ids.

```sql
SELECT cloid, clonum, clodomain_name, description, status AS clo_status FROM clo WHERE cloid IN (${ph(ids)})
```
[Src/HelperFunctions/Obe/load/marks.js:159-162](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:159), run by `marksFor`, arm `a`, when there are activities with CLO-tagged questions; arms joined with `UNION ALL`. Bound: activity ids.

```sql
SELECT 'a' AS kind, sub_component_mark_id AS row_id, sub_component_id, enrollment_id, NULL AS question_id, obtained_marks, out_of_marks,
            rubric_result, excluded, absent, updated_at
       FROM subcomponentmarks
      WHERE status = 'active' AND sub_component_id IN (${ph(aIds)})
```
[Src/HelperFunctions/Obe/load/marks.js:166-170](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:166), run by `marksFor`, arm `q`, when there are question items. Bound: question ids.

```sql
SELECT 'q' AS kind, qe.question_evaluation_id AS row_id, NULL AS sub_component_id, qe.enrollement_id AS enrollment_id, qe.question_id, qe.obtained_marks, NULL AS out_of_marks,
            NULL AS rubric_result, NULL AS excluded, NULL AS absent, NULL AS updated_at
       FROM questionevaluations qe
      WHERE qe.status = 'active' AND qe.question_id IN (${ph(qIds)})
        AND ${latestEvaluationFilter("qe")}
```
[Src/HelperFunctions/Evaluations/questionEvaluationStore.js:224-232](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Evaluations/questionEvaluationStore.js:224), run by `latestEvaluationFilter`, spliced into arm `q`. Bound: none.

```sql
${alias}.question_evaluation_id = (
      SELECT MAX(latest_qe.question_evaluation_id)
        FROM questionevaluations latest_qe
       WHERE latest_qe.enrollement_id = ${alias}.enrollement_id
         AND latest_qe.question_id = ${alias}.question_id
         AND latest_qe.status = 'active'
    )
```

### Only when `courseInfo` carries no `_policyRows` (not the normal path)
[Src/HelperFunctions/Obe/load/policyStore.js:60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:60), run by `departmentOfProgram`, fallback. Bound: `programId`.

```sql
SELECT department_id FROM programs WHERE program_id = ? LIMIT 1
```
[Src/HelperFunctions/Obe/load/policyStore.js:68](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:68), run by `departmentPolicyRows`, fallback; `${COLUMNS}` is at [Src/HelperFunctions/Obe/load/policyStore.js:54-55](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:54). Bound: `departmentId`.

```sql
SELECT ${COLUMNS} FROM obe_policies WHERE department_id = ? AND status = 'active'
```

No writes, emails, notifications, files or websocket events.

**Tables read:** `user_roles_designations_department`, `roles_designations_department`, `roles`, `user_role_designation_permissions`, `permissions`, `role_assignments`, `courses`, `enrollements`, `studentsemesters`, `students`, `users`, `plannedcourses`, `semesters`, `programs`, `clo`, `course_clos`, `plannedcourse_clos`, `obe_policies`, `classcomponent`, `subcomponents`, `questions`, `question_clos`, `subcomponentmarks`, `questionevaluations`, `information_schema.COLUMNS`.

## Response, refusals, mismatches

Success `return`: `{course:{courseId,courseCode,courseName}, definition:{weighting, comparator, marksKpi, studentKpi, evidence, kpiSource, sources, cloSource, releasedMarksOnly, studentKpiDefault, ...Display, ...Source}, clos:[{cloId, code, assessments, normalizedWeight, classAverage:{value,display}, spread, studentsAssessed, studentsMet, metShare, attained, ...Display}], students:[{enrollmentId, regNum, name, inObe, clos:[...]}], obePopulation (staff), breakdown (detail=items), viewer:{isStaff}, warnings}`; `total_count` = students returned. Contract text: [Src/Apis/ProjectSpecificApis/Obe/CourseCloAttainment/ObeCourseCloAttainment.js:1-45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseCloAttainment/ObeCourseCloAttainment.js:1).

Refusals: 401 (session gate); missing `course_id` rejected by the shared parameter validator; 403 `E41` from either guard; otherwise HTTP 200 `return: {error, code, message}` with `NO_IDENTITY`, `INVALID_PARAMETER`, `NOT_YOUR_COURSE`, `COURSE_NOT_FOUND`, `OBE_ERROR`.

Notes and mismatches:
- No contract break found in the fields the web reads.
- The course-scope step runs before `courseAccess`. A caller who has some course attachment (for example a HOD or global OBE user who also teaches) gets that attachment as scope and is refused 403 for any other course, although `courseAccess` would grant the HOD / global read ([Src/HelperFunctions/CourseScope/courseScope.js:139](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:139), [Src/HelperFunctions/Authz/courseScopeGuard.js:284-288](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:284)). Inferred from the code; depends on grant data, not verified.
- A student whose enrolment is not in OBE still gets their own row with `inObe: false`; the web does not read `inObe`.

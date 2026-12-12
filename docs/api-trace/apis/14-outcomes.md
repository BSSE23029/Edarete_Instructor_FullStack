# GET /api/obe/course/outcomes

A course's CLOs with Bloom level, mapped PLOs and how much question evidence each has. Used by the Outcomes (OBE) tab of the course screen. Only GET is accepted.

Shared stages (decrypt, token, URDD ownership, permission check, parameter check, envelope) are in [00-request-lifecycle.md](../00-request-lifecycle.md). Below, only what is specific to this API. Backend is Edarete_Node at `b8306b5e`. Static reading: nothing was run.

## 1. Web side

- [CourseObe.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseObe.js:29) `ObeTab` -> [CourseObe.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseObe.js:32) `useApi(PATHS.outcomes, {course_id})` (`useApi` -> `callApi` -> `send`).
- Reads `clos[].cloId` (match, [CourseObe.js:89](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseObe.js:89)), `description`, `bloom.level`, `plos[]`, `evidence` ([CourseObe.js:181](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseObe.js:181)). The tab renders from the attainment API; this reply only decorates it, and its error is not shown.

## 2. API object

`ObeCourseOutcomes_object`, [Src/Apis/ProjectSpecificApis/Obe/CourseOutcomes/ObeCourseOutcomes.js:21](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseOutcomes/ObeCourseOutcomes.js:21).

- Flags ([Src/Apis/ProjectSpecificApis/Obe/CourseOutcomes/ObeCourseOutcomes.js:28-30](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseOutcomes/ObeCourseOutcomes.js:28)): encryption on, `accessToken: true`, pagination off.
- Params ([Src/Apis/ProjectSpecificApis/Obe/CourseOutcomes/ObeCourseOutcomes.js:34-36](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseOutcomes/ObeCourseOutcomes.js:34)): `course_id`, required, `req.query`, no validations.
- `permission: "view_obe_outcomes"`, `courseScope: { table: "courses" }` ([Src/Apis/ProjectSpecificApis/Obe/CourseOutcomes/ObeCourseOutcomes.js:42](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseOutcomes/ObeCourseOutcomes.js:42)).
- `preProcessFunctions: [courseAccessContextStep]`, empty query, `postProcessFunction: obeCourseOutcomes` ([Src/Apis/ProjectSpecificApis/Obe/CourseOutcomes/ObeCourseOutcomes.js:38-40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseOutcomes/ObeCourseOutcomes.js:38)).

## 3. Execution order

1. `courseAccessContextStep.contextRead` [Src/HelperFunctions/Obe/load/access.js:143](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:143) (called during stage 12, before the permission gate): declares the access read for `urdd`+`course_id` (`coerceCourseId` [Src/HelperFunctions/Authz/courseReadAccess.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseReadAccess.js:50), `courseAccessFactsParams` [Src/HelperFunctions/Obe/load/access.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:130)) so it rides in the pipeline's caller statement. The step itself does nothing at its own turn.
2. `makeActorGuardPreProcess(step)` (pre-process 1, name `__edareteActorGuard`) [Src/HelperFunctions/Authz/actorGuard.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:99), added by the adapter [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371). Takes `req`, payload. Requires a numeric `actionPerformerURDD`, resolves the token user (`tokenUserId` [Src/HelperFunctions/Authz/actorGuard.js:41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:41)), pins the checked URDD onto payload, query and body. Returns null; refuses 403 `E41` via `refuse` [Src/HelperFunctions/Authz/actorGuard.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:34).
   - `permissionFor` [Src/HelperFunctions/CourseScope/courseScope.js:348](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:348) and `operationFor` [Src/HelperFunctions/CourseScope/courseScope.js:339](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:339) pick the permission name for this method. `readMode("URDD_IDENTITY")` [Src/HelperFunctions/Authz/urddOwnership.js:86](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:86) (default `enforce`).
   - `callerOwnsUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147) -> `ownershipVerified` [Src/HelperFunctions/Authz/urddOwnership.js:133](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133); no read if the pipeline already proved it, else `urddBelongsToUser` [Src/HelperFunctions/Authz/urddOwnership.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58) -> `lookupUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38). If it fails: `classifyUrddForUser` [Src/HelperFunctions/Authz/urddOwnership.js:117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:117) -> `ownerOfUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:97), and for a stale own role `urddForUser` [Src/HelperFunctions/Authz/actingUrdd.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44) substitutes another of the caller's roles.
   - `frameworkVerified` [Src/HelperFunctions/Authz/actorGuard.js:93](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:93), else `holdsPermission` [Src/HelperFunctions/Authz/actorGuard.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:64).
3. `makeCourseScopePreProcess(step)` (pre-process 2) [Src/HelperFunctions/CourseScope/courseScope.js:361](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:361). Checks the named `course_id` against the caller's scope.
   - `grantScopePart` [Src/HelperFunctions/CourseScope/courseScope.js:127](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:127) / `scopeNames` [Src/HelperFunctions/CourseScope/courseScope.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:101), then `resolveGrantScope` [Src/HelperFunctions/CourseScope/courseScope.js:139](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:139): reads grants and attachments, `parseScopeCell` [Src/HelperFunctions/CourseScope/courseScope.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:65), `courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147) (-> `scopeCourseIds` [Src/HelperFunctions/Authz/staffCourses.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:58) -> `parseScope` [Src/HelperFunctions/CourseStaff/courseStaff.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:130)). A teaching role attached to nothing is scoped to no course (`isCourseScopedPermission` [Src/HelperFunctions/CourseScope/courseScope.js:53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:53), `roleForUrdd` [Src/HelperFunctions/CourseScope/courseScope.js:80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:80), `courseGroupsForRole` [Src/HelperFunctions/Authz/courseRoleGrants.js:143](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:143)). Sets `permission_scope`, clears `permission_results`.
   - `courseScopeGuard` [Src/HelperFunctions/Authz/courseScopeGuard.js:204](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:204): `guardMode` [Src/HelperFunctions/Authz/courseScopeGuard.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:56), `scopedCourseIds` [Src/HelperFunctions/Authz/courseScopeGuard.js:83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:83), `excludedCourseIds` [Src/HelperFunctions/Authz/courseScopeGuard.js:113](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:113), `directlyNamedCourseIds` [Src/HelperFunctions/Authz/courseScopeGuard.js:122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:122) (`courseId`, `course_id`, `courses_courseId`, `CourseId`), `targetRowId` [Src/HelperFunctions/Authz/courseScopeGuard.js:159](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:159), `targetTable` [Src/HelperFunctions/Authz/courseScopeGuard.js:142](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:142), `coursesForRow` [Src/HelperFunctions/Authz/courseScopeGuard.js:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:167). An unscoped caller returns early. Throws `SSC: E41` "this permission does not cover that course", answered 403.
4. `courseAccessContextStep` (pre-process 3) returns undefined.
5. `queryResolver`: empty `queryPayload` (wrapped by `wrapQueryPayload` [Src/HelperFunctions/CourseScope/courseScope.js:418](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:418)), no SQL.
6. Adapter post-process wrapper [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349): `restoreEscapedValues` (imported [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:40)), runs the handler, on a throw `answerSscError` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56), then `installEnvelope` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124) merges the handler result into the payload and `stripSecrets` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111) removes password keys.
7. `obeCourseOutcomes` [Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseOutcomes.js:13](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseOutcomes.js:13) -> `obeReply(req, payload, "Could not load the course outcomes.", work)` [Src/HelperFunctions/Obe/load/reply.js:45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/reply.js:45): no URDD -> `NO_IDENTITY`; any throw -> `failBody` [Src/HelperFunctions/Obe/load/reply.js:27](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/reply.js:27) with `codeOf` [Src/HelperFunctions/Obe/load/reply.js:33](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/reply.js:33) (HTTP 200).
8. `courseAccess(urdd, course_id, req)` [Src/HelperFunctions/Obe/load/access.js:92](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:92): `courseAccessFacts` [Src/HelperFunctions/Obe/load/access.js:156](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:156) (carried row via `contextRowsFor`, else the SQL; `parseJsonList` [Src/HelperFunctions/Obe/load/access.js:173](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:173), `scopeCourseIds` [Src/HelperFunctions/Authz/staffCourses.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:58)). Allows global OBE staff, department HOD, course staff, or an enrolled student; else `NOT_YOUR_COURSE`; global staff on a dead course -> `COURSE_NOT_FOUND`; bad id -> `INVALID_PARAMETER` (`obeError` [Src/HelperFunctions/Obe/load/shape.js:229](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:229)). Returns `{courseId,via,isStaff,myEnrollmentId}`.
9. `courseInfo(courseId)` [Src/HelperFunctions/Obe/load/course.js:75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:75): `PS.hasPolicyTable` [Src/HelperFunctions/Obe/load/policyStore.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/policyStore.js:31) (-> `hasColumn` [Src/HelperFunctions/Schema/hasColumn.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:29)), one read; throws `COURSE_NOT_FOUND`. `shapeInfo` [Src/HelperFunctions/Obe/load/course.js:106](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:106) -> `streamOf` [Src/HelperFunctions/Obe/calc/courseStream.js:35](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/courseStream.js:35), `parseCreditHours` [Src/HelperFunctions/Obe/calc/gpa.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/gpa.js:31), `ymd` [Src/HelperFunctions/Obe/load/shape.js:237](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:237), `attachCarried` [Src/HelperFunctions/Obe/load/course.js:94](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:94) (hidden `_cloRows`, `_policyRows`).
10. `courseClos(course)` [Src/HelperFunctions/Obe/load/outcomes.js:69](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:69) -> `closFromRows` [Src/HelperFunctions/Obe/load/outcomes.js:51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:51): source order `course_clos`, `courses.cloid`, `plannedcourse_clos`; `mapClo` [Src/HelperFunctions/Obe/load/outcomes.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:29), `dedupeClos` [Src/HelperFunctions/Obe/load/outcomes.js:42](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:42), `cloCode` [Src/HelperFunctions/Obe/load/shape.js:249](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:249).
11. `evidenceStructure(course, cloSet)` [Src/HelperFunctions/Obe/load/evidence.js:33](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:33) -> `evidenceStructures` [Src/HelperFunctions/Obe/load/evidence.js:49](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:49):
   - `gradedFor([courseId], {withQuestions:true})` [Src/HelperFunctions/Obe/load/marks.js:77](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:77): graded components, activities, questions and tags (`gradedComponentSql` [Src/HelperFunctions/ComponentTypes/componentTypes.js:145](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/ComponentTypes/componentTypes.js:145), `mapComponent` [Src/HelperFunctions/Obe/load/marks.js:28](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:28) -> `kindOf` [Src/HelperFunctions/Student/assessmentAnalytics.js:42](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Student/assessmentAnalytics.js:42), `parseBestPolicy` [Src/HelperFunctions/ComponentTypes/bestPolicy.js:24](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/ComponentTypes/bestPolicy.js:24); `mapActivity` [Src/HelperFunctions/Obe/load/marks.js:39](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:39) -> `parseConfig` [Src/HelperFunctions/Obe/load/shape.js:46](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:46); `questionRow` [Src/HelperFunctions/Obe/load/marks.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:58), `tagRowsOf` [Src/HelperFunctions/Obe/load/marks.js:68](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:68)).
   - `cloMapFrom` [Src/HelperFunctions/Obe/load/outcomes.js:136](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:136); `closById(foreignIds)` [Src/HelperFunctions/Obe/load/outcomes.js:104](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:104) for tags outside the course list.
   - `buildStructure` [Src/HelperFunctions/Obe/load/evidence.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:64): `questionInObe` [Src/HelperFunctions/Obe/load/shape.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:95), `questionObeWeight` [Src/HelperFunctions/Obe/load/shape.js:77](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:77), `courseItemWeightages` [Src/HelperFunctions/Weightage/itemWeightage.js:103](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Weightage/itemWeightage.js:103) (-> `effectiveWeightages` [Src/HelperFunctions/Weightage/itemWeightage.js:87](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Weightage/itemWeightage.js:87) -> `weightageSplit` [Src/HelperFunctions/Weightage/itemWeightage.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Weightage/itemWeightage.js:61)), `countsByClo` [Src/HelperFunctions/Obe/load/evidence.js:193](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:193), `notInObeWarnings` [Src/HelperFunctions/Obe/load/evidence.js:181](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/evidence.js:181).
12. `cloMappings(allCloIds, {programId})` [Src/HelperFunctions/Obe/load/outcomes.js:186](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:186) (`intId` [Src/HelperFunctions/Obe/load/shape.js:25](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:25), `cloMappingFrom` [Src/HelperFunctions/Obe/load/outcomes.js:204](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:204), `ploCode` [Src/HelperFunctions/Obe/load/shape.js:257](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/shape.js:257)).
13. `closById(ids not in the course list)` [Src/HelperFunctions/Obe/load/outcomes.js:104](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:104) again.
14. Builds `clos[]` and warnings ([Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseOutcomes.js:24-58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseOutcomes.js:24)). No writes, no side effects.

## 4. SQL

### Pre-process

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

[Src/HelperFunctions/Authz/actorGuard.js:55](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:55) - run by `holdsPermission`, when the permission stage did not already prove it. Bound: `urdd`, `[view_obe_outcomes]`.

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

[Src/HelperFunctions/CourseScope/courseScope.js:110](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:110) - run by `resolveGrantScope (GRANT_SCOPE_SQL)`, unless the rows rode in the pipeline's caller statement. Bound: `urdd`, `[view_obe_outcomes]`, `urdd`, `urdd`. The two `${...}` parts are the next two statements.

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

`courseScopeGuard` runs no row lookup here (no `id` in the request).

### Access

[Src/HelperFunctions/Obe/load/access.js:123](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:123) - run by `courseAccessFacts (COURSE_ACCESS_FACTS_SQL)`, once, in the caller statement or on its own. Bound: `urdd`, `list_subcomponentmarks`, `urdd`, `view_obe_datahealth`, `courseId`, `urdd`, `courseId`, `urdd`, `urdd`, `courseId`, `urdd`, `courseId`. The `${...}` parts are the statements below.

```sql
SELECT EXISTS (${UNSCOPED_GRANT_SQL}) AS g_read,
  EXISTS (${UNSCOPED_GRANT_SQL}) AS g_obe,
  EXISTS (SELECT 1 FROM courses WHERE course_id = ? AND status != 'inactive') AS course_live,
  ${HOD_OF_COURSE_SQL} AS hod,
  (SELECT JSON_ARRAYAGG(sr.included_id) FROM (${SCOPE_ROWS_SQL}) sr) AS scopes,
  EXISTS (SELECT 1 FROM (${ASSIGNED_ROWS_SQL}) ar WHERE ar.course_id = ?) AS assigned,
  (SELECT er.enrollement_id FROM (${ENROLMENT_FOR_STUDENT_SQL}) er) AS enrolment_id
```

[Src/HelperFunctions/Obe/load/access.js:51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/access.js:51) - run by `UNSCOPED_GRANT_SQL part`, inside it, twice. Bound: `urdd`, atom.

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

[Src/HelperFunctions/Authz/departmentScope.js:19-40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/departmentScope.js:19) - run by `HOD_OF_COURSE_SQL part`, inside it. Bound: `urdd`, `courseId`. The SQL is assembled in code; this is the source.

```js
const CHAIN = `courses c
       JOIN plannedcourses pc ON pc.planned_course_id = c.planned_course_id AND pc.status <> 'inactive'
       JOIN semesters s ON s.semester_id = pc.semester_id AND s.status <> 'inactive'
       JOIN programs p ON p.program_id = s.program_id AND p.status <> 'inactive'`;

/** "This URDD holds an active hod role in a department": the ONE copy of the HOD join. */
const HOD_JOIN = `user_roles_designations_department ur
       JOIN roles_designations_department rdd
         ON rdd.role_designation_department_id = ur.role_designation_department_id AND rdd.status <> 'inactive'
       JOIN roles r ON r.role_id = rdd.role_id AND r.status <> 'inactive'
      WHERE ur.status <> 'inactive'
        AND LOWER(TRIM(r.role_name)) = 'hod'
        AND rdd.department_id IS NOT NULL`;

/**
 * "This URDD heads the department that owns this (active) course", as an SQL
 * EXISTS with two `?` (urdd, courseId): departmentOfUrdd ∩ departmentOfCourse in
 * one expression, for a caller that folds it into a larger read (access.courseAccess).
 */
const HOD_OF_COURSE_SQL = `EXISTS (SELECT 1 FROM ${HOD_JOIN}
        AND ur.user_role_designation_department_id = ?
        AND rdd.department_id = (SELECT p.department_id FROM ${CHAIN} WHERE c.course_id = ? AND c.status <> 'inactive' LIMIT 1))`;
```

[Src/HelperFunctions/Authz/staffCourses.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:66) - run by `SCOPE_ROWS_SQL part`, inside it. Bound: `urdd`.

```sql
SELECT 'scope' AS kind, included_id, NULL AS course_id
   FROM user_role_designation_permissions
  WHERE user_role_designation_department_id = ?
    AND status != 'inactive'
    AND included_id IS NOT NULL
```

[Src/HelperFunctions/Authz/staffCourses.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:73) - run by `ASSIGNED_ROWS_SQL part`, inside it. Bound: `urdd`.

```sql
SELECT 'assigned' AS kind, NULL AS included_id, ra.scope_id AS course_id
   FROM role_assignments ra
   JOIN courses c ON c.course_id = ra.scope_id
  WHERE ra.urdd_id = ?
    AND ra.scope_type = 'course'
    AND ra.status != 'inactive'
    AND c.status = 'active'
```

[Src/HelperFunctions/Authz/studentEnrollment.js:72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/studentEnrollment.js:72) - run by `ENROLMENT_FOR_STUDENT_SQL part`, inside it. Bound: `urdd`, `courseId`.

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

### Handler

[Src/HelperFunctions/Schema/hasColumn.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:48) - run by `hasColumn`, first time per process. Bound: `"obe_policies"`, `"obe_policy_id"`.

```sql
SELECT 1 AS present
   FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?
  LIMIT 1
```

[Src/HelperFunctions/Obe/load/course.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:43) - run by `courseInfo (COURSE_INFO_SELECT)`, always; `courseInfo` appends `WHERE c.course_id = ? LIMIT 1`. The `policy_json` part is included only when the table exists. Bound: `courseId`.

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

[Src/HelperFunctions/Obe/load/course.js:41-42](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/course.js:41) - run by `CLO_JSON(alias, linkId)`, spliced into the select above. Bound: none. The SQL is assembled in code; this is the source.

```js
const CLO_JSON = (alias, linkId) => `JSON_OBJECT('o', ${linkId}, 'cloid', ${alias}.cloid, 'clonum', cl.clonum, 'clodomain_name', cl.clodomain_name,
                 'description', cl.description, 'clo_status', cl.status)`;
```

[Src/HelperFunctions/Obe/load/marks.js:83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:83) - run by `gradedFor`, always (with the question columns). Bound: `[courseId]`.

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

[Src/HelperFunctions/Obe/load/marks.js:64-65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/marks.js:64) - run by `CLO_TAGS_SQL("q")`, spliced into the select above. Bound: none. The SQL is assembled in code; this is the source.

```js
const CLO_TAGS_SQL = (alias) => `(SELECT GROUP_CONCAT(qc.cloid ORDER BY qc.question_clo_id SEPARATOR ',')
            FROM question_clos qc WHERE qc.question_id = ${alias}.question_id AND qc.status = 'active')`;
```

[Src/HelperFunctions/ComponentTypes/componentTypes.js:145-148](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/ComponentTypes/componentTypes.js:145) - run by `gradedComponentSql("cc")`, spliced into the select above. Bound: none. The SQL is assembled in code; this is the source.

```js
function gradedComponentSql(alias = "classcomponent") {
  const values = [norm(GRADED), ...GRADED_KINDS].map((v) => `'${v}'`).join(", ");
  return `LOWER(TRIM(${alias}.component_type)) IN (${values})`;
}
```

[Src/HelperFunctions/Obe/load/outcomes.js:108](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:108) - run by `closById`, only when tags name CLOs outside the course list; can run twice (evidence, then handler). Bound: the CLO ids.

```sql
SELECT cloid, clonum, clodomain_name, description, status AS clo_status FROM clo WHERE cloid IN (${ph(ids)})
```

[Src/HelperFunctions/Obe/load/outcomes.js:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/outcomes.js:167) - run by `cloMappings (CLO_MAPPINGS_SELECT)`, when the course has any CLO. Appended: `AND m.cloid IN (?...)`, then `AND p.program_id = ?` if the course has a programme, then `ORDER BY p.plonum, m.ploid, m.cloid`. Bound: CLO ids, `programId`.

```sql
SELECT m.clomapping_ploid, m.cloid, m.ploid, m.clointensity_name, p.plonum, p.ploname, p.program_id
   FROM clomappingplo m
   JOIN plo p ON p.ploid = m.ploid AND p.status = 'active'
  WHERE m.status = 'active'
```

**Tables read:** `courses`, `plannedcourses`, `semesters`, `programs`, `clo`, `course_clos`, `plannedcourse_clos`, `obe_policies`, `classcomponent`, `subcomponents`, `questions`, `question_clos`, `clomappingplo`, `plo`, plus the guard and access tables (`user_role_designation_permissions`, `permissions`, `role_assignments`, `enrollements`, `studentsemesters`, `students`, role tables). **Written:** none by this API.

## 5. Response, refusals, mismatches

`return: { course: {courseId,courseCode,courseName,plannedCourseId,programId}, clos: [{cloId,code,name,description,source,bloom:{domain,level},plos:[{ploId,code,name}],lessonOutcomes:[],evidence:{questions,activities,notCounted}}], warnings: [] }`, `total_count` = number of CLOs. `source` is `course_clos`, `legacy_courses_cloid`, `planned_course` or `evidence_tag`.

Refusals: 400 `E99` missing `course_id`; 403 from permission, actor guard or course scope; HTTP 200 `return.error` with `code` `NO_IDENTITY`, `INVALID_PARAMETER`, `NOT_YOUR_COURSE`, `COURSE_NOT_FOUND`, `OBE_ERROR`.

Mismatches and notes:
- The web reads `plos[]` entries and `evidence`; no key mismatch found. `warnings`, `source`, `bloom.domain` are unused.
- The reply carries no student data, which is why enrolled students are allowed.

# POST /api/marking/savemarks

Saves marks (totals and optional per-question marks) for some students of one assessment. Called by the Marks screen and the Student work screen. The server object accepts POST only.

Shared middleware: [00-request-lifecycle.md](../00-request-lifecycle.md). Static reading of Edarete_Node `b8306b5e`; nothing was run.

## 1. Web side

- `useMarkSheet().save(ids)` [useMarkSheet.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/forms/useMarkSheet.js:95) -> `checkEntry` per row, `markRow` [entry.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/marking/entry.js:99) (`totalOf` [entry.js:82](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/marking/entry.js:82)) -> `saveMarks` [index.js:284](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:284) -> `callApi` [index.js:235](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:235) (a POST is never retried) -> `send` [client.js:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:144).
- Callers: Marks screen, all changed students [MarksScreen.js:87](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/MarksScreen.js:87); Student work screen, one student [StudentWorkScreen.js:165](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:165).
- Body: `subComponentId` (string), `outOf`, `marks[]` of `{enrollmentId, obtained, outOf, questions?: [{questionId, obtained}]}`, plus `actionPerformerURDD`.
- Not sent: `sheet`, `clear`, `expectedVersion`.
- Read: `message` and `skipped[].reason` [MarksScreen.js:91](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/MarksScreen.js:91).

## 2. API object

`global.MarkingSavemarks_object` [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:357](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:357).

- features: parameters **no**, pagination no. encryption `platformEncryption` + `accessToken`; access token required.
- `requestMethod: "POST"`, `permission: "add_subcomponentmarks"` [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:676](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:676).
- Params: `fields: []`, so the shared stage validates nothing; the handler reads `req.query`, `req.body` and the payload.
- queryPayload `""`; postProcess is an inline async function [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:394](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:394).

## 3. Execution order

### Pre-processes

Because this object declares a `permission`, the framework adapter prepends two pre-processes ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371)). They run in this order, before the handler. The permission itself has already been checked by the shared `permissionHandler` stage.

**P1. `__edareteActorGuard`** (`makeActorGuardPreProcess` [Src/HelperFunctions/Authz/actorGuard.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:99)). Returns `null`; refuses with HTTP 403 `E41` through `refuse` [Src/HelperFunctions/Authz/actorGuard.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:34) (`LogError`, then throws). Does nothing when `URDD_IDENTITY=off` (default `enforce`).

- `permissionFor(declared, req)` [Src/HelperFunctions/CourseScope/courseScope.js:348](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:348) -> the atom name.
- `actionPerformerURDD` must be all digits.
- `tokenUserId` [Src/HelperFunctions/Authz/actorGuard.js:41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:41): from `decodedToken`, else `verifyToken` [Services/SysFunctions/auth.project.js:8](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/auth.project.js:8).
- `callerOwnsUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147) -> `ownershipVerified` [Src/HelperFunctions/Authz/urddOwnership.js:133](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133) or `urddBelongsToUser` [Src/HelperFunctions/Authz/urddOwnership.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58) -> `lookupUrdd` (G1).
- Not owned: `classifyUrddForUser` [Src/HelperFunctions/Authz/urddOwnership.js:117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:117) -> `ownerOfUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:97) (G2). For a stale URDD of the caller's own, **substitutes** `urddForUser(userId)` [Src/HelperFunctions/Authz/actingUrdd.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44) (G3) and carries on; another user's URDD is refused.
- Writes the URDD back into `decryptedPayload`, `req.query`, `req.body`.
- `frameworkVerified` [Src/HelperFunctions/Authz/actorGuard.js:93](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:93); only if the shared stage did not verify the atom, `holdsPermission` [Src/HelperFunctions/Authz/actorGuard.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:64) (G4).

**P2. `__edareteCourseScope`** (`makeCourseScopePreProcess` [Src/HelperFunctions/CourseScope/courseScope.js:361](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:361)). Sets `decryptedPayload.permission_scope`, clears `permission_results`, returns `{read, excludeTables}`.

- `grantScopePart` [Src/HelperFunctions/CourseScope/courseScope.js:127](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:127): its read normally rides on the pipeline's caller statement (`contextRowsFor` [Services/SysFunctions/callerContext.project.js:359](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/callerContext.project.js:359)).
- `resolveGrantScope(urdd, permission)` [Src/HelperFunctions/CourseScope/courseScope.js:139](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:139) (G5 if not carried): `parseScopeCell` [Src/HelperFunctions/CourseScope/courseScope.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:65) merges `included` / `excluded`; with no `course_id`, adds the attached courses (`courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147)); a teaching role with none gets `[]` after `isCourseScopedPermission` [Src/HelperFunctions/CourseScope/courseScope.js:53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:53) and `roleForUrdd` [Src/HelperFunctions/CourseScope/courseScope.js:80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:80) (G6) with `courseGroupsForRole` [Src/HelperFunctions/Authz/courseRoleGrants.js:143](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:143).
- `courseScopeGuard(req, decryptedPayload, ...)` [Src/HelperFunctions/Authz/courseScopeGuard.js:204](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:204) -> `guardMode`, `scopedCourseIds`, `excludedCourseIds`, `directlyNamedCourseIds` [Src/HelperFunctions/Authz/courseScopeGuard.js:122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:122), `targetRowId` [Src/HelperFunctions/Authz/courseScopeGuard.js:159](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:159), `targetTable` [Src/HelperFunctions/Authz/courseScopeGuard.js:142](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:142). A caller scoped to zero courses is refused (`NO_COURSE_ASSIGNED`, 403 `E41`). The web names no course field and no `id`, so for other callers nothing is resolved here ("nothing to resolve"); the real per-item check is `requireMarkingAccess` in the handler.

**Wrappers.** `wrapQueryPayload` [Src/HelperFunctions/CourseScope/courseScope.js:418](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:418) -> `applyScopeToQuery` and `wrapEscaping` [Src/HelperFunctions/QuerySafety/placeholderEscaping.js:72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:72) -> `escapeReferencedValues` [Src/HelperFunctions/QuerySafety/placeholderEscaping.js:45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:45) wrap the object's empty `queryPayload`, so they change no SQL. The adapter also wraps the post-process: `restoreEscapedValues` [Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61) before the handler, `installEnvelope` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124) (merges the handler result into the reply, `stripSecrets` [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111)) after it.

### Handler

1. Inline `postProcessFunction` [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:394](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:394): `unwrap` [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:96](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:96), `s` [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:97), `toMark` [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:111) (non-negative finite number or `null`) on `outOf`. Refusals: no `subComponentId`; `marks` not a non-empty array; more than `MAX_ROWS` = 2000.
2. `requireMarkingAccess` [Src/HelperFunctions/Marking/markingAccess.js:37](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingAccess.js:37) -> `claimedUrdd` [Src/HelperFunctions/TeachingHome/teachingAccess.js:26](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:26), `tokenUserId` [Src/HelperFunctions/TeachingHome/teachingAccess.js:20](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:20), `courseIdForSubComponent` [Src/HelperFunctions/Authz/labConfigAccess.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/labConfigAccess.js:43) (W1), `runsCourse` [Src/HelperFunctions/TeachingHome/teachingAccess.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:32) -> `courseIdsForUrdd` [Src/HelperFunctions/Authz/staffCourses.js:153](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:153) (W2), else `isSuperAdmin` [Src/HelperFunctions/Authz/superAdmin.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:64) (W3).
3. `projectDB()` takes a connection (released in `finally`).
4. `activeEnrollmentsOf(conn, id)` [Src/HelperFunctions/Marks/subcomponentEnrollments.js:14](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marks/subcomponentEnrollments.js:14) (W4). Empty -> refusal.
5. `defaultOutOf || subcomponentOutOf(conn, id)` [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:121](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:121) (W5).
6. **Only if `sheet` is sent** (not by the web): `getSubcomponentMarking` [Src/HelperFunctions/Marking/markingRead.js:57](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:57) (the whole read of [04-marks](04-marks.md), queries M4 to M15 below), then `recomputeSheet(subcomponent, sheet)` [Src/HelperFunctions/Marking/sheetRecompute.js:90](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetRecompute.js:90) -> `readSheet` [Src/HelperFunctions/Marking/sheetRecompute.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetRecompute.js:56), `loadEngine` [Src/HelperFunctions/Marking/sheetRecompute.js:25](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetRecompute.js:25), and the engine functions listed below. Errors are logged and ignored (`recomputed.status = "failed"`).
7. Row loop (no database): skips a row with no `enrollmentId`, a duplicate, or an enrolment not in W4. `clear: true` queues a clear. Otherwise skips a non-numeric `obtained`; applies server-recomputed totals (`sameMark` [Src/HelperFunctions/Marking/sheetRecompute.js:118](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetRecompute.js:118), `isNum` [Src/HelperFunctions/Marking/sheetRecompute.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetRecompute.js:44)); skips when there is no out-of or `obtained > outOf`; rounds with `roundHalfUp` [Src/HelperFunctions/Obe/calc/numbers.js:60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/numbers.js:60) to `DECIMALS` = 4.
8. Nothing to write -> returns `Nothing to save`. No transaction.
9. `START TRANSACTION` [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:566](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:566), then `questionsOfSubcomponent(conn, id)` [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:245](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:245) (W6).
10. For each queued row, `saveOne` [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:260](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:260):
    1. `latestMarkRowFor(sub, enrolment, {lock: true})` [Src/HelperFunctions/Marks/latestMark.js:81](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marks/latestMark.js:81) (W7, `FOR UPDATE`).
    2. `isStaleMark(expectedVersion, updated_at)` [Src/HelperFunctions/Marks/markVersion.js:45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marks/markVersion.js:45) -> `markVersion` [Src/HelperFunctions/Marks/markVersion.js:24](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marks/markVersion.js:24); stale -> `conflict` (never with the web, which sends no version).
    3. `parseRubricResult` [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:132](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:132); moves `phase3` to `phase3Previous`.
    4. Clear: W8, or `noop` if already empty. Otherwise adds a `manual` record and updates (W9) or inserts (W10), values through `storedMark` [Src/HelperFunctions/Marks/markValue.js:59](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marks/markValue.js:59).
    5. `versionNow` [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:352](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:352) -> `latestMarkRowFor` again (W11).
11. Unless conflict, `saveQuestionMarks` [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:172](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:172) per question that has a numeric `obtained` (or `clear`) and belongs to W6:
    1. Prior evaluation (W12).
    2. `storedMark`; if the mark changed, writes `test_results` with `source: "marking-sheet"`.
    3. `saveQuestionEvaluation` [Src/HelperFunctions/Evaluations/questionEvaluationStore.js:112](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Evaluations/questionEvaluationStore.js:112) -> `evaluationRow` [Src/HelperFunctions/Evaluations/questionEvaluationStore.js:84](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Evaluations/questionEvaluationStore.js:84) (throws without `actorUrdd`) -> `markForColumn` [Src/HelperFunctions/Evaluations/questionEvaluationStore.js:71](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Evaluations/questionEvaluationStore.js:71) -> `parseMarkCell` [Src/HelperFunctions/Marks/markValue.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marks/markValue.js:43); update (W13), else `insertStatement` [Src/HelperFunctions/Evaluations/questionEvaluationStore.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Evaluations/questionEvaluationStore.js:97) (W14); on duplicate key, update again.
12. `COMMIT`; on any error `ROLLBACK` and return the raw error message.

Side effects: `subcomponentmarks` and `questionevaluations` writes and a log line. No email, notification, file, websocket or OBE recalculation is triggered from this code (database triggers, if any, were not checked).

### Sheet engine functions (step 6 only)

Entry points are `buildSchemaFromRubric`, `normalizeStructure`, `applySheetStructure`, `applyFormulaOverrides` and `computeSheet`. They are pure computation with no database access. The files define the functions below; which ones run depends on the rubric and formulas, and that was not traced one by one.

- `rubricSchema.mjs`: `buildSchemaFromRubric` [Src/HelperFunctions/Marking/sheetEngine/rubricSchema.mjs:92](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/rubricSchema.mjs:92)
- `sheetStructure.mjs`: `normalizeFormat` [Src/HelperFunctions/Marking/sheetEngine/sheetStructure.mjs:88](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/sheetStructure.mjs:88), `cellValue` [Src/HelperFunctions/Marking/sheetEngine/sheetStructure.mjs:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/sheetStructure.mjs:101), `normalizeStructure` [Src/HelperFunctions/Marking/sheetEngine/sheetStructure.mjs:125](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/sheetStructure.mjs:125), `changesColumns` [Src/HelperFunctions/Marking/sheetEngine/sheetStructure.mjs:207](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/sheetStructure.mjs:207), `isStructureChanged` [Src/HelperFunctions/Marking/sheetEngine/sheetStructure.mjs:219](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/sheetStructure.mjs:219), `customField` [Src/HelperFunctions/Marking/sheetEngine/sheetStructure.mjs:234](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/sheetStructure.mjs:234), `withChanges` [Src/HelperFunctions/Marking/sheetEngine/sheetStructure.mjs:255](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/sheetStructure.mjs:255), `applySheetStructure` [Src/HelperFunctions/Marking/sheetEngine/sheetStructure.mjs:278](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/sheetStructure.mjs:278)
- `formulaRefs.mjs`: `columnRangeKeys` [Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:49](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:49), `referenceableColumns` [Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:68](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:68), `readableColumns` [Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:88](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:88), `letterToKey` [Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:104](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:104), `keyToLetter` [Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:110](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:110), `translateFormulaToKeys` [Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:143](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:143), `translateKeysToFormula` [Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:213](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:213), `toStoredFormula` [Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:240](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:240), `toShownFormula` [Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:245](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:245), `migrateLetterFormulas` [Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:256](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:256), `previewFormula` [Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:274](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:274), `applyFormulaOverrides` [Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:308](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:308), `schemaKeyIds` [Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:334](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:334), `keyRenames` [Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:347](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:347), `renameKeysInExpression` [Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:360](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:360), `renameKeysInFormulas` [Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:369](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:369), `formulasReading` [Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:383](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaRefs.mjs:383)
- `columnLayout.mjs`: `sheetLayout` [Src/HelperFunctions/Marking/sheetEngine/columnLayout.mjs:77](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/columnLayout.mjs:77), `orderByKeys` [Src/HelperFunctions/Marking/sheetEngine/columnLayout.mjs:122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/columnLayout.mjs:122)
- `markingEngine.mjs`: `afterTotalFields` [Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:53), `outOf` [Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:109](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:109), `rowStatus` [Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:132](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:132), `penaltyFactor` [Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:161](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:161), `baseScope` [Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:170](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:170), `groupVars` [Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:187](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:187), `cohortVars` [Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:205](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:205), `finishValue` [Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:227](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:227), `cellScope` [Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:244](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:244), `formulaOrder` [Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:272](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:272), `classWideFields` [Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:301](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:301), `classOrderOf` [Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:322](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:322), `columnArrays` [Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:333](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:333), `computeSheet` [Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:354](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:354), `renderReason` [Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:594](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:594), `withPosition` [Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:604](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/markingEngine.mjs:604)
- `formulaEngine.mjs`: `normalizeExpression` [Src/HelperFunctions/Marking/sheetEngine/formulaEngine.mjs:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaEngine.mjs:99), `buildScope` [Src/HelperFunctions/Marking/sheetEngine/formulaEngine.mjs:115](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaEngine.mjs:115), `evaluateFormula` [Src/HelperFunctions/Marking/sheetEngine/formulaEngine.mjs:128](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaEngine.mjs:128), `evaluateCondition` [Src/HelperFunctions/Marking/sheetEngine/formulaEngine.mjs:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaEngine.mjs:147), `inspectFormula` [Src/HelperFunctions/Marking/sheetEngine/formulaEngine.mjs:162](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaEngine.mjs:162), `formulaForQuestion` [Src/HelperFunctions/Marking/sheetEngine/formulaEngine.mjs:182](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaEngine.mjs:182), `computeQuestionMarks` [Src/HelperFunctions/Marking/sheetEngine/formulaEngine.mjs:206](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/formulaEngine.mjs:206)
- `excelEngine.mjs`: `criterion` [Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:119](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:119), `rankOf` [Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:184](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:184), `roundTo` [Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:329](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:329), `lookup` [Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:351](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:351), `SHEETS_TRANSPOSE` [Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:374](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:374), `parseRefText` [Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:522](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:522), `buildFunctions` [Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:683](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:683), `makeParser` [Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:798](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:798), `formulaNames` [Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:927](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:927), `fromExcel` [Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:943](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:943), `evaluateCell` [Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:997](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:997), `formulaSyntax` [Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:1041](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:1041), `createWorkbookParser` [Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:1059](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:1059), `sheetsArrays` [Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:1110](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:1110), `sheetsExportFormula` [Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:1147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:1147), `inlineLet` [Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:1203](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/sheetEngine/excelEngine.mjs:1203)

## 4. SQL

### Guard queries
### G1. [Src/HelperFunctions/Authz/urddOwnership.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:40), `lookupUrdd`, only when the URDD was not verified by the middleware. Bound: `[urdd]`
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

### G2. [Src/HelperFunctions/Authz/urddOwnership.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:99), `ownerOfUrdd`, only when ownership failed. Bound: `[urdd]`
```sql
SELECT user_id AS userId, status
       FROM user_roles_designations_department
      WHERE user_role_designation_department_id = ?
      LIMIT 1
```

### G3. [Src/HelperFunctions/Authz/actingUrdd.js:47](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:47), `urddForUser`, only when substituting. Bound: `[userId]`
```sql
SELECT user_role_designation_department_id AS urdd
       FROM user_roles_designations_department
      WHERE user_id = ?
        AND status != 'inactive'
      ORDER BY user_role_designation_department_id
      LIMIT 1
```

### G4. [Src/HelperFunctions/Authz/actorGuard.js:55](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:55), `holdsPermission`, only if the middleware did not verify the atom. Bound: `[urdd, [permission]]`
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

### G5. [Src/HelperFunctions/CourseScope/courseScope.js:109](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:109), `GRANT_SCOPE_SQL`, carried or run by `resolveGrantScope`. Bound: `[urdd, [permission], urdd, urdd]`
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

with `SCOPE_ROWS_SQL` and `ASSIGNED_ROWS_SQL`:
```sql
SELECT 'scope' AS kind, included_id, NULL AS course_id
       FROM user_role_designation_permissions
      WHERE user_role_designation_department_id = ?
        AND status != 'inactive'
        AND included_id IS NOT NULL
```

```sql
SELECT 'assigned' AS kind, NULL AS included_id, ra.scope_id AS course_id
       FROM role_assignments ra
       JOIN courses c ON c.course_id = ra.scope_id
      WHERE ra.urdd_id = ?
        AND ra.scope_type = 'course'
        AND ra.status != 'inactive'
        AND c.status = 'active'
```

### G6. [Src/HelperFunctions/CourseScope/courseScope.js:82](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:82), `roleForUrdd`, only for a caller with no course grant or attachment. Bound: `[urdd]`
```sql
SELECT r.role_name
       FROM user_roles_designations_department ur
       JOIN roles_designations_department rdd
         ON rdd.role_designation_department_id = ur.role_designation_department_id
       JOIN roles r ON r.role_id = rdd.role_id
      WHERE ur.user_role_designation_department_id = ?
```

### W1. [Src/HelperFunctions/Authz/courseResolution.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseResolution.js:48), `courseIdForSubComponent`. Bound: `[id]`
```sql
SELECT cc.course_id
            FROM subcomponents sc
            JOIN classcomponent cc ON cc.component_id = sc.component_id
           WHERE sc.sub_component_id = ?
```

### W2. [Src/HelperFunctions/Authz/staffCourses.js:87](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:87), `runsCourse`. Bound: `[urdd, urdd]`. `SCOPE_ROWS_SQL UNION ALL ASSIGNED_ROWS_SQL`, shown under G5

### W3. [Src/HelperFunctions/Authz/superAdmin.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:31), `isSuperAdmin`, only if W2 lacks the course. Bound: `["super_admin_access", urdd, userId]`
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

### W4. [Src/HelperFunctions/Marks/subcomponentEnrollments.js:16](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marks/subcomponentEnrollments.js:16), `activeEnrollmentsOf`. Bound: `[subComponentId]`
```sql
SELECT e.enrollement_id
       FROM subcomponents sc
       JOIN classcomponent cc ON cc.component_id = sc.component_id
       JOIN courses c         ON c.course_id = cc.course_id
       JOIN enrollements e    ON e.course_id = c.course_id AND e.status = 'active'
      WHERE sc.sub_component_id = ?
```

### W5. [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:123](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:123), `subcomponentOutOf`, only when the body has no usable `outOf`. Bound: `[subComponentId]`
```js
const rows = await executeQuery(
  `SELECT total_marks FROM subcomponents WHERE sub_component_id = ? AND status = 'active' LIMIT 1`,
  [subComponentId],
  conn,
  false
);
```

### Transaction statements
[Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:566](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:566) `START TRANSACTION`, [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:616](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:616) `COMMIT`, [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:655](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:655) `ROLLBACK`.

### W6. [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:247](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:247), `questionsOfSubcomponent`. Bound: `[subComponentId]`
```sql
SELECT question_id FROM questions
      WHERE sub_component_id = ? AND status <> 'inactive'
```

### W7. [Src/HelperFunctions/Marks/latestMark.js:84](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marks/latestMark.js:84), `latestMarkRowFor`, once per row with a lock. `columns` adds `, rubric_result, updated_at`; `lock` adds ` FOR UPDATE`. Bound: `[subComponentId, enrollmentId]`
```js
async function latestMarkRowFor(subComponentId, enrollmentId, { conn = null, lock = false, columns = [] } = {}) {
  const extra = (columns || []).filter((c) => /^[a-z_]+$/.test(String(c)));
  const rows = await executeQuery(
    `SELECT sub_component_mark_id, obtained_marks, out_of_marks${extra.map((c) => `, ${c}`).join("")}
       FROM subcomponentmarks
      WHERE sub_component_id = ? AND enrollment_id = ? AND status = 'active'
      ORDER BY updated_at DESC, sub_component_mark_id DESC
      LIMIT 1${lock ? " FOR UPDATE" : ""}`,
    [subComponentId, enrollmentId],
    conn,
    false,
  );
  return Array.isArray(rows) && rows.length ? rows[0] : null;
}
```

### W8. [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:297](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:297), clear. Bound: `[rubricResultJson, actorUrdd, markId]`
```sql
UPDATE subcomponentmarks
          SET obtained_marks = NULL, out_of_marks = NULL, rubric_result = ?,
              updated_by = ?, updated_at = NOW()
        WHERE sub_component_mark_id = ?
```

### W9. [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:320](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:320), row exists. Bound: `[obtained, outOf, rubricResultJson, actorUrdd, markId]`
```sql
UPDATE subcomponentmarks
          SET obtained_marks = ?, out_of_marks = ?, rubric_result = ?,
              updated_by = ?, updated_at = NOW()
        WHERE sub_component_mark_id = ?
```

### W10. [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:332](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:332), no row. Bound: `[subComponentId, enrollmentId, obtained, outOf, rubricResultJson, actorUrdd, actorUrdd]`
```sql
INSERT INTO subcomponentmarks
       (sub_component_id, enrollment_id, obtained_marks, out_of_marks, rubric_result,
        status, created_by, updated_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 'active', ?, ?, NOW(), NOW())
```

### W11. Same statement as W7, `columns: ["updated_at"]`, no lock, after each write

### W12. [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:198](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:198), per question. Bound: `[enrollmentId, questionId]`
```sql
SELECT obtained_marks, test_results FROM questionevaluations
        WHERE enrollement_id = ? AND question_id = ? AND status = 'active'
        ORDER BY question_evaluation_id DESC
        LIMIT 1
```

### W13. [Src/HelperFunctions/Evaluations/questionEvaluationStore.js:156](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Evaluations/questionEvaluationStore.js:156), `saveQuestionEvaluation`. `${setParts}` is `obtained_marks = ?, ` and, when the mark changed, `test_results = ?, `. Bound: `[...values, actorUrdd, enrollmentId, questionId]`
```sql
UPDATE questionevaluations
          SET ${setParts.join("")}updated_by = ?, updated_at = NOW()
        WHERE enrollement_id = ? AND question_id = ? AND status = 'active'
        ORDER BY question_evaluation_id DESC
        LIMIT 1
```

### W14. [Src/HelperFunctions/Evaluations/questionEvaluationStore.js:103](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Evaluations/questionEvaluationStore.js:103), only when W13 touched no row. Bound: `[enrollmentId, questionId, ...values, actorUrdd, actorUrdd]`
```js
function insertStatement(rows) {
  const keys = rows[0].keys;
  const signature = keys.join(",");
  if (rows.some((r) => r.keys.join(",") !== signature)) {
    throw new Error("insertQuestionEvaluations: every row in a batch must set the same columns");
  }
  const tuple = `(?, ?, ${keys.map(() => "?, ").join("")}'active', ?, ?)`;
  return {
    sql: `INSERT INTO questionevaluations
         (enrollement_id, question_id, ${keys.map((k) => `${k}, `).join("")}status, created_by, updated_by)
       VALUES ${rows.map(() => tuple).join(", ")}`,
    params: rows.flatMap((r) => [r.enrollmentId, r.questionId, ...r.values, r.actorUrdd, r.actorUrdd]),
  };
}
```

### Recompute path only (body carries `sheet`)

### M4. [Src/HelperFunctions/Marking/markingRead.js:59](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:59). Bound: `[subComponentId]`
```sql
SELECT sc.sub_component_id, sc.sub_component_num, sc.total_marks, sc.config,
            sc.github_classroom_org, sc.github_classroom_id, sc.github_assignment_slug,
            sc.github_template_repo_url, sc.github_invitation_url,
            c.course_id, c.course_code
       FROM subcomponents sc
       JOIN classcomponent cc ON cc.component_id = sc.component_id
       JOIN courses c         ON c.course_id = cc.course_id
      WHERE sc.sub_component_id = ? AND sc.status = 'active'
```

### M5. [Src/HelperFunctions/Marking/markingRead.js:83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:83). Bound: `[subComponentId]`
```sql
SELECT q.question_id, q.question_num, q.question_marks, q.question_type, q.config,
            (SELECT qs.options FROM questionssolution qs
              WHERE qs.question_id = q.question_id AND qs.status != 'inactive'
              ORDER BY qs.question_id LIMIT 1) AS solution_options
       FROM questions q
      WHERE q.sub_component_id = ? AND q.status = 'active'
        AND q.question_id = (
          SELECT MIN(q2.question_id) FROM questions q2
           WHERE q2.sub_component_id = q.sub_component_id
             AND q2.status = 'active' AND q2.question_num = q.question_num
        )
      ORDER BY CAST(q.question_num AS UNSIGNED), q.question_num
```

### M6. [Src/HelperFunctions/Marking/markingRead.js:113](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:113). Bound: `[subComponentId]`
```sql
SELECT qe.enrollement_id AS enrollmentId, qe.question_id AS questionId,
            qe.obtained_marks AS obtainedMarks, qe.test_results AS testResults
       FROM questionevaluations qe
       JOIN questions q ON q.question_id = qe.question_id
      WHERE q.sub_component_id = ? AND qe.status = 'active'
        AND qe.question_evaluation_id = (
          SELECT MAX(qe2.question_evaluation_id) FROM questionevaluations qe2
           WHERE qe2.enrollement_id = qe.enrollement_id
             AND qe2.question_id = qe.question_id AND qe2.status = 'active'
        )
```

### M7. [Src/HelperFunctions/Marking/markingRead.js:145](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:145). Bound: `[subComponentId]`
```sql
SELECT job_id, job_status, scope, github_username, assessment_name,
            semester_id, course_code,
            students_updated, callback_received_at, error, created_at, updated_at
       FROM marking_jobs
      WHERE sub_component_id = ? AND status = 'active'
      ORDER BY marking_job_id DESC LIMIT 1
```

### M8. [Src/HelperFunctions/Github/collaboratorAccess.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/collaboratorAccess.js:48), `pushModeOf`. Bound: `[subComponentId]`
```js
const rows = await executeQuery(
  `SELECT config FROM subcomponents WHERE sub_component_id = ? LIMIT 1`,
  [subComponentId],
);
```

### M9. [Src/HelperFunctions/Github/collaboratorAccess.js:60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/collaboratorAccess.js:60), `roster`. Bound: `[subComponentId]`
```sql
SELECT u.user_id                                   AS userId,
            st.urdd_id                                  AS urddId,
            e.enrollement_id                            AS enrollmentId,
            NULLIF(TRIM(CONCAT_WS(' ', u.first_name, u.last_name)), '') AS studentName,
            TRIM(st.reg_num)                            AS regNum,
            NULLIF(TRIM(u.github_username), '')         AS githubUsername,
            sub.github_repo_url                         AS repoUrl,
            sub.submission_state                        AS submissionState,
            sub.github_submitted_at                     AS submittedAt
       FROM subcomponents sc
       JOIN classcomponent cc  ON cc.component_id = sc.component_id
       JOIN courses c          ON c.course_id = cc.course_id
       JOIN enrollements e     ON e.course_id = c.course_id AND e.status = 'active'
       JOIN studentsemesters sem ON sem.student_semester_id = e.student_semester_id AND sem.status = 'active'
       JOIN students st        ON st.student_user_id = sem.student_user_id AND st.status = 'active'
       JOIN user_roles_designations_department urdd
              ON urdd.user_role_designation_department_id = st.urdd_id AND urdd.status = 'active'
       JOIN users u            ON u.user_id = urdd.user_id AND u.status = 'active'
       LEFT JOIN studentsubmissions sub
              ON sub.sub_component_id = sc.sub_component_id
             AND sub.enrollment_id = e.enrollement_id
             AND sub.status != 'inactive'
      WHERE sc.sub_component_id = ?
      ORDER BY st.reg_num, e.enrollement_id
```

### M10. [Src/HelperFunctions/Schema/hasColumn.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Schema/hasColumn.js:48), `hasColumn("github_activity_logs","activity_status")`, cached
```sql
SELECT 1 AS present
         FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?
        LIMIT 1
```

### M11. [Src/HelperFunctions/Github/collaboratorAccess.js:92](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/collaboratorAccess.js:92), `collaboratorLogs`. Bound: `[subComponentId]`. `${outcomeOf(layout)}` is `activity_status` or `status`; `${liveRow(layout)}` is `status = 'active'` or `1=1`
```sql
SELECT log_id, user_id, github_username, activity_type, ${outcomeOf(layout)} AS status, metadata, created_at
       FROM github_activity_logs
      WHERE sub_component_id = ?
        AND ${liveRow(layout)}
        AND activity_type IN ('collaborator_added','collaborator_revoked','collaborator_skipped','push','webhook_received','webhook_registered')
      ORDER BY log_id ASC
```

### M12. [Src/HelperFunctions/Github/collaboratorAccess.js:116](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/collaboratorAccess.js:116), `lateWindowOf`. Bound: `[subComponentId]`
```js
const rows = await executeQuery(
  `SELECT end_time AS endTime, config, NOW() AS now FROM subcomponents WHERE sub_component_id = ? LIMIT 1`,
  [subComponentId],
);
```

### M13. [Src/HelperFunctions/Marking/markingRead.js:238](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:238), student rows. Bound: `[subComponentId]`
```sql
SELECT e.enrollement_id                                   AS enrollmentId,
            NULLIF(TRIM(CONCAT_WS(' ', u.first_name, u.last_name)), '') AS studentName,
            st.reg_num                                         AS regNum,
            u.github_username                                  AS githubUsername,
            e.group_name                                       AS groupName,
            scm.sub_component_mark_id                          AS markId,
            scm.rubric_result                                  AS rubricResult,
            scm.excluded                                       AS excluded,
            scm.obtained_marks                                 AS obtainedMarks,
            scm.out_of_marks                                   AS outOfMarks,
            scm.updated_at                                     AS markUpdatedAt,
            sub.github_repo_url                                AS repoUrl,
            sub.github_commit_sha                              AS commitSha,
            sub.github_submitted_at                            AS submittedAt,
            sub.submission_state                               AS submissionState
       FROM subcomponents sc
       JOIN classcomponent cc  ON cc.component_id = sc.component_id
       JOIN courses c          ON c.course_id = cc.course_id
       JOIN enrollements e     ON e.course_id = c.course_id AND e.status = 'active'
       JOIN studentsemesters sem ON sem.student_semester_id = e.student_semester_id AND sem.status = 'active'
       JOIN students st        ON st.student_user_id = sem.student_user_id AND st.status = 'active'
       JOIN user_roles_designations_department urdd
              ON urdd.user_role_designation_department_id = st.urdd_id AND urdd.status = 'active'
       JOIN users u            ON u.user_id = urdd.user_id AND u.status = 'active'
       LEFT JOIN subcomponentmarks scm
              ON scm.sub_component_id = sc.sub_component_id
             AND scm.enrollment_id = e.enrollement_id
             AND scm.status = 'active'
             -- The student's latest marks row only (Marks/latestMark.js): a
             -- second row would otherwise list the student twice.
             AND ${latestMarkFilter("scm")}
       LEFT JOIN studentsubmissions sub
              ON sub.sub_component_id = sc.sub_component_id
             AND sub.enrollment_id = e.enrollement_id
      WHERE sc.sub_component_id = ?
      ORDER BY st.reg_num, e.enrollement_id
```

`${latestMarkFilter("scm")}`:
```js
function latestMarkFilter(alias = "scm") {
  return `${alias}.sub_component_mark_id = (
      SELECT latest_scm.sub_component_mark_id
        FROM subcomponentmarks latest_scm
       WHERE latest_scm.sub_component_id = ${alias}.sub_component_id
         AND latest_scm.enrollment_id = ${alias}.enrollment_id
         AND latest_scm.status = 'active'
       ORDER BY latest_scm.updated_at DESC, latest_scm.sub_component_mark_id DESC
       LIMIT 1
    )`;
}
```

### M14. [Src/HelperFunctions/Marking/markingRead.js:450](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:450), hidden enrolments. Bound: `[subComponentId]`
```sql
SELECT e.enrollement_id                                   AS enrollmentId,
              st.reg_num                                         AS regNum,
              NULLIF(TRIM(CONCAT_WS(' ', u.first_name, u.last_name)), '') AS studentName,
              sem.status                                         AS semesterStatus,
              st.status                                          AS studentStatus,
              urdd.status                                        AS roleStatus,
              u.status                                           AS userStatus
         FROM subcomponents sc
         JOIN classcomponent cc  ON cc.component_id = sc.component_id
         JOIN enrollements e     ON e.course_id = cc.course_id AND e.status = 'active'
         LEFT JOIN studentsemesters sem ON sem.student_semester_id = e.student_semester_id
         LEFT JOIN students st   ON st.student_user_id = sem.student_user_id
         LEFT JOIN user_roles_designations_department urdd
                ON urdd.user_role_designation_department_id = st.urdd_id
         LEFT JOIN users u       ON u.user_id = urdd.user_id
        WHERE sc.sub_component_id = ?
        ORDER BY st.reg_num, e.enrollement_id
```

### M15. [Src/HelperFunctions/Marking/resolveMarkingIds.js:30](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/resolveMarkingIds.js:30), `resolveMarkingIds`. Bound: `[subComponentId]`
```sql
SELECT
  sem.semester_id    AS ourSemesterId,
  sem.semester_name  AS semesterName,
  c.course_id        AS courseId,
  c.course_code      AS courseCode,
  sc.text            AS subComponentText,
  sc.sub_component_num AS subComponentNum,
  sc.config          AS config,
  cc.component_name  AS componentName
FROM subcomponents sc
JOIN classcomponent cc ON cc.component_id = sc.component_id AND cc.status != 'inactive'
JOIN courses c         ON c.course_id = cc.course_id        AND c.status != 'inactive'
JOIN plannedcourses pc ON pc.planned_course_id = c.planned_course_id AND pc.status != 'inactive'
JOIN semesters sem     ON sem.semester_id = pc.semester_id  AND sem.status != 'inactive'
WHERE sc.sub_component_id = ? AND sc.status != 'inactive'
LIMIT 1
```

### Tables

- Read: `subcomponents`, `classcomponent`, `courses`, `enrollements`, `questions`, `subcomponentmarks`, `questionevaluations`, guard tables (`user_roles_designations_department`, `roles_designations_department`, `roles`, `user_role_designation_permissions`, `permissions`, `role_assignments`); the recompute path adds those of [04-marks](04-marks.md).
- Written: `subcomponentmarks`, `questionevaluations`.

## 5. Response, refusals, mismatches

- `{subComponentId, saved, inserted, updated, questionMarks, skipped[], conflicts[], versions, cleared, recomputed{status,corrected,questions}, message}`. The nothing-to-save form omits `subComponentId`, `questionMarks`, `cleared`.
- Refusals: 403 `E41` (P1, P2); HTTP 200 `return.error` for the messages in steps 1, 2 and 4 and for any exception.
- A mark cannot be cleared from the web: a blank box sends `obtained: null`, skipped as `No numeric mark`.
- With questions, a blanked question is left out of `questions[]` but counted as 0 in the total, so its old question mark stays.
- No `expectedVersion`: concurrent edits are overwritten without warning.
- The server checks the total against the **client's** `outOf` first, and uses `subcomponents.total_marks` only when that is missing ([Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:459](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:459), [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:528](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:528)). A caller can store a mark above the item's total.
- Per-question marks are not checked against `questions.question_marks`, and the total is not checked against their sum.
- The Student work screen ignores `skipped`, so after "Save, next" a skipped mark is silently lost ([StudentWorkScreen.js:165](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:165)).

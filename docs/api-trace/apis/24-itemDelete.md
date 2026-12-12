# /api/crud/subcomponents

Generic CRUD on assessments (`subcomponents`). The web calls **DELETE only**, from the Item screen's "Delete assessment" ([ItemScreen.js:204](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:204)). The same object also answers POST, GET (List, or View with `id`) and PUT.

The shared 19-stage middleware runs around these steps: [request lifecycle](../00-request-lifecycle.md). Backend references are `Edarete_Node-trace` at `b8306b5e`. This is static reading: nothing was run.

## Web side (DELETE)

`ItemScreen` `more` -> `remove` (confirm dialog) -> `callApi({path: PATHS.itemDelete, method: "DELETE", query: {id: subComponentId}})` -> `send`; `actionPerformerURDD` goes inside the sealed header. No reply field is read: success returns to the course, an error shows "Not deleted". The menu shows with `update_subcomponents` or any non-assistant ([ItemScreen.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:95)). Path constant [client.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:43).

## API object

`CrudSubcomponents_object` [Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:280](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:280). Platform entry for any IP/platform; parameters and pagination (`pageSize` 10) on; platform and access-token encryption. `verification.accessToken: false` in the file, but the adapter turns it on because a permission is set ([Src/HelperFunctions/Authz/permissionNeedsToken.js:36](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/permissionNeedsToken.js:36)). `utilityFunctions.crudFunction: "crudApiGenerator"` ([Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:378](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:378)): per HTTP method it picks the query, adds the `id` query parameter (required for PUT and DELETE) and takes the matching `requestMethod` and `permission` (`apiObjectGenerator` [Services/SysFunctions/ApiObjectFunctions/ApiObjectsGenerator.js:19](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/ApiObjectFunctions/ApiObjectsGenerator.js:19)).

Permissions: POST `add_subcomponents`, GET List `list_subcomponents`, GET View `view_subcomponents`, PUT `update_subcomponents`, DELETE `delete_subcomponents`. No `courseScope` key, so the course-scope table is the last path segment, `subcomponents`.

Declared parameters: [Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/CRUD_parameters.js:1](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/CRUD_parameters.js:1) (all fields there; not verified one by one for validation lists), plus the generated `id`.

## Pre-processes common to every method

Run in this order: adapter actor guard, adapter course scope, then the object's six hooks ([Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:388](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:388)): `blockEditIfSubmitted`, `subcomponentDeleteGuard`, `validateSubcomponentConfig`, `clearGithubWhenDisabled`, `normalizeLegacySubcomponentConfig`, `preserveSubcomponentConfig`. Each returns early for methods it does not handle.

## DELETE /api/crud/subcomponents (called by the web)

### Execution order

1. **`__edareteActorGuard`** (pre-process added by the adapter, runs first) [Src/HelperFunctions/Authz/actorGuard.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:101), built by `makeActorGuardPreProcess` [Src/HelperFunctions/Authz/actorGuard.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:99). Takes `(req, decryptedPayload)`. Resolves the permission with `permissionFor` ([Src/HelperFunctions/CourseScope/courseScope.js:348](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:348)) = `delete_subcomponents`. If env `URDD_IDENTITY=off` it returns. Requires `actionPerformerURDD` to be digits, proves it belongs to the token user, pins it into payload, query and body, then checks the grant. Refuses through `refuse` ([Src/HelperFunctions/Authz/actorGuard.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:34)): 403 `E41`, then throws.
2. `readMode` [Src/HelperFunctions/Authz/urddOwnership.js:86](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:86): reads env `URDD_IDENTITY` (default `enforce`).
3. `tokenUserId` [Src/HelperFunctions/Authz/actorGuard.js:41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:41): user id from `decodedToken`, else verifies the `accesstoken` header.
4. `callerOwnsUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147): returns `{ok}` without a query when `ownershipVerified` ([Src/HelperFunctions/Authz/urddOwnership.js:133](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133), using `getActingUrdd`) matches what the shared `actionPerformerValidator` already proved; else `urddBelongsToUser` ([Src/HelperFunctions/Authz/urddOwnership.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58)) -> `lookupUrdd` ([Src/HelperFunctions/Authz/urddOwnership.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38)), SQL S-A1.
5. Only when ownership fails: `classifyUrddForUser` ([Src/HelperFunctions/Authz/urddOwnership.js:117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:117)) -> `ownerOfUrdd` ([Src/HelperFunctions/Authz/urddOwnership.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:97), S-A2); for the caller's own stale URDD (or `warn` mode) `urddForUser` ([Src/HelperFunctions/Authz/actingUrdd.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44), S-A3) substitutes an active one.
6. `frameworkVerified` ([Src/HelperFunctions/Authz/actorGuard.js:93](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:93)): true when the shared permission stage already proved this permission for this URDD; otherwise `holdsPermission` ([Src/HelperFunctions/Authz/actorGuard.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:64), S-A4). No row: 403 `E41`.
7. **`__edareteCourseScope`** (second pre-process added by the adapter) [Src/HelperFunctions/CourseScope/courseScope.js:369](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:369), built by `makeCourseScopePreProcess` [Src/HelperFunctions/CourseScope/courseScope.js:361](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:361). Course-scope table: `subcomponents`. Sets `permission_results = null` and `permission_scope`, runs the guard, returns `{read, excludeTables}` (`read` only for GET). A guard refusal answers 403 `E41`.
8. `grantScopePart` ([Src/HelperFunctions/CourseScope/courseScope.js:127](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:127)) -> `resolveGrantScope` ([Src/HelperFunctions/CourseScope/courseScope.js:139](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:139)): runs S-S1 (or takes its rows pre-read with the caller statement, `contextRowsFor`), reduces them with `parseScopeCell` ([Src/HelperFunctions/CourseScope/courseScope.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:65)); with no explicit `course_id` scope it falls back to the courses the URDD is attached to (`courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147), env `COURSE_SCOPE_FROM_ATTACHMENT`), and for a course-scoped permission (`isCourseScopedPermission` [Src/HelperFunctions/CourseScope/courseScope.js:53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:53)) held by a teaching role (`roleForUrdd` [Src/HelperFunctions/CourseScope/courseScope.js:80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:80), S-S2; `courseGroupsForRole` [Src/HelperFunctions/Authz/courseRoleGrants.js:143](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:143)) narrows to no courses.
9. `courseScopeGuard` [Src/HelperFunctions/Authz/courseScopeGuard.js:204](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:204) (env `COURSE_SCOPE_GUARD`, default `enforce`): `scopedCourseIds` ([Src/HelperFunctions/Authz/courseScopeGuard.js:83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:83)), `excludedCourseIds`, `directlyNamedCourseIds` ([Src/HelperFunctions/Authz/courseScopeGuard.js:122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:122)) refuse a named course outside the scope; if an `id` is sent, `targetRowId` ([Src/HelperFunctions/Authz/courseScopeGuard.js:159](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:159)) and `targetTable` ([Src/HelperFunctions/Authz/courseScopeGuard.js:142](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:142)) feed `coursesForRow` ([Src/HelperFunctions/Authz/courseScopeGuard.js:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:167), S-S3) and refuse a row outside the scope. 
10. `blockEditIfSubmitted` [Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:214](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:214): for PUT/DELETE with an id, calls `subcomponentHasSubmissions` ([Src/HelperFunctions/SubcomponentBundleEdit.js:154](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:154), D-1). For DELETE it returns `null` whatever the result.
11. `subcomponentDeleteGuard` [Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:219](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:219): DELETE only; `asInt` of the id (none -> return); `requireActingUrdd` ([Src/HelperFunctions/Authz/actingUrdd.js:116](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:116) -> `resolveActingUrdd` -> `lookupUrdd`, else `urddForUser`; throws when none).
12. `subcomponentHasSubmissions` again (D-1). With marks, submissions or evaluations: `callerUserId` ([Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:179](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:179), `authenticate` if no `userId`) and `isSuperAdmin` ([Src/HelperFunctions/Authz/superAdmin.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:64), D-2); not a super admin -> `refuse` ([Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:204](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:204)), a validation error "This assessment already has student work (...)".
13. **Transaction:** `projectDB`, `START TRANSACTION`; `deactivateSubcomponentCascade` ([Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:152)): `cascadeEntries` ([Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:119](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:119) -> `tableExists` [Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:89](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:89) D-3, `columnExists` [Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:102](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:102) D-4), `scopeOf` ([Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:74](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:74)), one soft-delete `UPDATE` per entry (D-5), then the assessment itself (D-6); `COMMIT` or `ROLLBACK`; release. Returns `{cascaded: true, counts}`. `describe` is not called here.
14. `validateSubcomponentConfig`, `clearGithubWhenDisabled`, `normalizeLegacySubcomponentConfig`, `preserveSubcomponentConfig`: not POST/PUT, return `null`.
15. Query `Delete` [Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:366](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:366): returns `null` when the guard reports `cascaded`; else (no id) `UPDATE subcomponents SET status = 'inactive'` (D-7). `shimQuery` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:85](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:85)) and the scope/escaping wrappers surround it.
16. **Adapter post-process wrapper** [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349): calls `restoreEscapedValues` ([Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61)), then `pushLiveConfigAfterSave`; if it throws, `answerSscError` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56)) answers an `SSC:` code with its own status and rethrows; else `installEnvelope` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124)) hooks `res.json` so the handler result is merged into `payload` (not nested under `payload.return`), strips password keys with `stripSecrets` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111)), and re-encrypts.
17. `pushLiveConfigAfterSave` [Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:74](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:74): neither the GET nor the PUT branch applies; returns `{return: queryResolverOutput || {}, total_count, message}`. **No** socket push, notification, email or file removal on delete.

## POST /api/crud/subcomponents (not called by the web)

### Execution order

1. **`__edareteActorGuard`** (pre-process added by the adapter, runs first) [Src/HelperFunctions/Authz/actorGuard.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:101), built by `makeActorGuardPreProcess` [Src/HelperFunctions/Authz/actorGuard.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:99). Takes `(req, decryptedPayload)`. Resolves the permission with `permissionFor` ([Src/HelperFunctions/CourseScope/courseScope.js:348](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:348)) = `add_subcomponents`. If env `URDD_IDENTITY=off` it returns. Requires `actionPerformerURDD` to be digits, proves it belongs to the token user, pins it into payload, query and body, then checks the grant. Refuses through `refuse` ([Src/HelperFunctions/Authz/actorGuard.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:34)): 403 `E41`, then throws.
2. `readMode` [Src/HelperFunctions/Authz/urddOwnership.js:86](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:86): reads env `URDD_IDENTITY` (default `enforce`).
3. `tokenUserId` [Src/HelperFunctions/Authz/actorGuard.js:41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:41): user id from `decodedToken`, else verifies the `accesstoken` header.
4. `callerOwnsUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147): returns `{ok}` without a query when `ownershipVerified` ([Src/HelperFunctions/Authz/urddOwnership.js:133](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133), using `getActingUrdd`) matches what the shared `actionPerformerValidator` already proved; else `urddBelongsToUser` ([Src/HelperFunctions/Authz/urddOwnership.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58)) -> `lookupUrdd` ([Src/HelperFunctions/Authz/urddOwnership.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38)), SQL S-A1.
5. Only when ownership fails: `classifyUrddForUser` ([Src/HelperFunctions/Authz/urddOwnership.js:117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:117)) -> `ownerOfUrdd` ([Src/HelperFunctions/Authz/urddOwnership.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:97), S-A2); for the caller's own stale URDD (or `warn` mode) `urddForUser` ([Src/HelperFunctions/Authz/actingUrdd.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44), S-A3) substitutes an active one.
6. `frameworkVerified` ([Src/HelperFunctions/Authz/actorGuard.js:93](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:93)): true when the shared permission stage already proved this permission for this URDD; otherwise `holdsPermission` ([Src/HelperFunctions/Authz/actorGuard.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:64), S-A4). No row: 403 `E41`.
7. **`__edareteCourseScope`** (second pre-process added by the adapter) [Src/HelperFunctions/CourseScope/courseScope.js:369](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:369), built by `makeCourseScopePreProcess` [Src/HelperFunctions/CourseScope/courseScope.js:361](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:361). Course-scope table: `subcomponents`. Sets `permission_results = null` and `permission_scope`, runs the guard, returns `{read, excludeTables}` (`read` only for GET). A guard refusal answers 403 `E41`.
8. `grantScopePart` ([Src/HelperFunctions/CourseScope/courseScope.js:127](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:127)) -> `resolveGrantScope` ([Src/HelperFunctions/CourseScope/courseScope.js:139](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:139)): runs S-S1 (or takes its rows pre-read with the caller statement, `contextRowsFor`), reduces them with `parseScopeCell` ([Src/HelperFunctions/CourseScope/courseScope.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:65)); with no explicit `course_id` scope it falls back to the courses the URDD is attached to (`courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147), env `COURSE_SCOPE_FROM_ATTACHMENT`), and for a course-scoped permission (`isCourseScopedPermission` [Src/HelperFunctions/CourseScope/courseScope.js:53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:53)) held by a teaching role (`roleForUrdd` [Src/HelperFunctions/CourseScope/courseScope.js:80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:80), S-S2; `courseGroupsForRole` [Src/HelperFunctions/Authz/courseRoleGrants.js:143](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:143)) narrows to no courses.
9. `courseScopeGuard` [Src/HelperFunctions/Authz/courseScopeGuard.js:204](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:204) (env `COURSE_SCOPE_GUARD`, default `enforce`): `scopedCourseIds` ([Src/HelperFunctions/Authz/courseScopeGuard.js:83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:83)), `excludedCourseIds`, `directlyNamedCourseIds` ([Src/HelperFunctions/Authz/courseScopeGuard.js:122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:122)) refuse a named course outside the scope; if an `id` is sent, `targetRowId` ([Src/HelperFunctions/Authz/courseScopeGuard.js:159](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:159)) and `targetTable` ([Src/HelperFunctions/Authz/courseScopeGuard.js:142](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:142)) feed `coursesForRow` ([Src/HelperFunctions/Authz/courseScopeGuard.js:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:167), S-S3) and refuse a row outside the scope. 
10. `blockEditIfSubmitted`, `subcomponentDeleteGuard`: return `null` for POST.
11. `validateSubcomponentConfig` [Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:177](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:177): `isEmptyConfig` ([Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:118](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:118)); empty -> "Config is required ...".
12. `clearGithubWhenDisabled` [Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:161](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:161) -> `resolveGithubAssignment` ([Src/HelperFunctions/Github/githubAssignmentSwitch.js:81](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/githubAssignmentSwitch.js:81)): blanks the template repo and slug when GitHub is off.
13. `normalizeLegacySubcomponentConfig` [Src/HelperFunctions/SubcomponentLegacyConfigNormalize.js:218](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentLegacyConfigNormalize.js:218): `parseConfig`, `readConfigSettings`, `normalizeConfigSettings` (`stringList`), `rewrapConfig`; rewrites `subcomponents_config`.
14. `preserveSubcomponentConfig`: PUT only, returns.
15. Query `Add` [Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:323](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:323) with `storedWeightageSql` ([Src/HelperFunctions/Weightage/itemWeightage.js:178](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Weightage/itemWeightage.js:178)): C-1 below.
16. **Adapter post-process wrapper** [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349): calls `restoreEscapedValues` ([Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61)), then `pushLiveConfigAfterSave`; if it throws, `answerSscError` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56)) answers an `SSC:` code with its own status and rethrows; else `installEnvelope` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124)) hooks `res.json` so the handler result is merged into `payload` (not nested under `payload.return`), strips password keys with `stripSecrets` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111)), and re-encrypts.
17. `pushLiveConfigAfterSave`: no branch applies to POST; returns the query result.

## GET /api/crud/subcomponents (not called by the web)

### Execution order

1. **`__edareteActorGuard`** (pre-process added by the adapter, runs first) [Src/HelperFunctions/Authz/actorGuard.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:101), built by `makeActorGuardPreProcess` [Src/HelperFunctions/Authz/actorGuard.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:99). Takes `(req, decryptedPayload)`. Resolves the permission with `permissionFor` ([Src/HelperFunctions/CourseScope/courseScope.js:348](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:348)) = `list_subcomponents` (List) or `view_subcomponents` (View)`. If env `URDD_IDENTITY=off` it returns. Requires `actionPerformerURDD` to be digits, proves it belongs to the token user, pins it into payload, query and body, then checks the grant. Refuses through `refuse` ([Src/HelperFunctions/Authz/actorGuard.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:34)): 403 `E41`, then throws.
2. `readMode` [Src/HelperFunctions/Authz/urddOwnership.js:86](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:86): reads env `URDD_IDENTITY` (default `enforce`).
3. `tokenUserId` [Src/HelperFunctions/Authz/actorGuard.js:41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:41): user id from `decodedToken`, else verifies the `accesstoken` header.
4. `callerOwnsUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147): returns `{ok}` without a query when `ownershipVerified` ([Src/HelperFunctions/Authz/urddOwnership.js:133](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133), using `getActingUrdd`) matches what the shared `actionPerformerValidator` already proved; else `urddBelongsToUser` ([Src/HelperFunctions/Authz/urddOwnership.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58)) -> `lookupUrdd` ([Src/HelperFunctions/Authz/urddOwnership.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38)), SQL S-A1.
5. Only when ownership fails: `classifyUrddForUser` ([Src/HelperFunctions/Authz/urddOwnership.js:117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:117)) -> `ownerOfUrdd` ([Src/HelperFunctions/Authz/urddOwnership.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:97), S-A2); for the caller's own stale URDD (or `warn` mode) `urddForUser` ([Src/HelperFunctions/Authz/actingUrdd.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44), S-A3) substitutes an active one.
6. `frameworkVerified` ([Src/HelperFunctions/Authz/actorGuard.js:93](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:93)): true when the shared permission stage already proved this permission for this URDD; otherwise `holdsPermission` ([Src/HelperFunctions/Authz/actorGuard.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:64), S-A4). No row: 403 `E41`.
7. **`__edareteCourseScope`** (second pre-process added by the adapter) [Src/HelperFunctions/CourseScope/courseScope.js:369](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:369), built by `makeCourseScopePreProcess` [Src/HelperFunctions/CourseScope/courseScope.js:361](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:361). Course-scope table: `subcomponents`. Sets `permission_results = null` and `permission_scope`, runs the guard, returns `{read, excludeTables}` (`read` only for GET). A guard refusal answers 403 `E41`.
8. `grantScopePart` ([Src/HelperFunctions/CourseScope/courseScope.js:127](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:127)) -> `resolveGrantScope` ([Src/HelperFunctions/CourseScope/courseScope.js:139](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:139)): runs S-S1 (or takes its rows pre-read with the caller statement, `contextRowsFor`), reduces them with `parseScopeCell` ([Src/HelperFunctions/CourseScope/courseScope.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:65)); with no explicit `course_id` scope it falls back to the courses the URDD is attached to (`courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147), env `COURSE_SCOPE_FROM_ATTACHMENT`), and for a course-scoped permission (`isCourseScopedPermission` [Src/HelperFunctions/CourseScope/courseScope.js:53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:53)) held by a teaching role (`roleForUrdd` [Src/HelperFunctions/CourseScope/courseScope.js:80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:80), S-S2; `courseGroupsForRole` [Src/HelperFunctions/Authz/courseRoleGrants.js:143](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:143)) narrows to no courses.
9. `courseScopeGuard` [Src/HelperFunctions/Authz/courseScopeGuard.js:204](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:204) (env `COURSE_SCOPE_GUARD`, default `enforce`): `scopedCourseIds` ([Src/HelperFunctions/Authz/courseScopeGuard.js:83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:83)), `excludedCourseIds`, `directlyNamedCourseIds` ([Src/HelperFunctions/Authz/courseScopeGuard.js:122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:122)) refuse a named course outside the scope; if an `id` is sent, `targetRowId` ([Src/HelperFunctions/Authz/courseScopeGuard.js:159](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:159)) and `targetTable` ([Src/HelperFunctions/Authz/courseScopeGuard.js:142](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:142)) feed `coursesForRow` ([Src/HelperFunctions/Authz/courseScopeGuard.js:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:167), S-S3) and refuse a row outside the scope. 
10. All six object hooks return `null` for GET.
11. Query `List` ([Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:355](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:355)) or `View` ([Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:361](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:361)): appends `studentCallerFilterSql` ([Src/HelperFunctions/Authz/subcomponentVisibility.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/subcomponentVisibility.js:99): `safeUrdd`, `visibleToSql`) and `practiceFor` ([Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:14](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:14) -> `isStudentUrdd` [Src/HelperFunctions/Authz/subcomponentVisibility.js:135](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/subcomponentVisibility.js:135) G-3; for students `practiceReaderSql` [Src/HelperFunctions/Practice/practiceItem.js:171](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Practice/practiceItem.js:171)). `weightageOutSql` formats the weightage. The scope wrapper then appends the course filter for scoped callers (`applyScopeToQuery` [Src/HelperFunctions/CourseScope/courseScope.js:326](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:326)), and the shared resolver adds permission filters and pagination.
12. **Adapter post-process wrapper** [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349): calls `restoreEscapedValues` ([Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61)), then `pushLiveConfigAfterSave`; if it throws, `answerSscError` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56)) answers an `SSC:` code with its own status and rethrows; else `installEnvelope` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124)) hooks `res.json` so the handler result is merged into `payload` (not nested under `payload.return`), strips password keys with `stripSecrets` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111)), and re-encrypts.
13. `pushLiveConfigAfterSave`: for a student caller (`isStudentUrdd`, G-3) removes the visibility list with `stripVisibleTo` ([Src/HelperFunctions/Authz/subcomponentVisibility.js:150](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/subcomponentVisibility.js:150)).

## PUT /api/crud/subcomponents (not called by the web)

### Execution order

1. **`__edareteActorGuard`** (pre-process added by the adapter, runs first) [Src/HelperFunctions/Authz/actorGuard.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:101), built by `makeActorGuardPreProcess` [Src/HelperFunctions/Authz/actorGuard.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:99). Takes `(req, decryptedPayload)`. Resolves the permission with `permissionFor` ([Src/HelperFunctions/CourseScope/courseScope.js:348](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:348)) = `update_subcomponents`. If env `URDD_IDENTITY=off` it returns. Requires `actionPerformerURDD` to be digits, proves it belongs to the token user, pins it into payload, query and body, then checks the grant. Refuses through `refuse` ([Src/HelperFunctions/Authz/actorGuard.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:34)): 403 `E41`, then throws.
2. `readMode` [Src/HelperFunctions/Authz/urddOwnership.js:86](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:86): reads env `URDD_IDENTITY` (default `enforce`).
3. `tokenUserId` [Src/HelperFunctions/Authz/actorGuard.js:41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:41): user id from `decodedToken`, else verifies the `accesstoken` header.
4. `callerOwnsUrdd` [Src/HelperFunctions/Authz/urddOwnership.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:147): returns `{ok}` without a query when `ownershipVerified` ([Src/HelperFunctions/Authz/urddOwnership.js:133](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:133), using `getActingUrdd`) matches what the shared `actionPerformerValidator` already proved; else `urddBelongsToUser` ([Src/HelperFunctions/Authz/urddOwnership.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58)) -> `lookupUrdd` ([Src/HelperFunctions/Authz/urddOwnership.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:38)), SQL S-A1.
5. Only when ownership fails: `classifyUrddForUser` ([Src/HelperFunctions/Authz/urddOwnership.js:117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:117)) -> `ownerOfUrdd` ([Src/HelperFunctions/Authz/urddOwnership.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:97), S-A2); for the caller's own stale URDD (or `warn` mode) `urddForUser` ([Src/HelperFunctions/Authz/actingUrdd.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:44), S-A3) substitutes an active one.
6. `frameworkVerified` ([Src/HelperFunctions/Authz/actorGuard.js:93](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:93)): true when the shared permission stage already proved this permission for this URDD; otherwise `holdsPermission` ([Src/HelperFunctions/Authz/actorGuard.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:64), S-A4). No row: 403 `E41`.
7. **`__edareteCourseScope`** (second pre-process added by the adapter) [Src/HelperFunctions/CourseScope/courseScope.js:369](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:369), built by `makeCourseScopePreProcess` [Src/HelperFunctions/CourseScope/courseScope.js:361](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:361). Course-scope table: `subcomponents`. Sets `permission_results = null` and `permission_scope`, runs the guard, returns `{read, excludeTables}` (`read` only for GET). A guard refusal answers 403 `E41`.
8. `grantScopePart` ([Src/HelperFunctions/CourseScope/courseScope.js:127](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:127)) -> `resolveGrantScope` ([Src/HelperFunctions/CourseScope/courseScope.js:139](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:139)): runs S-S1 (or takes its rows pre-read with the caller statement, `contextRowsFor`), reduces them with `parseScopeCell` ([Src/HelperFunctions/CourseScope/courseScope.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:65)); with no explicit `course_id` scope it falls back to the courses the URDD is attached to (`courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147), env `COURSE_SCOPE_FROM_ATTACHMENT`), and for a course-scoped permission (`isCourseScopedPermission` [Src/HelperFunctions/CourseScope/courseScope.js:53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:53)) held by a teaching role (`roleForUrdd` [Src/HelperFunctions/CourseScope/courseScope.js:80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:80), S-S2; `courseGroupsForRole` [Src/HelperFunctions/Authz/courseRoleGrants.js:143](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:143)) narrows to no courses.
9. `courseScopeGuard` [Src/HelperFunctions/Authz/courseScopeGuard.js:204](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:204) (env `COURSE_SCOPE_GUARD`, default `enforce`): `scopedCourseIds` ([Src/HelperFunctions/Authz/courseScopeGuard.js:83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:83)), `excludedCourseIds`, `directlyNamedCourseIds` ([Src/HelperFunctions/Authz/courseScopeGuard.js:122](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:122)) refuse a named course outside the scope; if an `id` is sent, `targetRowId` ([Src/HelperFunctions/Authz/courseScopeGuard.js:159](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:159)) and `targetTable` ([Src/HelperFunctions/Authz/courseScopeGuard.js:142](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:142)) feed `coursesForRow` ([Src/HelperFunctions/Authz/courseScopeGuard.js:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseScopeGuard.js:167), S-S3) and refuse a row outside the scope. 
10. `blockEditIfSubmitted`: `subcomponentHasSubmissions` (D-1); with student work reads the stored row (U-1) and refuses a changed `component_id` or `total_marks` (`FROZEN_AFTER_SUBMISSION` [Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:207](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:207), `sameMark` [Src/HelperFunctions/Marks/markValue.js:77](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marks/markValue.js:77)).
11. `subcomponentDeleteGuard`: returns. `validateSubcomponentConfig`, `clearGithubWhenDisabled`, `normalizeLegacySubcomponentConfig`: as for POST.
12. `preserveSubcomponentConfig` [Src/HelperFunctions/SubcomponentConfigPreserve.js:153](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentConfigPreserve.js:153): reads the stored config (U-2), `parseConfig`, `readConfigSettings`, `keepServerOwnedKeys` ([Src/HelperFunctions/SubcomponentConfigPreserve.js:131](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentConfigPreserve.js:131)), `carryForwardUnknownKeys` ([Src/HelperFunctions/SubcomponentConfigPreserve.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentConfigPreserve.js:101)), `rewrapConfig`; keys the form did not send are carried forward.
13. Query `Update` [Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:326](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:326): U-3.
14. **Adapter post-process wrapper** [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349): calls `restoreEscapedValues` ([Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61)), then `pushLiveConfigAfterSave`; if it throws, `answerSscError` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56)) answers an `SSC:` code with its own status and rethrows; else `installEnvelope` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124)) hooks `res.json` so the handler result is merged into `payload` (not nested under `payload.return`), strips password keys with `stripSecrets` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111)), and re-encrypts.
15. `pushLiveConfigAfterSave` -> `syncExtensionBonus` [Src/HelperFunctions/Lifelines/extensionBonus.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Lifelines/extensionBonus.js:56), never throws: `mutateLedger` ([Src/HelperFunctions/Lifelines/lifelineStore.js:404](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Lifelines/lifelineStore.js:404): transaction, U-4 lock, `readLedger` rules, `isFlagOn`, `extensionAmountOf`, U-5 write) with `addBonus` when the "Extended" box is newly ticked; then `logLabActivity` ([Src/HelperFunctions/LabActivityLog.js:57](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/LabActivityLog.js:57), U-6, plus a websocket push to room `host-<id>`).
16. `broadcastSubcomponentConfig` [Src/HelperFunctions/LiveConfigBroadcast.js:107](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/LiveConfigBroadcast.js:107): `configService.getSubcomponentConfig` ([Src/Sockets/Controllers/Services/configService.js:145](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Sockets/Controllers/Services/configService.js:145), U-7), `getSocketService("lab"/"quiz")`, updates cached room config, `fetchSockets`, `emitConfigToSocket` ([Src/HelperFunctions/LiveConfigBroadcast.js:79](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/LiveConfigBroadcast.js:79) -> `effectiveConfigFor`) emits `subcomponent-config-updated` to connected students, `emitRoomStatusToHost`. `stableJson` skips unchanged saves.

## SQL

### S-A1 to S-A4: actor guard

[Src/HelperFunctions/Authz/urddOwnership.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:40), run by `lookupUrdd`, when ownership was not already proved. Bound: `urdd`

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
[Src/HelperFunctions/Authz/urddOwnership.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:99), run by `ownerOfUrdd`, only when ownership failed. Bound: `urdd`

```sql
SELECT user_id AS userId, status
       FROM user_roles_designations_department
      WHERE user_role_designation_department_id = ?
      LIMIT 1
```
[Src/HelperFunctions/Authz/actingUrdd.js:47](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:47), run by `urddForUser`, only to substitute a stale URDD. Bound: `userId`

```sql
SELECT user_role_designation_department_id AS urdd
       FROM user_roles_designations_department
      WHERE user_id = ?
        AND status != 'inactive'
      ORDER BY user_role_designation_department_id
      LIMIT 1
```
[Src/HelperFunctions/Authz/actorGuard.js:55](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actorGuard.js:55), run by `holdsPermission`, when the framework has not recorded the permission. Bound: `urdd`, permission names (`IN (?)`)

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
### S-S1 to S-S3: course scope

[Src/HelperFunctions/CourseScope/courseScope.js:110](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:110), run by `resolveGrantScope` (or the pipeline's combined caller statement). Bound: `urdd`, permission names, `urdd`, `urdd`. `${SCOPE_ROWS_SQL}` and `${ASSIGNED_ROWS_SQL}` are the two fragments below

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
[Src/HelperFunctions/Authz/staffCourses.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:66), run by fragment of S-S1 and others. Bound: `urdd`

```sql
SELECT 'scope' AS kind, included_id, NULL AS course_id
       FROM user_role_designation_permissions
      WHERE user_role_designation_department_id = ?
        AND status != 'inactive'
        AND included_id IS NOT NULL
```
[Src/HelperFunctions/Authz/staffCourses.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:73), run by fragment of S-S1 and others. Bound: `urdd`

```sql
SELECT 'assigned' AS kind, NULL AS included_id, ra.scope_id AS course_id
       FROM role_assignments ra
       JOIN courses c ON c.course_id = ra.scope_id
      WHERE ra.urdd_id = ?
        AND ra.scope_type = 'course'
        AND ra.status != 'inactive'
        AND c.status = 'active'
```
[Src/HelperFunctions/CourseScope/courseScope.js:82](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseScope/courseScope.js:82), run by `roleForUrdd`, only when no course scope was found for a course-scoped permission. Bound: `urdd`

```sql
SELECT r.role_name
       FROM user_roles_designations_department ur
       JOIN roles_designations_department rdd
         ON rdd.role_designation_department_id = ur.role_designation_department_id
       JOIN roles r ON r.role_id = rdd.role_id
      WHERE ur.user_role_designation_department_id = ?
      LIMIT 1
```
[Src/HelperFunctions/Authz/courseResolution.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseResolution.js:48), run by `coursesForRow`, only when the request carries `id` and the scope is limited or has exclusions. Bound: the row id

```sql
SELECT cc.course_id
            FROM subcomponents sc
            JOIN classcomponent cc ON cc.component_id = sc.component_id
           WHERE sc.sub_component_id = ?
```
### DELETE

[Src/HelperFunctions/SubcomponentBundleEdit.js:156](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:156), run by D-1 `subcomponentHasSubmissions` (DELETE twice, PUT once). Bound: id, id, id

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
[Src/HelperFunctions/Authz/actingUrdd.js:47](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/actingUrdd.js:47), run by `resolveActingUrdd` fallback, when the declared URDD does not resolve. Bound: `userId`

```sql
SELECT user_role_designation_department_id AS urdd
       FROM user_roles_designations_department
      WHERE user_id = ?
        AND status != 'inactive'
      ORDER BY user_role_designation_department_id
      LIMIT 1
```
[Src/HelperFunctions/Authz/superAdmin.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:31), run by D-2 `isSuperAdmin`, only when there is student work. Bound: `'super_admin_access'`, `urdd`, `userId`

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
[Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:92](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:92), run by D-3 `tableExists`. Bound: table name

```sql
SELECT 1 AS present FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = ? LIMIT 1
```
[Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:106](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:106), run by D-4 `columnExists`. Bound: table, column

```sql
SELECT 1 AS present FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ? LIMIT 1
```
[Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:243](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:243), run by `subcomponentDeleteGuard`. Bound: none

```sql
START TRANSACTION
```
[Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:160](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:160), run by D-5, once per cascade entry (`from`, `where`, `set` come from the entry list below). Bound: `actorUrdd` (audited entries only), `subId`

```sql
UPDATE ${from} SET ${set} WHERE ${where} AND t.status != 'inactive'
```
[Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:39](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:39), run by D-5 entry list. Bound: none. Source template, verbatim:

```sql
const CASCADE = [
  { key: "questionEvaluations", label: "question evaluation", table: "questionevaluations", via: "question", audit: true },
  { key: "questionSolutions", label: "question solution", table: "questionssolution", via: "question", audit: true },
  { key: "questionClos", label: "question CLO link", table: "question_clos", via: "question", audit: true },
  // A file a student handed in is tied to its submission by a dynamic_attachments row
  // (Uploading/fileLinks.js). studentsubmissionattachment, which this entry used to name, was
  // never written and is dropped by migration 20261113_2. `needsTable`: dynamic_attachments comes
  // from a framework migration that is not confirmed on every server, and a missing table here
  // would make EVERY assessment delete fail, so the entry is skipped where the table is absent.
  { key: "submissionFiles", label: "submitted file", table: "dynamic_attachments", via: "submissionFile", audit: true, needsTable: true },
  { key: "submissions", label: "submission", table: "studentsubmissions", via: "direct", audit: true },
  { key: "marks", label: "mark", table: "subcomponentmarks", via: "direct", audit: true },
  { key: "attendance", label: "attendance row", table: "lecturesattendance", via: "direct", audit: true },
  { key: "leaderboardEntries", label: "leaderboard entry", table: "courseleaderboardsubcomponents", via: "direct", audit: true },
  // A lecture's own legacy rows only. Since migration 20261117_1 a lecturetopics row WITH a
  // course_code is a topic of the course code, shared by every lecture and every term, and may
  // still carry the legacy sub_component_id of the lecture it started on: deleting that lecture
  // must not delete the topic. `onlyWhere` is added where the column exists (`whenColumn`), so
  // a server without the migration deletes as it always did.
  { key: "lectureTopics", label: "lecture topic", table: "lecturetopics", via: "direct", audit: true, onlyWhere: "t.course_code IS NULL", whenColumn: "course_code" },
  // A lecture's links to the course code's topics (migration 20261117_1). The topics stay: they
  // belong to the course code, not to the lecture. `needsTable` until every server has the table.
  { key: "lectureTopicLinks", label: "topic link", table: "lecture_topic_links", via: "direct", audit: true, needsTable: true },
  { key: "chatMessages", label: "chat message", table: "chat", via: "direct", audit: true },
  { key: "codeSaves", label: "saved code snapshot", table: "studentquestioncodesavelog", via: "direct", audit: false },
  { key: "questions", label: "question", table: "questions", via: "direct", audit: true },
];
```
[Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:74](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:74), run by D-5 `from` / `where` builder. Bound: none. Source template, verbatim:

```sql
function scopeOf(entry, alias = "t") {
  if (entry.via === "question") {
    return {
      from: `${entry.table} ${alias} JOIN questions q ON q.question_id = ${alias}.question_id`,
      where: `q.sub_component_id = ?`,
    };
  }
  if (entry.via === "submissionFile") {
    return { from: SUBMISSION_LINKS_OF_ITEM.from(alias), where: SUBMISSION_LINKS_OF_ITEM.where };
  }
  const only = entry.onlyWhere && entry.columnPresent ? ` AND ${entry.onlyWhere}` : "";
  return { from: `${entry.table} ${alias}`, where: `${alias}.sub_component_id = ?${only}` };
}
```
[Src/HelperFunctions/Uploading/fileLinks.js:262](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/fileLinks.js:262), run by fragment for submitted files. Bound: none. Source template, verbatim:

```sql
const SUBMISSION_LINKS_OF_ITEM = Object.freeze({
  from: (alias) =>
    `dynamic_attachments ${alias} JOIN studentsubmissions s ON s.student_submission_id = ${alias}.primary_key AND ${alias}.table_name = '${SUBMISSION_TABLE}'`,
  where: "s.sub_component_id = ?",
});

/**
```
[Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:168](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:168), run by D-6 `deactivateSubcomponentCascade`. Bound: `actorUrdd`, `subId`

```sql
UPDATE subcomponents SET status = 'inactive', updated_by = ?
      WHERE sub_component_id = ? AND status != 'inactive'
```
[Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:247](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:247), run by `subcomponentDeleteGuard`, on success. Bound: none

```sql
COMMIT
```
[Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:249](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:249), run by `subcomponentDeleteGuard`, on error. Bound: none

```sql
ROLLBACK
```
[Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:370](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:370), run by D-7 `Delete` query, only when the cascade did not run. Bound: `{{id}}`

```sql
UPDATE subcomponents SET status = 'inactive' WHERE sub_component_id = {{id}}
```
### POST

[Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:324](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:324), run by C-1 `Add`. `storedWeightageSql(x)` expands to `COALESCE(NULLIF(TRIM(x), ''), -1)`. Bound: the `{{...}}` payload fields

```sql
INSERT INTO subcomponents (component_id, sub_component_num, text, date, start_time, end_time, total_marks, weightage, is_public, config, github_assignment_slug, github_template_repo_url, github_classroom_id, github_classroom_org, github_invitation_url, github_allowed_paths, github_code_layout, created_by, updated_by) VALUES ({{subcomponents_componentId}}, {{subcomponents_subComponentNum}}, {{subcomponents_text}}, {{subcomponents_date}}, {{subcomponents_startTime}}, {{subcomponents_endTime}}, NULLIF({{subcomponents_totalMarks}}, ''), 
```
### GET

[Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:356](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:356), run by G-1 `List` (the string then has the two fragments below, the scope filter, permission filters and paging appended). Bound: `{{...}}` none in the base text

```sql
SELECT COUNT(*) OVER () AS table_count, subcomponents.sub_component_id as subcomponents_id, subcomponents.sub_component_id as id, subcomponents.sub_component_id as subcomponents_subComponentId,subcomponents.component_id as subcomponents_componentId, NULLIF(TRIM(classcomponent.component_name), '') AS subcomponents_componentName, NULLIF(TRIM(courses.course_code), '') AS subcomponents_courseCode, subcomponents.sub_component_num as subcomponents_subComponentNum,subcomponents.text as subcomponents_text,subcomponents.date as subcomponents_date,subcomponents.start_time as subcomponents_startTime,subcomponents.end_time as subcomponents_endTime,subcomponents.total_marks as subcomponents_totalMarks,
```
[Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:362](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:362), run by G-2 `View`. Bound: `{{id}}`

```sql
SELECT subcomponents.sub_component_id as subcomponents_id, subcomponents.sub_component_id as id, subcomponents.sub_component_id as subcomponents_subComponentId,subcomponents.component_id as subcomponents_componentId,subcomponents.sub_component_num as subcomponents_subComponentNum,subcomponents.text as subcomponents_text,subcomponents.date as subcomponents_date,subcomponents.start_time as subcomponents_startTime,subcomponents.end_time as subcomponents_endTime,subcomponents.total_marks as subcomponents_totalMarks,
```
[Src/HelperFunctions/Authz/subcomponentVisibility.js:102](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/subcomponentVisibility.js:102), run by fragment `studentCallerFilterSql`. Bound: URDD digits, interpolated

```sql
 AND (NOT EXISTS (SELECT 1 FROM students s_vis WHERE s_vis.urdd_id = ${urdd}) OR ${visibleToSql(configCol, urdd)}) 
```
[Src/HelperFunctions/Authz/subcomponentVisibility.js:83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/subcomponentVisibility.js:83), run by fragment `visibleToSql` (`KEY` is the visibility-list config key). Bound: URDD. Source template, verbatim:

```sql
function visibleToSql(configCol, urddSql) {
  const list = `(CASE WHEN JSON_VALID(${configCol}) THEN COALESCE(JSON_EXTRACT(${configCol}, '$.${KEY}'), JSON_EXTRACT(${configCol}, '$[0].${KEY}')) END)`;
  return `(${list} IS NULL OR JSON_LENGTH(${list}) = 0 OR JSON_CONTAINS(${list}, JSON_QUOTE(CAST(${urddSql} AS CHAR))))`;
}
```
[Src/HelperFunctions/Practice/practiceItem.js:171](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Practice/practiceItem.js:171), run by fragment, students only. Bound: caller URDD, interpolated. Source template, verbatim:

```sql
function practiceReaderSql(callerUrdd, configCol = "config", createdByCol = "created_by", isPublicCol = "is_public") {
  const urdd = vis.safeUrdd(callerUrdd);
  const tagged = `(JSON_VALID(${configCol}) AND JSON_EXTRACT(${configCol}, '$.practice') IS NOT NULL)`;
  if (!urdd) return ` AND NOT ${tagged}`;
  return ` AND (NOT ${tagged} OR ${createdByCol} = ${sqlLiteralNumber(urdd)} OR ${isPublicCol} = 1)`;
}
```
[Src/HelperFunctions/Authz/subcomponentVisibility.js:139](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/subcomponentVisibility.js:139), run by G-3 `isStudentUrdd`. Bound: URDD

```sql
SELECT 1 FROM students WHERE urdd_id = ? LIMIT 1
```
### PUT

[Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:245](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:245), run by U-1 `blockEditIfSubmitted`, when there is student work. Bound: id

```sql
SELECT component_id, total_marks, weightage FROM subcomponents
      WHERE sub_component_id = ? LIMIT 1
```
[Src/HelperFunctions/SubcomponentConfigPreserve.js:189](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentConfigPreserve.js:189), run by U-2 `preserveSubcomponentConfig`. Bound: id

```sql
SELECT config FROM subcomponents WHERE sub_component_id = ?
```
[Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:327](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:327), run by U-3 `Update`. Bound: the `{{...}}` payload fields and `{{id}}`

```sql
UPDATE subcomponents SET component_id = {{subcomponents_componentId}}, sub_component_num = {{subcomponents_subComponentNum}}, text = {{subcomponents_text}}, date = {{subcomponents_date}}, start_time = {{subcomponents_startTime}}, end_time = {{subcomponents_endTime}}, total_marks = NULLIF({{subcomponents_totalMarks}}, ''), weightage = 
```
[Src/HelperFunctions/Lifelines/lifelineStore.js:410](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Lifelines/lifelineStore.js:410), run by `mutateLedger`. Bound: none

```sql
START TRANSACTION
```
[Src/HelperFunctions/Lifelines/lifelineStore.js:413](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Lifelines/lifelineStore.js:413), run by U-4 `mutateLedger`. Bound: id

```sql
SELECT config FROM subcomponents
        WHERE sub_component_id = ? AND status != 'inactive'
        FOR UPDATE
```
[Src/HelperFunctions/Lifelines/lifelineStore.js:448](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Lifelines/lifelineStore.js:448), run by U-5, only when a lifeline round is granted or re-armed. Bound: JSON, id

```sql
UPDATE subcomponents SET config = ? WHERE sub_component_id = ?
```
[Src/HelperFunctions/Lifelines/lifelineStore.js:454](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Lifelines/lifelineStore.js:454), run by `mutateLedger` (it issues `ROLLBACK` instead when nothing changes or on error). Bound: none

```sql
COMMIT
```
[Src/HelperFunctions/LabActivityLog.js:107](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/LabActivityLog.js:107), run by U-6 `logLabActivity`, when a round is granted. Bound: `urdd`, id, description, `urdd`, `urdd`

```sql
INSERT INTO socket_activity_log (urdd_id, sub_component_id, activity_description, created_by, updated_by)
       VALUES (?, ?, ?, ?, ?)
```
[Src/Sockets/Controllers/Services/configService.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Sockets/Controllers/Services/configService.js:147), run by U-7 `getSubcomponentConfig`. Bound: id

```sql
SELECT config FROM subcomponents WHERE sub_component_id = ? AND status != 'inactive'
```
**Tables read:** role/permission tables, `role_assignments`, `subcomponents`, `classcomponent`, `courses`, `plannedcourses`, `semesters`, `programs`, `students`, `subcomponentmarks`, `studentsubmissions`, `questionevaluations`, `questions`, `information_schema`. **Written (DELETE):** `questionevaluations`, `questionssolution`, `question_clos`, `dynamic_attachments`, `studentsubmissions`, `subcomponentmarks`, `lecturesattendance`, `courseleaderboardsubcomponents`, `lecturetopics`, `lecture_topic_links`, `chat`, `studentquestioncodesavelog`, `questions`, `subcomponents` (all set `status = 'inactive'`). **POST/PUT:** `subcomponents`, `socket_activity_log`.

## Response, refusals, mismatches

DELETE: the post-process result (`return` is the query output, here empty, `message: "Success"`). Refusals: 403 `E41` (actor guard, course scope); the delete guard's "student work" error is thrown from a pre-process with `isValidation` (its HTTP status comes from the shared error path; not verified).

Mismatches:
- The button shows on `update_subcomponents` or any non-assistant, while the server requires `delete_subcomponents`.
- The dialog says the assessment and its marks "go for good", but rows are only set inactive; with marks present only a super admin can delete.
- By reading, a DELETE of an id that does not exist or is already inactive still answers success.

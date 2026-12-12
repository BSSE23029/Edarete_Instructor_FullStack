# POST /api/uploads/start

Step 1 of an upload: returns where to PUT one new file, plus a signed ticket. Called (edarete mode) from the Student work screen. POST only.

The shared 19-stage middleware runs around these steps: [request lifecycle](../00-request-lifecycle.md). Backend references are `Edarete_Node-trace` at `b8306b5e`. This is static reading: nothing was run.

## Web side

Screen `StudentWorkScreen` picker ([StudentWorkScreen.js:107](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:107), hook [usePhotoPicker.js:12](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/forms/usePhotoPicker.js:12)) -> `uploadWorkPhoto` ([index.js:306](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:306)). With `env.SEALED` (edarete mode) it calls `uploadToStorage` ([index.js:324](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:324)): start -> `putFile` ([client.js:281](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:281)) -> complete. Otherwise (`own` mode) `upload` ([client.js:259](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:259)) -> `saveWork`.

`callApi({path: PATHS.uploadStart, method: "POST", body: {kind: "lecture", name, contentType: file.type, size, courseId}})` ([index.js:326](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:326)). `send` adds `actionPerformerURDD`. Read: `uploadUrl, headers, attachmentId, uploadTicket`. Then `putFile` PUTs the bytes straight to `uploadUrl` with exactly those headers, no token.

## API object

`UploadsStart_object` [Src/Apis/ProjectSpecificApis/Uploading/UploadsStart.js:22](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Uploading/UploadsStart.js:22). Parameters on, pagination off, platform and access-token encryption, token verified. `permission: null` (deliberate, checked in the handler), `courseScope: false`. Parameters [Src/Apis/ProjectSpecificApis/Uploading/UploadsStart.js:36](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Uploading/UploadsStart.js:36), all `req.body`: `actionPerformerURDD` number; `kind`, `name` string required; `contentType` string; `size` number required; `courseId`, `subComponentId` number. No validation lists. `replace` is read by the handler but not declared.

## Execution order

1. Pre-process functions: none. No permission, so no adapter actor guard or course scope; empty `queryPayload`.
2. **Adapter post-process wrapper** [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349): calls `restoreEscapedValues` ([Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61)), then `startUpload`; if it throws, `answerSscError` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56)) answers an `SSC:` code with its own status and rethrows; else `installEnvelope` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124)) hooks `res.json` so the handler result is merged into `payload` (not nested under `payload.return`), strips password keys with `stripSecrets` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111)), and re-encrypts.
3. `startUpload` [Src/HelperFunctions/Uploading/uploadFlow.js:165](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadFlow.js:165): takes `(req, decryptedPayload)`; returns `{return: {...}}` or `fail(message)` (`return.error`). Its catch maps errors with `storageError` ([Src/HelperFunctions/Uploading/uploadFlow.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadFlow.js:152)), else "Could not start the upload.".
4. `verifiedActor` [Src/HelperFunctions/Uploading/uploadFlow.js:142](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadFlow.js:142): URDD from payload then query; `positiveId` ([Src/HelperFunctions/Uploading/fileCourse.js:104](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/fileCourse.js:104)); `tokenUserId` ([Src/HelperFunctions/Uploading/uploadFlow.js:123](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadFlow.js:123)); `urddBelongsToUser` ([Src/HelperFunctions/Authz/urddOwnership.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58) -> `lookupUrdd`, U-1). Returns `{urdd}` or `{error}`.
5. `kindRule` ([Src/HelperFunctions/Uploading/uploadKinds.js:63](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadKinds.js:63)) then `checkUpload` ([Src/HelperFunctions/Uploading/uploadKinds.js:105](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadKinds.js:105): `extensionOf`, `TYPES`, `typeText`, `mismatchText`, `tooBigText`, `storedType`). A kind with `browser: false` (`document`) -> "can't be uploaded from the browser". `lecture`: 100 MB; pdf, ppt, pptx, doc, docx, zip, png, jpg, jpeg, mp4, md, txt; atom `update_subcomponents`.
6. **Staff kinds (`lecture` = what the web sends, `book`):** `coerceCourseId` ([Src/HelperFunctions/Authz/courseReadAccess.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseReadAccess.js:50)); `runsCourse` ([Src/HelperFunctions/TeachingHome/teachingAccess.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingAccess.js:32)) -> `courseIdsForUrdd` ([Src/HelperFunctions/Authz/staffCourses.js:153](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:153)), `isSuperAdmin` ([Src/HelperFunctions/Authz/superAdmin.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:64)); then `urddHoldsAll` ([Src/HelperFunctions/Authz/permissions.js:82](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/permissions.js:82)) -> `urddPermissions` ([Src/HelperFunctions/Authz/permissions.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/permissions.js:44), U-2). Failures: "Name the course the file is for.", "You don't run this course.", "You don't have permission to upload this kind of file.".
7. **`submission` kind (students; the web never sends it):** `submissionContext` ([Src/HelperFunctions/Uploading/submissionFiles.js:46](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/submissionFiles.js:46)): `loadItem` ([Src/HelperFunctions/Integrations/Classroom/classroomItem.js:14](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Integrations/Classroom/classroomItem.js:14), U-3), `enrollmentForStudent` ([Src/HelperFunctions/Authz/studentEnrollment.js:87](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/studentEnrollment.js:87), U-4), `checkSubcomponentVisible` ([Src/HelperFunctions/Authz/subcomponentVisibility.js:106](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/subcomponentVisibility.js:106), U-5, fails open), not-started read (U-6), `lateWindowOf` ([Src/HelperFunctions/Github/collaboratorAccess.js:114](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/collaboratorAccess.js:114), U-7), lock read (U-8), `regNumOf` ([Src/HelperFunctions/Uploading/submissionFiles.js:37](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/submissionFiles.js:37), U-9).
8. **`notebook` kind (the web never sends it):** `uploadContext` ([Src/HelperFunctions/Notebook/notebookSources.js:83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Notebook/notebookSources.js:83)) -> `ownChat` ([Src/HelperFunctions/Notebook/notebookFlow.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Notebook/notebookFlow.js:130)) with the chat store, role and settings reads. Those chat-store queries were not traced.
9. `duplicateDecision` ([Src/HelperFunctions/Uploading/uploadFlow.js:72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadFlow.js:72)): only for `lecture` with a `subComponentId` (the web sends none, so it returns null). Else `readCourseIntegration` ([Src/HelperFunctions/Integrations/Classroom/classroomLinks.js:134](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Integrations/Classroom/classroomLinks.js:134), U-10), `readDuplicates` ([Src/HelperFunctions/Integrations/Drive/driveSharing.js:45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Integrations/Drive/driveSharing.js:45)), `sameNameFile` ([Src/HelperFunctions/Uploading/sameNameFile.js:20](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/sameNameFile.js:20), U-11, `storageOfLink`), and for `replace`: `openReplace` ([Src/HelperFunctions/Uploading/driveStorage.js:110](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/driveStorage.js:110)) or `blobStorage` write link with `versionedName`.
10. `usesDrive` ([Src/HelperFunctions/Integrations/Drive/driveCourse.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Integrations/Drive/driveCourse.js:95)): `driveConfig`, `readCourseDrive` ([Src/HelperFunctions/Integrations/Drive/driveCourse.js:71](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Integrations/Drive/driveCourse.js:71) -> `readCourseIntegration`, U-10, `normalise`), `storageOf` ([Src/HelperFunctions/Integrations/Drive/driveCourse.js:76](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Integrations/Drive/driveCourse.js:76)). If not Drive and `blobStorage.isConfigured` ([Src/HelperFunctions/Uploading/blobStorage.js:78](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/blobStorage.js:78)) is false -> "File storage isn't set up yet.".
11. **Side effect:** `INSERT INTO attachments` (U-12). No id -> throws.
12. **Drive path:** `ensureCourseFolders` ([Src/HelperFunctions/Integrations/Drive/driveFolders.js:88](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Integrations/Drive/driveFolders.js:88)) when the materials folder is not stored: `driveConfig`, `courseRow` ([Src/HelperFunctions/Integrations/Drive/driveFolders.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Integrations/Drive/driveFolders.js:48): `campusesEnabled` [Src/HelperFunctions/Campuses/campuses.js:52](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Campuses/campuses.js:52) U-13, then U-14), `courseLevels`, `ensureFolder` ([Src/HelperFunctions/Integrations/Drive/driveFolders.js:60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Integrations/Drive/driveFolders.js:60): Google Drive `findFolders` / `createFolder` under `withNamedLock` [Src/HelperFunctions/Integrations/Classroom/classroomLinks.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Integrations/Classroom/classroomLinks.js:40), U-15), `saveLinkedFolders` / `updateCourseDrive` ([Src/HelperFunctions/Integrations/Drive/driveCourse.js:132](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Integrations/Drive/driveCourse.js:132)) -> `writeCourseIntegration` ([Src/HelperFunctions/Integrations/Classroom/classroomLinks.js:157](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Integrations/Classroom/classroomLinks.js:157) -> `writeCourseValue` U-16). Submissions use `ensureSubmissionFolder` ([Src/HelperFunctions/Integrations/Drive/driveFolders.js:171](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Integrations/Drive/driveFolders.js:171)), notebooks `ensureNotebookFolder` ([Src/HelperFunctions/Integrations/Drive/driveFolders.js:182](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Integrations/Drive/driveFolders.js:182)) with `emailOfUrdd` ([Src/HelperFunctions/Uploading/driveStorage.js:161](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/driveStorage.js:161), U-17). Then `openUpload` ([Src/HelperFunctions/Uploading/driveStorage.js:63](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/driveStorage.js:63)) creates a Drive resumable session (external Google call).
13. **Azure / local path:** `blobPathFor` ([Src/HelperFunctions/Uploading/blobStorage.js:135](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/blobStorage.js:135)), `writeSasUrl` ([Src/HelperFunctions/Uploading/blobStorage.js:155](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/blobStorage.js:155), write-only link, 15 minutes), `putHeaders` ([Src/HelperFunctions/Uploading/blobStorage.js:168](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/blobStorage.js:168)). `jwt.sign` ticket with `fileTicketSecret`, valid 20 minutes (`secret` [Src/HelperFunctions/Uploading/uploadFlow.js:120](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadFlow.js:120)).

## SQL

### U-1 ownership

[Src/HelperFunctions/Authz/urddOwnership.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:40), run by `lookupUrdd`. Bound: `urdd`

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
### Course access and atom (staff kinds)

[Src/HelperFunctions/Authz/staffCourses.js:87](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:87), run by `staffSourceRows`, from `runsCourse`. Bound: `urdd`, `urdd`. The two fragments are S-F1 and S-F2

```sql
${SCOPE_ROWS_SQL}
     UNION ALL
     ${ASSIGNED_ROWS_SQL}
```
[Src/HelperFunctions/Authz/staffCourses.js:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:66), run by fragment S-F1. Bound: `urdd`

```sql
SELECT 'scope' AS kind, included_id, NULL AS course_id
       FROM user_role_designation_permissions
      WHERE user_role_designation_department_id = ?
        AND status != 'inactive'
        AND included_id IS NOT NULL
```
[Src/HelperFunctions/Authz/staffCourses.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:73), run by fragment S-F2. Bound: `urdd`

```sql
SELECT 'assigned' AS kind, NULL AS included_id, ra.scope_id AS course_id
       FROM role_assignments ra
       JOIN courses c ON c.course_id = ra.scope_id
      WHERE ra.urdd_id = ?
        AND ra.scope_type = 'course'
        AND ra.status != 'inactive'
        AND c.status = 'active'
```
[Src/HelperFunctions/Authz/superAdmin.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/superAdmin.js:31), run by `isSuperAdmin`, when not on the course. Bound: `'super_admin_access'`, `urdd`, `userId`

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
[Src/HelperFunctions/Authz/permissions.js:60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/permissions.js:60), run by U-2 `urddPermissions`, when the kind has an atom. Bound: `urdd`, `['update_subcomponents']`

```sql
SELECT p.permission_name
       FROM user_role_designation_permissions urdp
       JOIN permissions p ON p.permission_id = urdp.permission_id
       JOIN user_roles_designations_department urdd
         ON urdd.user_role_designation_department_id = urdp.user_role_designation_department_id
      WHERE urdp.user_role_designation_department_id = ?
        AND p.permission_name IN (?)
        AND urdp.status <> 'inactive'
        AND urdd.status <> 'inactive'
```
### Submission kind only

[Src/HelperFunctions/Integrations/Classroom/classroomItem.js:16](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Integrations/Classroom/classroomItem.js:16), run by U-3 `loadItem`. Bound: `subComponentId`

```sql
SELECT sc.sub_component_id, sc.sub_component_num, sc.text, sc.total_marks, sc.end_time,
            cc.component_id, cc.component_name, cc.component_type, cc.course_id,
            pc.course_name
       FROM subcomponents sc
       JOIN classcomponent cc ON cc.component_id = sc.component_id AND cc.status = 'active'
       JOIN courses c ON c.course_id = cc.course_id AND c.status = 'active'
       JOIN plannedcourses pc ON pc.planned_course_id = c.planned_course_id
      WHERE sc.sub_component_id = ? AND sc.status = 'active'
      LIMIT 1
```
[Src/HelperFunctions/Authz/studentEnrollment.js:72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/studentEnrollment.js:72), run by U-4 `enrollmentForStudent`. Bound: `urdd`, `courseId`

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
[Src/HelperFunctions/Authz/subcomponentVisibility.js:109](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/subcomponentVisibility.js:109), run by U-5 `checkSubcomponentVisible`. Bound: `subComponentId`

```sql
SELECT config FROM subcomponents WHERE sub_component_id = ? LIMIT 1
```
[Src/HelperFunctions/Uploading/submissionFiles.js:60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/submissionFiles.js:60), run by U-6 `submissionContext`. Bound: `subId`

```sql
SELECT (start_time IS NOT NULL AND start_time > NOW()) AS not_started FROM subcomponents WHERE sub_component_id = ?
```
[Src/HelperFunctions/Github/collaboratorAccess.js:116](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/collaboratorAccess.js:116), run by U-7 `lateWindowOf`. Bound: `subId`

```sql
SELECT end_time AS endTime, config, NOW() AS now FROM subcomponents WHERE sub_component_id = ? LIMIT 1
```
[Src/HelperFunctions/Uploading/submissionFiles.js:70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/submissionFiles.js:70), run by U-8 `submissionContext`. Bound: `enrollmentId`, `subId`

```sql
SELECT submission_state, is_locked FROM studentsubmissions WHERE enrollment_id = ? AND sub_component_id = ? AND status = 'active' LIMIT 1
```
[Src/HelperFunctions/Uploading/submissionFiles.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/submissionFiles.js:38), run by U-9 `regNumOf`. Bound: `urdd`

```sql
SELECT reg_num FROM students WHERE urdd_id = ? AND status <> 'inactive' LIMIT 1
```
### Duplicate check, storage choice, insert

[Src/HelperFunctions/Integrations/Classroom/classroomLinks.js:137](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Integrations/Classroom/classroomLinks.js:137), run by U-10 `readCourseIntegration` (`k` is `drive_files` for duplicates, `google_drive` for storage). Bound: `courseId`

```sql
SELECT JSON_EXTRACT(outline, '$.integrations.${k}') AS v FROM courses WHERE course_id = ? AND status = 'active'
```
[Src/HelperFunctions/Uploading/sameNameFile.js:26](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/sameNameFile.js:26), run by U-11 `sameNameFile`, lecture with `subComponentId` and `duplicates = replace`. Bound: `subComponentId`, `courseId`, lower-cased name

```sql
SELECT a.attachment_id, a.attachment_name, a.attachment_size, a.attachment_type, a.attachment_link,
            COALESCE(a.updated_at, a.created_at) AS uploaded_at,
            NULLIF(TRIM(CONCAT_WS(' ', u.first_name, u.last_name)), '') AS uploaded_by
       FROM dynamic_attachments da
       JOIN attachments a ON a.attachment_id = da.attachment_id
       JOIN subcomponents sc ON sc.sub_component_id = da.primary_key
       JOIN classcomponent cc ON cc.component_id = sc.component_id
       LEFT JOIN user_roles_designations_department ud ON ud.user_role_designation_department_id = COALESCE(a.updated_by, a.created_by)
       LEFT JOIN users u ON u.user_id = ud.user_id
      WHERE da.table_name = 'subcomponents' AND da.status = 'active' AND da.primary_key = ?
        AND cc.course_id = ? AND sc.status = 'active'
        AND a.status = 'active' AND a.attachment_link IS NOT NULL
        AND LOWER(TRIM(a.attachment_name)) = ?
      ORDER BY da.created_at DESC, da.dynamic_attachment_id DESC
      LIMIT 10
```
[Src/HelperFunctions/Uploading/uploadFlow.js:215](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadFlow.js:215), run by U-12 `startUpload`. Bound: name, stored type, size, `urdd`, `urdd`

```sql
INSERT INTO attachments (attachment_name, attachment_type, attachment_size, status, created_by, updated_by)
       VALUES (?, ?, ?, 'active', ?, ?)
```
### Drive only

[Src/HelperFunctions/Campuses/campuses.js:55](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Campuses/campuses.js:55), run by U-13 `campusesEnabled`, until it has answered true once. Bound: none

```sql
SELECT 1 AS present FROM information_schema.columns
      WHERE table_schema = DATABASE() AND table_name = 'programs' AND column_name = 'campus_id' LIMIT 1
```
[Src/HelperFunctions/Integrations/Drive/driveFolders.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Integrations/Drive/driveFolders.js:32), run by U-14 `courseRow`, when course folders must be created. Bound: `courseId`

```sql

  SELECT c.course_id, c.course_code,
         s.start_date,
         p.program_id, p.program_name,
         d.department_id, d.department_name${withCampus ? `,
         ca.campus_id, ca.campus_name, ca.campus_code` : ""}
    FROM courses c
    LEFT JOIN plannedcourses pc ON pc.planned_course_id = c.planned_course_id
    LEFT JOIN semesters s ON s.semester_id = pc.semester_id
    LEFT JOIN programs p ON p.program_id = s.program_id
    LEFT JOIN departments d ON d.department_id = p.department_id${withCampus ? `
    LEFT JOIN campuses ca ON ca.campus_id = p.campus_id AND ca.status = 'active'` : ""}
   WHERE c.course_id = ? AND c.status = 'active'
   LIMIT 1
```
[Src/HelperFunctions/Integrations/Classroom/classroomLinks.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Integrations/Classroom/classroomLinks.js:44), run by U-15 `withNamedLock`, around folder creation and settings writes. Bound: lock name, wait seconds

```sql
SELECT GET_LOCK(?, ?) AS got
```
[Src/HelperFunctions/Integrations/Classroom/classroomLinks.js:49](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Integrations/Classroom/classroomLinks.js:49), run by U-15b `withNamedLock`. Bound: lock name

```sql
SELECT RELEASE_LOCK(?)
```
[Src/HelperFunctions/Integrations/Classroom/classroomLinks.js:91](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Integrations/Classroom/classroomLinks.js:91), run by U-16 `writeCourseValue`, when folder ids are saved. Bound: JSON value, actor, `courseId`

```sql
UPDATE courses
        SET outline = JSON_SET(
              JSON_SET(IF(JSON_TYPE(outline) = 'OBJECT', outline, JSON_OBJECT()),
                       '$.integrations',
                       COALESCE(JSON_EXTRACT(IF(JSON_TYPE(outline) = 'OBJECT', outline, JSON_OBJECT()), '$.integrations'),
                                JSON_OBJECT())),
              '$.integrations.${k}', CAST(? AS JSON)),
            updated_by = ?
      WHERE course_id = ? AND status = 'active'
```
[Src/HelperFunctions/Uploading/driveStorage.js:162](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/driveStorage.js:162), run by U-17 `emailOfUrdd`, notebook kind. Bound: `urdd`

```sql
SELECT u.email
       FROM user_roles_designations_department x
       JOIN users u ON u.user_id = x.user_id AND u.status = 'active'
      WHERE x.user_role_designation_department_id = ? LIMIT 1
```

**Tables read:** role/permission tables, `users`, `role_assignments`, `courses`, `plannedcourses`, `semesters`, `programs`, `departments`, `campuses`, `subcomponents`, `classcomponent`, `enrollements`, `studentsemesters`, `students`, `studentsubmissions`, `attachments`, `dynamic_attachments`, `information_schema`. **Written:** `attachments` (insert); `courses.outline` (Drive folder ids).

## Response, refusals, mismatches

`payload.return`: `{attachmentId, uploadUrl, method:"PUT", headers, uploadTicket, expiresAt, storage:"drive"|"azure"}`, plus `replaces:true` on a replacement, or `{clash:{...}}` on a duplicate. Refusals are HTTP 200 `return.error` with the handler's message; a missing `kind`, `name` or `size` is a 400 from `parameterValidator`.

Mismatches:
- The screen text says JPEG, PNG or WebP up to 5 MB ([StudentWorkScreen.js:422](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:422)); the `lecture` kind refuses WebP and allows 100 MB.
- Staff who may mark but lack `update_subcomponents` are refused.
- The web ignores `clash` (it only occurs with `subComponentId`, which it never sends).
- The attachment is not linked to the student's work (see [28-uploadComplete](28-uploadComplete.md)). An `attachments` row is created before the bytes arrive, so an abandoned upload leaves a row with no link.

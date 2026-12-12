# POST /api/uploads/complete

Step 3 of an upload: checks the file really arrived and records its link. Called (edarete mode) from the Student work screen. POST only.

The shared 19-stage middleware runs around these steps: [request lifecycle](../00-request-lifecycle.md). Backend references are `Edarete_Node-trace` at `b8306b5e`. This is static reading: nothing was run.

## Web side

Screen `StudentWorkScreen` picker ([StudentWorkScreen.js:107](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:107), hook [usePhotoPicker.js:12](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/forms/usePhotoPicker.js:12)) -> `uploadWorkPhoto` ([index.js:306](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:306)). With `env.SEALED` (edarete mode) it calls `uploadToStorage` ([index.js:324](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:324)): start -> `putFile` ([client.js:281](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:281)) -> complete. Otherwise (`own` mode) `upload` ([client.js:259](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:259)) -> `saveWork`.

`callApi({path: PATHS.uploadComplete, method: "POST", body: {attachmentId, uploadTicket}})` ([index.js:333](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:333)). No reply field is read; a `return.error` throws and the screen shows "Photo not saved".

## API object

`UploadsComplete_object` [Src/Apis/ProjectSpecificApis/Uploading/UploadsComplete.js:13](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Uploading/UploadsComplete.js:13). Same flags as start; `permission: null`, `courseScope: false`. Parameters [Src/Apis/ProjectSpecificApis/Uploading/UploadsComplete.js:27](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Uploading/UploadsComplete.js:27), `req.body`: `actionPerformerURDD` number, `attachmentId` number required, `uploadTicket` string required.

## Execution order

1. Pre-process functions: none. No permission, so no adapter actor guard or course scope; empty `queryPayload`.
2. **Adapter post-process wrapper** [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:349): calls `restoreEscapedValues` ([Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/QuerySafety/placeholderEscaping.js:61)), then `completeUpload`; if it throws, `answerSscError` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:56)) answers an `SSC:` code with its own status and rethrows; else `installEnvelope` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124)) hooks `res.json` so the handler result is merged into `payload` (not nested under `payload.return`), strips password keys with `stripSecrets` ([Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:111)), and re-encrypts.
3. `completeUpload` [Src/HelperFunctions/Uploading/uploadFlow.js:296](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadFlow.js:296): returns `{return: body}` or `fail(message)`; catch -> `storageError` ([Src/HelperFunctions/Uploading/uploadFlow.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadFlow.js:152)) or "Could not finish the upload.".
4. `verifiedActor` [Src/HelperFunctions/Uploading/uploadFlow.js:142](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadFlow.js:142): URDD from payload then query; `positiveId` ([Src/HelperFunctions/Uploading/fileCourse.js:104](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/fileCourse.js:104)); `tokenUserId` ([Src/HelperFunctions/Uploading/uploadFlow.js:123](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadFlow.js:123)); `urddBelongsToUser` ([Src/HelperFunctions/Authz/urddOwnership.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/urddOwnership.js:58) -> `lookupUrdd`, U-1). Returns `{urdd}` or `{error}`.
5. `positiveId`; `readTicket` ([Src/HelperFunctions/Uploading/uploadFlow.js:287](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadFlow.js:287)): `jwt.verify` with `fileTicketSecret`, purpose `azure-upload`. Ticket attachment and URDD must match, else "This upload has expired or is not yours.".
6. Read the `attachments` row (U-2). For a replacement the stored link must still be the old or new path (`linkFor`); otherwise `created_by` must be the URDD.
7. Stat the stored object: Drive `stat` ([Src/HelperFunctions/Uploading/driveStorage.js:85](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/driveStorage.js:85), Google call; for a new file it must be in the ticket folder) or `blobStorage.stat` ([Src/HelperFunctions/Uploading/blobStorage.js:197](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/blobStorage.js:197)). Nothing there -> "The file didn't reach storage.".
8. `checkUpload` ([Src/HelperFunctions/Uploading/uploadKinds.js:105](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadKinds.js:105)) again on the real size and type. If refused, **deletes the file**: `removeStored` -> Drive `remove` ([Src/HelperFunctions/Uploading/driveStorage.js:140](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/driveStorage.js:140)) or `restorePrevious` ([Src/HelperFunctions/Uploading/driveStorage.js:123](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/driveStorage.js:123)) on a replacement, or `blobStorage.remove` ([Src/HelperFunctions/Uploading/blobStorage.js:227](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/blobStorage.js:227)); returns the check message.
9. **Side effect:** `UPDATE attachments` (U-3) with `linkFor` (Drive [Src/HelperFunctions/Uploading/driveStorage.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/driveStorage.js:43) or blob). For an Azure replacement the old blob is removed (errors logged only).
10. **Submission tickets only (not the web):** `recordSubmission` ([Src/HelperFunctions/Uploading/submissionFiles.js:83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/submissionFiles.js:83)) -> `transitionSubmissionState` ([Src/Sockets/Controllers/submissionHelpers.js:570](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Sockets/Controllers/submissionHelpers.js:570), U-4 to U-7) -> `markPresentOnSubmission` ([Src/Sockets/Controllers/submissionHelpers.js:657](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Sockets/Controllers/submissionHelpers.js:657), failures ignored; its attendance SQL was not traced), then the id read (U-8) and `linkSubmissionFile` ([Src/HelperFunctions/Uploading/fileLinks.js:177](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/fileLinks.js:177), U-9, U-10).
11. **Notebook tickets only (not the web):** `linkChatSource` ([Src/HelperFunctions/Uploading/fileLinks.js:206](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/fileLinks.js:206), U-11, U-12).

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
[Src/HelperFunctions/Uploading/uploadFlow.js:308](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadFlow.js:308), run by U-2 `completeUpload`. Bound: `attachmentId`

```sql
SELECT attachment_name, attachment_link, created_by FROM attachments WHERE attachment_id = ? AND status = 'active'
```
[Src/HelperFunctions/Uploading/uploadFlow.js:359](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadFlow.js:359), run by U-3 `completeUpload`, after the checks pass. Bound: link, size, type, `urdd`, `attachmentId`

```sql
UPDATE attachments
          SET attachment_link = ?, attachment_size = ?, attachment_type = ?, updated_by = ?
        WHERE attachment_id = ?
```
### Submission tickets only

[Src/Sockets/Controllers/submissionHelpers.js:586](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Sockets/Controllers/submissionHelpers.js:586), run by U-4 `transitionSubmissionState`. Bound: `enrollmentId`, `subComponentId`

```sql
SELECT submission_state FROM studentsubmissions
       WHERE enrollment_id = ? AND sub_component_id = ?
       LIMIT 1
```
[Src/Sockets/Controllers/submissionHelpers.js:610](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Sockets/Controllers/submissionHelpers.js:610), run by U-5, when no row exists. Bound: sub, enrolment, state, performer, performer

```sql
INSERT INTO studentsubmissions
           (sub_component_id, enrollment_id, submission_state,
            last_submission_attempt, created_by, updated_by, status, created_at)
         VALUES (?, ?, ?, NOW(), ?, ?, 'active', NOW())
         ON DUPLICATE KEY UPDATE
           submission_state = CASE
             WHEN submission_state IN ('not_started', 'repo_created', 'in_progress', 'submitted')
             THEN VALUES(submission_state) ELSE submission_state END,
           last_submission_attempt = NOW(),
           updated_by = VALUES(updated_by),
           updated_at = NOW()
```
[Src/Sockets/Controllers/submissionHelpers.js:626](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Sockets/Controllers/submissionHelpers.js:626), run by U-6, when a row exists. Bound: state, performer, enrolment, sub

```sql
UPDATE studentsubmissions
         SET submission_state = ?,
             updated_by = ?,
             updated_at = NOW()
         WHERE enrollment_id = ? AND sub_component_id = ?
```
[Src/Sockets/Controllers/submissionHelpers.js:638](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Sockets/Controllers/submissionHelpers.js:638), run by U-7 read-back (`createIfMissing`). Bound: `enrollmentId`, `subComponentId`

```sql
SELECT submission_state FROM studentsubmissions
         WHERE enrollment_id = ? AND sub_component_id = ?
         LIMIT 1
```
[Src/HelperFunctions/Uploading/submissionFiles.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/submissionFiles.js:95), run by U-8 `recordSubmission`. Bound: `enrollmentId`, `subComponentId`

```sql
SELECT student_submission_id, submission_state FROM studentsubmissions WHERE enrollment_id = ? AND sub_component_id = ? LIMIT 1
```
[Src/HelperFunctions/Uploading/fileLinks.js:182](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/fileLinks.js:182), run by U-9 `linkSubmissionFile`. Bound: submission table name, submission id, attachment id

```sql
SELECT dynamic_attachment_id FROM dynamic_attachments
      WHERE table_name = ? AND primary_key = ? AND attachment_id = ? AND status = 'active' LIMIT 1
```
[Src/HelperFunctions/Uploading/fileLinks.js:190](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/fileLinks.js:190), run by U-10, when not linked. Bound: table name, submission id, attachment id, actor, actor

```sql
INSERT INTO dynamic_attachments (table_name, primary_key, attachment_id, status, created_by, updated_by)
     VALUES (?, ?, ?, 'active', ?, ?)
```
### Notebook tickets only

[Src/HelperFunctions/Uploading/fileLinks.js:211](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/fileLinks.js:211), run by U-11 `linkChatSource`. Bound: chat table name, chat id, attachment id

```sql
SELECT dynamic_attachment_id FROM dynamic_attachments
      WHERE table_name = ? AND primary_key = ? AND attachment_id = ? AND status = 'active' LIMIT 1
```
[Src/HelperFunctions/Uploading/fileLinks.js:216](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/fileLinks.js:216), run by U-12, when not linked. Bound: table name, chat id, attachment id, actor, actor

```sql
INSERT INTO dynamic_attachments (table_name, primary_key, attachment_id, status, created_by, updated_by)
     VALUES (?, ?, ?, 'active', ?, ?)
```

**Tables read:** `user_roles_designations_department`, `roles_designations_department`, `roles`, `attachments`, `studentsubmissions`, `dynamic_attachments`. **Written:** `attachments`; for hand-ins `studentsubmissions`, `dynamic_attachments`, attendance (not traced); for notebooks `dynamic_attachments`.

## Response, refusals, mismatches

`payload.return`: `{attachmentId, name, size, type, storage, replaced?, submission?, chat?}`. Refusals are HTTP 200 `return.error`.

Mismatches: for the web's `lecture` ticket the file is stored but linked to nothing: no `dynamic_attachments` row, no student, no assessment. The screen shows the locally picked image ([index.js:309](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:309)) and it is gone after a reload.

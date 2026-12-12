# API trace 01: endpoints 1-15

Entries 1-15 of `PATHS` ([client.js:19](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:19)). Entries 16-29 are in the companion file; the shared middleware pipeline is in `00-request-lifecycle.md` and is not repeated here.

Conventions:

- Backend references (`Src/...`, `Services/...`) are `Edarete_Node` `origin/stagging` commit `b8306b5e`. Web references are links into the working tree, which had uncommitted changes when this was written.
- This is static reading. Nothing was run. Items marked "not verified" depend on database content, environment or runtime behaviour.
- Everything below assumes `VITE_BACKEND=edarete` (sealed requests, `accesstoken` header, [client.js:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:167)). The default `own` mode ([env.js:12](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/config/env.js:12)) sends plain JSON with a Bearer token to a different server (`Edarete_Node_Instructor`, not traced). Against `Edarete_Node` those plain requests do not meet the encryption and session rules ([Src/HelperFunctions/RequestGuards/sessionGate.js:72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/RequestGuards/sessionGate.js:72)).
- All calls go [store/index.js:235](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:235) `callApi` -> [client.js:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:144) `send`; the URL always carries `version=1.0` ([client.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:73)); `actionPerformerURDD` is added to the sealed body when a role is chosen ([client.js:158](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:158)). GET screens mostly go through `useApi` ([useApi.js:71](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useApi.js:71)).

## Rules shared by these objects

- **Name resolution.** The URL segments are capitalised, joined and suffixed `_object` ([Services/Middlewares/config.js:88](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:88)). `/marking/savemarks` becomes `MarkingSavemarks_object`.
- **Which copy wins.** [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:199](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:199) re-requires the project objects and locks them ([:216](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:216)), so a project object beats a `GeneratedApis` one (unless `FRAMEWORK_ADAPTER=off`, [:174](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:174)). Of these 15, only `Login_object` has two definitions.
- **Adapter changes.** `preProcessFunction` is renamed to `preProcessFunctions` ([frameworkAdapter.js:325](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:325)). An object with a `permission` also gets the actor guard and course-scope pre-processes ([:371](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371)); `courseScope: false` opts out of course scope. `query.database` values other than `securitydb` are deleted ([:336](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:336)).
- **Reply envelope.** The adapter merges the handler result into `payload` ([frameworkAdapter.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:124)), so the decrypted payload is `{ return, total_count, message }` plus pipeline keys. The web unwraps `return` ([client.js:235](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:235)) and throws on `return.error` ([client.js:228](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:228)); handlers refuse that way with HTTP 200.
- **Common flags.** Unless a section says otherwise: encryption `{ platformEncryption: true, accessToken: true }`, `accessToken` verification on, `otp` off, pagination off.

## 1. `POST /api/login`

Two-step email OTP sign-in (`?step=1` sends a code, `?step=2` checks it).

**Front end**

- [LoginScreen.js:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/LoginScreen.js:167) `loginRequest` ([LoginScreen.js:189](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/LoginScreen.js:189) `sendCode`, [LoginScreen.js:210](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/LoginScreen.js:210) `verify`) -> `callApi` with `withToken: false` -> [client.js:20](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:20).
- Query: `step`. Body: `email`, `device_name`, `os_version`, `device_identifier`, `platform_version`, and `otp` on step 2.
- Consumed at [LoginScreen.js:220](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/LoginScreen.js:220): `raw.otpVerif.access_token`; then [store/index.js:81](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:81) reads `access_token`, `user`, `user_roles_designations_departments`, `user_permissions` (rows use `role_name`, `user_role_designation_department_id`). Step 1 reply is ignored.

**Backend**

- `Login_object`, [Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:1](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:1). A second copy, [Src/Apis/GeneratedApis/Custom/Login/Custom_Objects/LoginWithOTP/login.js:1](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/GeneratedApis/Custom/Login/Custom_Objects/LoginWithOTP/login.js:1), loses (adapter, above).
- Flags: encryption `platformEncryption` only ([Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:16](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:16)), `otp: true` and `accessToken: false` ([Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:23](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:23)), POST ([:59](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:59), [:129](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:129)), no permission.
- Params: step 1 `email` (required, format), `device_name` (required) ([Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:31), [:37](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:37)); step 2 adds `otp` (not required) ([Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:95)). `os_version`, `device_identifier`, `platform_version` are undeclared (whether session building reads them is not verified).
- No query and no post-process of its own. The work is in the OTP stage: [Services/SysFunctions/otpVerif.login.project.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/otpVerif.login.project.js:50); step 2 calls [Services/SysFunctions/otpVerif.project.js:69](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/otpVerif.project.js:69), which builds the session in [Src/HelperFunctions/Authz/loginSession.js:41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/loginSession.js:41).
- Guards: one-time code check; failures other than the code-policy messages are reported as "Invalid OTP" ([Services/SysFunctions/otpVerif.project.js:146](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/otpVerif.project.js:146)). The session gate does not apply (no token required).

**Response**

- Step 1: `otpVerif` is the string "OTP Sent Successfully" ([otpVerif.login.project.js:25](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/otpVerif.login.project.js:25)).
- Step 2: `otpVerif` is the session object ([Src/HelperFunctions/Authz/loginSession.js:209](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/loginSession.js:209)), password removed; `return` is empty.

**Mismatches**

- None found in keys. That the web defaults for `PlatformName`/`PlatformVersion` ([env.js:13](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/config/env.js:13)) match a database platform row is not verified.

## 2. `GET /api/teaching/home`

Every course the instructor teaches, or the ones asked for, with components, assessments, class result and attendance.

**Front end**

- [useCourses.js:20](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useCourses.js:20) `useHome` (used by `useCourses`, `useCourse`) -> `useApi` -> [client.js:21](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:21).
- Query: optional `course_ids` (one id from `useCourse`; omitted for the full list).
- Consumed by [home.js:103](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/course/home.js:103) `homeModel`: `now`, `courses[]` (`error`, `courseId`, `courseCode`, `courseName`, `color`, `students`, `components`, `assessments`, `classResult.percent/students`).

**Backend**

- `TeachingHome_object`, [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:111). GET, `permission: null`.
- Param: `course_ids` string, optional ([TeachingHome.js:125](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:125)). Pre: `staffCoursesContextStep`, `superAdminContextStep` ([:129](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:129)). Handler `teachingHome` ([:62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:62)); data in [Src/HelperFunctions/TeachingHome/teachingHome.js:486](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:486).
- Guards in handler: URDD belongs to the token user ([TeachingHome.js:80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:80)); each course must be taught by the URDD unless super admin ([:92](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:92)).

**Response**

- `{ now, courses[] }`; all-courses form adds `coursesTaught`, `truncated` ([TeachingHome.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:101)). A refused or missing course is `{ courseId, error }` ([:98](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:98)).
- Course keys: [Src/HelperFunctions/TeachingHome/teachingHome.js:532](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:532); component keys [:281](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:281); assessment keys [:375](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:375).

**Mismatches**

- Keys match. The all-courses form is capped at 20 courses ([Src/HelperFunctions/TeachingHome/teachingHome.js:35](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingHome.js:35)) and the web does not read `truncated` or `coursesTaught`, so extra courses are silently missing.

## 3. `GET /api/teaching/item`

One assessment, student by student.

**Front end**

- [ItemScreen.js:98](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:98) -> `useApi` -> [client.js:22](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:22). Query: `course_id`, `sub_component_id`.
- Reads `item`, `summary` ([ItemScreen.js:128](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:128)), `students[].mark.obtained`, `students[].submission.state` ([ItemScreen.js:164](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:164)); `item.name`, `item.componentId`, `item.kind`, `item.graded`, `item.totalMarks`, `item.status`, `item.startTime`, `item.endTime`.

**Backend**

- `TeachingItem_object`, [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingItem.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingItem.js:56). GET, `permission: null`.
- Params: `course_id`, `sub_component_id`, `view` ([TeachingItem.js:71](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingItem.js:71)); the web sends no `view`, so the full class view is returned. Handler `teachingItem` ([:33](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingItem.js:33)).
- Data: [Src/HelperFunctions/TeachingHome/teachingItem.js:230](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingItem.js:230). Guards: URDD ownership ([TeachingItem.js:42](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingItem.js:42)), caller runs the course ([:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingItem.js:44)).

**Response**

- `{ item, students[] }`. `item` is cut to `graded, totalMarks, startTime, endTime, allowLate, lateUntil, status` ([Src/HelperFunctions/TeachingHome/teachingItem.js:215](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingItem.js:215)).
- Student: `enrollmentId, regNo, name, submission, mark, clos` ([Src/HelperFunctions/TeachingHome/teachingItem.js:200](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingItem.js:200)).

**Mismatches**

- `item.name`, `item.componentId`, `item.kind` are never sent. The band falls back to the navigation title ([ItemScreen.js:320](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:320)); the component shade and name are lost ([ItemScreen.js:140](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:140)); the delete dialog shows "undefined" ([ItemScreen.js:196](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:196)); the marks screen gets no title ([ItemScreen.js:481](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:481)). The server comment says the page takes these from `/teaching/home`.
- `summary` is never sent ([ItemScreen.js:129](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:129)), so "Handed in" and the totals based on it show zero ([ItemScreen.js:364](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:364)).

## 4. `GET /api/marking/subcomponent`

The marks sheet of one assessment.

**Front end**

- [useMarkSheet.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/forms/useMarkSheet.js:32) (MarksScreen, StudentWorkScreen) and [ItemScreen.js:104](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:104) -> `useApi` -> [client.js:23](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:23). Query: `subComponentId`.
- Reads `subcomponent` (`name`, `courseId`, `courseCode`, `totalMarks`, `questionsOutOf`, `questions[]`, `lateSubmission.endTime`) and `students[]` (`enrollmentId`, `studentName`, `regNum`, `submission`, `gradebook.obtained`, `questionMarks[]`, `work`).

**Backend**

- `MarkingSubcomponent_object`, [Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:24](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:24). GET, `permission: "list_subcomponentmarks"` ([Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:112](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:112)); `requestMetaData.pagination` has `pageSize: 10` but `features.pagination` is false.
- No declared params ([Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:49](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:49)); the handler reads `subComponentId` or `id` ([:68](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:68)). Post-process is inline ([:61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:61)) -> [Src/HelperFunctions/Marking/markingRead.js:57](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:57).
- Guards: actor guard and course scope (adapter), then `requireMarkingAccess` ([Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:84](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:84), [Src/HelperFunctions/Marking/markingAccess.js:37](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingAccess.js:37)).

**Response**

- `{ subcomponent, lastRun, students[], ... }` ([Src/HelperFunctions/Marking/markingRead.js:494](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:494)); student keys from [:337](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:337).

**Mismatches**

- `students[].work` (`photoUrl`, `comment`) is not returned ([Src/HelperFunctions/Marking/markingRead.js:337](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Marking/markingRead.js:337)), so saved photo and comment never reappear ([StudentWorkScreen.js:206](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:206)).
- `subcomponent.questionsOutOf` was not found in the reply; the web only uses it when `totalMarks` is empty ([entry.js:126](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/marking/entry.js:126)).

## 5. `POST /api/marking/savemarks`

Save marks for some students of one assessment.

**Front end**

- [useMarkSheet.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/forms/useMarkSheet.js:95) `save` -> [store/index.js:284](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:284) `saveMarks` -> [client.js:24](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:24).
- Body: `subComponentId` (string), `outOf`, `marks[]` of `{ enrollmentId, obtained, outOf, questions?[{ questionId, obtained }] }` ([entry.js:99](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/marking/entry.js:99)).
- Reads `message`, `skipped[].reason` ([MarksScreen.js:91](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/MarksScreen.js:91)).

**Backend**

- `MarkingSavemarks_object`, [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:357](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:357). POST, `permission: "add_subcomponentmarks"`. No declared params; no SQL on the object.
- Inline post-process; helpers `saveOne` ([Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:260](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:260)), `saveQuestionMarks` ([:172](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:172)). Writes run in one transaction.
- Guards: actor guard, course scope, `requireMarkingAccess`, enrolment must be active on the course, question must belong to the item, mark not above `outOf`, at most 2000 rows ([Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:101)).

**Response**

- `{ subComponentId, saved, inserted, updated, questionMarks, skipped[], conflicts[], versions, cleared, recomputed, message }`; the nothing-written case omits some of these ([Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js), handler from [:394](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:394)).

**Mismatches**

- A mark cannot be cleared. The server clears only on `clear: true`; the web never sends it, and a blanked box is sent as `obtained: null`, which is skipped as "No numeric mark".
- With questions, a blanked question is left out of `questions[]` and counted as 0 in the total, so the old question mark stays and can disagree with the total.
- The web sends no `expectedVersion` and no `sheet`, so the stale-row check and recompute are not used; concurrent edits are overwritten.

## 6a. `GET /api/teaching/course/clos`

The course's CLOs.

**Front end**

- [ItemScreen.js:105](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:105), [ComponentFormScreen.js:98](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ComponentFormScreen.js:98), [NewAssessmentScreen.js:195](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:195), [StudentWorkScreen.js:49](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:49) -> `useApi` -> [client.js:25](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:25). Query: `course_id`.
- Reads `clos[].cloId`, `number`, `code` ([clo.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/marking/clo.js:29)), `level` ([NewAssessmentScreen.js:246](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:246)).

**Backend**

- `TeachingCourseClos_object`, [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:152), one object for four methods ([:183](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:183)). `permission: "view_clo"`, `courseScope: false` ([:184](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:184)).
- Params (all optional): `course_id`, `clo_id`, `description`, `domain`, `number`, `level`, `plos` ([:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:167)). Dispatcher `teachingCourseClos` ([:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:144)); rules in [Src/HelperFunctions/TeachingHome/courseClos.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js).
- `getClos` ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:65)) -> `loadCourseClos` ([Src/HelperFunctions/TeachingHome/courseClos.js:276](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:276)). Guard: caller runs the course ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:80)).

**Response**

- `{ courseId, source, program, plos[], clos[], may { add, edit, remove, map } }`; clo: `cloId, code, number, description, domain, level, plos, owned, shared, used` ([Src/HelperFunctions/TeachingHome/courseClos.js:294](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js:294)).

**Mismatches**

- None found. `label`, which the web uses as a last fallback, is not sent.

## 6b. `POST /api/teaching/course/clos`

Add a CLO of the course's own.

**Front end**

- Not called by the web app (it only reads this path).

**Backend**

- `TeachingCourseClos_object`, [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:152), one object for four methods ([:183](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:183)). `permission: "view_clo"`, `courseScope: false` ([:184](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:184)).
- Params (all optional): `course_id`, `clo_id`, `description`, `domain`, `number`, `level`, `plos` ([:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:167)). Dispatcher `teachingCourseClos` ([:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:144)); rules in [Src/HelperFunctions/TeachingHome/courseClos.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js).
- `postClo` ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:89](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:89)). Body: `course_id, description, domain?, number?, level?, plos?`. Extra permission checked in the handler: `add_clo`; `update_clomappingplo` when `plos` or `level` is named. Caller must run the course.

**Response**

- The operation result merged with the sheet shape of 6a ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:100](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:100)).

**Mismatches**

- None (no caller).

## 6c. `PUT /api/teaching/course/clos`

Change a CLO the course owns.

**Front end**

- Not called by the web app (it only reads this path).

**Backend**

- `TeachingCourseClos_object`, [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:152), one object for four methods ([:183](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:183)). `permission: "view_clo"`, `courseScope: false` ([:184](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:184)).
- Params (all optional): `course_id`, `clo_id`, `description`, `domain`, `number`, `level`, `plos` ([:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:167)). Dispatcher `teachingCourseClos` ([:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:144)); rules in [Src/HelperFunctions/TeachingHome/courseClos.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js).
- `putClo` ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:106](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:106)). Body: `course_id, clo_id, description?, domain?, number?, level?, plos?`. Extra permission checked in the handler: `update_clo`; `update_clomappingplo` for `plos`/`level`. Caller must run the course.

**Response**

- The operation result merged with the sheet shape of 6a ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:121](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:121)).

**Mismatches**

- None (no caller).

## 6d. `DELETE /api/teaching/course/clos`

Take a CLO off the course.

**Front end**

- Not called by the web app (it only reads this path).

**Backend**

- `TeachingCourseClos_object`, [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:152), one object for four methods ([:183](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:183)). `permission: "view_clo"`, `courseScope: false` ([:184](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:184)).
- Params (all optional): `course_id`, `clo_id`, `description`, `domain`, `number`, `level`, `plos` ([:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:167)). Dispatcher `teachingCourseClos` ([:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:144)); rules in [Src/HelperFunctions/TeachingHome/courseClos.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/courseClos.js).
- `deleteClo` ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:127](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:127)). Query: `course_id, clo_id`. Extra permission checked in the handler: `delete_clo`. Caller must run the course.

**Response**

- The operation result merged with the sheet shape of 6a ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:137](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:137)).

**Mismatches**

- None (no caller).

## 7. `GET /api/obe/course/clo/attainment`

CLO attainment of a course (OBE).

**Front end**

- [CourseObe.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseObe.js:31) and, only when the student report has no `met`, [StudentScreen.js:90](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentScreen.js:90) -> `useApi` -> [client.js:26](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:26). Query: `course_id`.
- Reads `definition.marksKpi` ([CourseObe.js:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseObe.js:64)), `definition.comparator`, `clos[]` (`cloId`, `code`, `classAverage.value`, `attained`, `studentsMet`, `studentsAssessed`).

**Backend**

- `ObeCourseCloAttainment_object`, [Src/Apis/ProjectSpecificApis/Obe/CourseCloAttainment/ObeCourseCloAttainment.js:49](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseCloAttainment/ObeCourseCloAttainment.js:49). GET, `permission: "view_obe_cloattainment"`, `courseScope: { table: "courses" }` ([:78](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseCloAttainment/ObeCourseCloAttainment.js:78)).
- Params: `course_id` required; `weighting, comparator, marks_kpi, student_kpi, detail, components` optional ([:64](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseCloAttainment/ObeCourseCloAttainment.js:64)). Pre: `courseAccessContextStep` ([:74](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseCloAttainment/ObeCourseCloAttainment.js:74)). Handler: [Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseCloAttainment.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseCloAttainment.js) (imported [Src/Apis/ProjectSpecificApis/Obe/CourseCloAttainment/ObeCourseCloAttainment.js:46](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseCloAttainment/ObeCourseCloAttainment.js:46)).
- Guards: actor guard, course scope; staff see all students, an enrolled student only their own row ([Src/Apis/ProjectSpecificApis/Obe/CourseCloAttainment/ObeCourseCloAttainment.js:18](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseCloAttainment/ObeCourseCloAttainment.js:18), contract comment).

**Response**

- `{ course, definition, clos[], students[], obePopulation (staff), viewer, warnings }` ([Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseCloAttainment.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseCloAttainment.js:40)); `clos[]` rows pass through [Src/HelperFunctions/Obe/load/display.js:62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/display.js:62). Row fields come from [Src/HelperFunctions/Obe/calc/cloAttainment.js:208](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/calc/cloAttainment.js:208).

**Mismatches**

- None found. The nested `classAverage.value` shape was checked against the contract comment, not traced through the calculation.

## 8. `GET /api/teaching/report/class`

Class results of one course.

**Front end**

- [CourseScreen.js:123](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseScreen.js:123) (Results tab; read in [CourseResults.js:81](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseResults.js:81)) and [StudentsScreen.js:30](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentsScreen.js:30) (one request per course) -> [client.js:27](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:27). Query: `course_id`.
- Reads `overall[]` (`enrollmentId, name, regNo, rank, percent`), `assessments[]` (`subComponentId, componentId, componentName, name, marked, min, q1, median, q3, max, avg`) ([CourseResults.js:163](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseResults.js:163)).

**Backend**

- `TeachingReportClass_object`, [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportClass.js:49](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportClass.js:49). GET, `permission: null`.
- Param: `course_id` ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportClass.js:62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportClass.js:62)). Pre: `staffCoursesContextStep`, `superAdminContextStep` ([:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportClass.js:66)). Handler [:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportClass.js:31) -> [Src/HelperFunctions/TeachingHome/teachingReports.js:251](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:251).
- Guards: URDD ownership ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportClass.js:39](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportClass.js:39)), caller runs the course ([:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportClass.js:40)).

**Response**

- `{ courseId, now, students, overall[], distribution[], assessments[], attendanceTrend[], clo }` ([Src/HelperFunctions/TeachingHome/teachingReports.js:271](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:271)).

**Mismatches**

- None. `distribution`, `attendanceTrend` and `clo` were not seen to be read.

## 9. `POST /api/teaching/component`

Add a component (Quiz, Lab, ...) to a course.

**Front end**

- [ComponentFormScreen.js:229](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ComponentFormScreen.js:229) (`save`) -> `callApi` -> [client.js:28](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:28).
- Body ([ComponentFormScreen.js:211](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ComponentFormScreen.js:211)): `course_id, name, graded, weightage, policy, color?, cloIds`.
- Reply is not read.

**Backend**

- `TeachingComponent_object`, [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponent.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponent.js:48). POST, `permission: "add_classcomponent"`, `courseScope: false` ([:80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponent.js:80)).
- Params declared ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponent.js:62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponent.js:62)). Handler `addComponent` ([:26](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponent.js:26)); rules [Src/HelperFunctions/TeachingHome/teachingComponent.js:116](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:116).
- Guards: course active and taught ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponent.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponent.js:34)), unique name ([:36](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponent.js:36)), CLO ids belong to the course ([:37](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponent.js:37)).

**Response**

- `{ component, weightTotal }` ([Src/HelperFunctions/TeachingHome/teachingComponent.js:224](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:224)).

**Mismatches**

- None.

## 10. `PUT /api/teaching/component/update`

Change one component.

**Front end**

- [ComponentFormScreen.js:227](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ComponentFormScreen.js:227) -> `callApi` -> [client.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:29).
- Body: `component_id, name, graded, weightage, policy, color?, cloIds`. Reply is not read.

**Backend**

- `TeachingComponentUpdate_object`, [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentUpdate.js:60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentUpdate.js:60). PUT, `permission: "update_classcomponent"`, `courseScope: false` ([:92](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentUpdate.js:92)).
- Params declared ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentUpdate.js:75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentUpdate.js:75)). Handler `updateComponent` ([:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentUpdate.js:34)).
- Guards: component exists, course taken from the component and must be taught ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentUpdate.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentUpdate.js:44)); a component with items keeps its kind and graded flag ([:45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentUpdate.js:45)); unique name; CLO ids.

**Response**

- `{ component, weightTotal }` ([Src/HelperFunctions/TeachingHome/teachingComponent.js:332](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:332)).

**Mismatches**

- No contract break. The web omits `color` when empty, so it never sends the `color: null` reset the server supports ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentUpdate.js:51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentUpdate.js:51)).

## 11. `DELETE /api/teaching/component/delete`

Soft-delete an empty component.

**Front end**

- [ComponentFormScreen.js:239](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ComponentFormScreen.js:239) -> `callApi` -> [client.js:30](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:30). Query: `component_id`. Reply is not read.

**Backend**

- `TeachingComponentDelete_object`, [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentDelete.js:46](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentDelete.js:46). DELETE, `permission: "delete_classcomponent"`, `courseScope: false` ([:69](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentDelete.js:69)).
- Param: `component_id` ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentDelete.js:60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentDelete.js:60)). Handler `deleteComponent` ([:27](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentDelete.js:27)).
- Guards: component exists and its course is taught ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentDelete.js:36](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentDelete.js:36)); refused while it has items.

**Response**

- `{ removed, componentId, weightTotal }` ([Src/HelperFunctions/TeachingHome/teachingComponent.js:423](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingComponent.js:423)).

**Mismatches**

- None.

## 12. `GET /api/teaching/timetable`

Weekly lecture slots, used to pre-fill "Add lectures".

**Front end**

- [Timetable.js:278](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/Timetable.js:278) -> `callApi` -> [client.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:31). Query: `course_id`.
- Reads `slots[]` (`day, start, end`) via [lectures.js:96](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/schedule/lectures.js:96) `patternFromTimetable`; errors are ignored.

**Backend**

- `TeachingTimetable_object`, [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingTimetable.js:37](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingTimetable.js:37). GET, `permission: "add_subcomponents"`, `courseScope: false` ([:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingTimetable.js:56)).
- Param: `course_id` ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingTimetable.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingTimetable.js:50)). Handler `getTimetable` ([:23](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingTimetable.js:23)) -> [Src/HelperFunctions/TeachingHome/teachingLectures.js:186](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:186). Guard: caller runs the course ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingTimetable.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingTimetable.js:29)).

**Response**

- `{ courseId, enabled, slots[{ scheduleId, day, start, end, roomId, lectures, first, last }] }`; `enabled: false` without the migration column ([Src/HelperFunctions/TeachingHome/teachingLectures.js:187](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:187)).

**Mismatches**

- None. A user without `add_subcomponents` gets a 403 that the web swallows.

## 13. `POST /api/teaching/lectures`

Create a course's dated lectures in one call.

**Front end**

- [Timetable.js:308](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/Timetable.js:308) -> `callApi` -> [client.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:32).
- Body: `course_id`, `sessions[{ start, end }]` ([lectures.js:46](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/schedule/lectures.js:46)), `visible`. Reads `created.length`, `skipped.length`.

**Backend**

- `TeachingLectures_object`, [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:54](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:54). POST, `permission: "add_subcomponents"`, `courseScope: false` ([:82](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:82)).
- Params: `course_id, component_id, sessions, name_prefix, visible` ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:69](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:69)). Handler `addLectures` ([:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:31)); parse [Src/HelperFunctions/TeachingHome/teachingLectures.js:81](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:81), create [:244](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:244).
- Guards: course active ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:43)) and taught ([:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:44)); at most 200 sessions ([Src/HelperFunctions/TeachingHome/teachingLectures.js:92](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:92)).

**Response**

- `{ courseId, componentId, componentCreated, created[], skipped[] }` ([Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:20](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:20), contract comment).

**Mismatches**

- The web allows 30 weeks ([calendar.js:57](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/schedule/calendar.js:57)) on up to 7 days, 210 sessions, but the server refuses more than 200 ([Src/HelperFunctions/TeachingHome/teachingLectures.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingLectures.js:44)).

## 14. `GET /api/obe/course/outcomes`

CLOs with Bloom level, PLOs and evidence counts.

**Front end**

- [CourseObe.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseObe.js:32) -> `useApi` -> [client.js:33](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:33). Query: `course_id`.
- Reads `clos[]` (`cloId, description, bloom.level, plos[].code, evidence.questions/activities`) ([CourseObe.js:181](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseObe.js:181)).

**Backend**

- `ObeCourseOutcomes_object`, [Src/Apis/ProjectSpecificApis/Obe/CourseOutcomes/ObeCourseOutcomes.js:21](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseOutcomes/ObeCourseOutcomes.js:21). GET, `permission: "view_obe_outcomes"`, `courseScope: { table: "courses" }` ([:42](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseOutcomes/ObeCourseOutcomes.js:42)).
- Param: `course_id` required ([Src/Apis/ProjectSpecificApis/Obe/CourseOutcomes/ObeCourseOutcomes.js:35](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseOutcomes/ObeCourseOutcomes.js:35)). Pre: `courseAccessContextStep` ([:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseOutcomes/ObeCourseOutcomes.js:38)). Handler: [Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseOutcomes.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseOutcomes.js) (imported [Src/Apis/ProjectSpecificApis/Obe/CourseOutcomes/ObeCourseOutcomes.js:18](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseOutcomes/ObeCourseOutcomes.js:18)).
- Guards: actor guard and course scope; anyone who may read the course.

**Response**

- `{ course, clos[{ cloId, code, name, description, source, bloom, plos, lessonOutcomes, evidence }], warnings }` ([Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseOutcomes.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseOutcomes.js:40), [:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseOutcomes.js:58)).

**Mismatches**

- None.

## 15. `GET /api/course/outline`

The course outline sheet.

**Front end**

- [CourseScreen.js:110](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseScreen.js:110) -> `useApi` -> [client.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:34). Query: `course_id`.
- Reads only `staff[]` (`role`, `name`) ([CourseScreen.js:62](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseScreen.js:62), [CourseScreen.js:71](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseScreen.js:71), [CourseScreen.js:82](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseScreen.js:82)).

**Backend**

- `CourseOutline_object`, [Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:82](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:82). GET, `permission: null`.
- Param: `course_id` string, required ([Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:95)). Handler `courseOutline` ([:36](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:36)) -> [Src/HelperFunctions/CourseOutline/courseOutline.js:197](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/courseOutline.js:197).
- Guards: URDD ownership ([Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:46](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:46)); course staff, enrolled student or super admin ([:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:66)).

**Response**

- Outline object plus `mayEdit`, `mayEditGithubOrg` ([Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:75); keys from [Src/HelperFunctions/CourseOutline/courseOutline.js:241](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/courseOutline.js:241)). `staff[]`: `role, name, email` ([:123](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseOutline/courseOutline.js:123)).

**Mismatches**

- None in keys. The web counts TAs by case-sensitive `"TA"`; the stored casing of `role_assignments.assignment_role` is not verified.

## Summary

Every endpoint here has a server route. Status is for `VITE_BACKEND=edarete`.

| # | Endpoint | API object (file:line) | Permission | Status |
|---|---|---|---|---|
| 1 | `POST /api/login` | `Login_object` [Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:1](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:1) | none | matches |
| 2 | `GET /api/teaching/home` | `TeachingHome_object` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:111](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingHome.js:111) | none (handler checks) | matches (20-course cap unread) |
| 3 | `GET /api/teaching/item` | `TeachingItem_object` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingItem.js:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingItem.js:56) | none (handler checks) | mismatch |
| 4 | `GET /api/marking/subcomponent` | `MarkingSubcomponent_object` [Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:24](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSubcomponent/MarkingSubcomponent.js:24) | list_subcomponentmarks | mismatch |
| 5 | `POST /api/marking/savemarks` | `MarkingSavemarks_object` [Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:357](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/MarkingSaveMarks/MarkingSaveMarks.js:357) | add_subcomponentmarks | mismatch |
| 6a | `GET /api/teaching/course/clos` | `TeachingCourseClos_object` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:152) | view_clo | matches |
| 6b | `POST /api/teaching/course/clos` | `TeachingCourseClos_object` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:152) | view_clo + add_clo | matches (not called) |
| 6c | `PUT /api/teaching/course/clos` | `TeachingCourseClos_object` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:152) | view_clo + update_clo | matches (not called) |
| 6d | `DELETE /api/teaching/course/clos` | `TeachingCourseClos_object` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingCourseClos.js:152) | view_clo + delete_clo | matches (not called) |
| 7 | `GET /api/obe/course/clo/attainment` | `ObeCourseCloAttainment_object` [Src/Apis/ProjectSpecificApis/Obe/CourseCloAttainment/ObeCourseCloAttainment.js:49](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseCloAttainment/ObeCourseCloAttainment.js:49) | view_obe_cloattainment | matches |
| 8 | `GET /api/teaching/report/class` | `TeachingReportClass_object` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportClass.js:49](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportClass.js:49) | none (handler checks) | matches |
| 9 | `POST /api/teaching/component` | `TeachingComponent_object` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponent.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponent.js:48) | add_classcomponent | matches |
| 10 | `PUT /api/teaching/component/update` | `TeachingComponentUpdate_object` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentUpdate.js:60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentUpdate.js:60) | update_classcomponent | matches |
| 11 | `DELETE /api/teaching/component/delete` | `TeachingComponentDelete_object` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentDelete.js:46](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingComponentDelete.js:46) | delete_classcomponent | matches |
| 12 | `GET /api/teaching/timetable` | `TeachingTimetable_object` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingTimetable.js:37](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingTimetable.js:37) | add_subcomponents | matches |
| 13 | `POST /api/teaching/lectures` | `TeachingLectures_object` [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:54](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingLectures.js:54) | add_subcomponents | mismatch (session limit) |
| 14 | `GET /api/obe/course/outcomes` | `ObeCourseOutcomes_object` [Src/Apis/ProjectSpecificApis/Obe/CourseOutcomes/ObeCourseOutcomes.js:21](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseOutcomes/ObeCourseOutcomes.js:21) | view_obe_outcomes | matches |
| 15 | `GET /api/course/outline` | `CourseOutline_object` [Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:82](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseOutline/CourseOutline.js:82) | none (handler checks) | matches |

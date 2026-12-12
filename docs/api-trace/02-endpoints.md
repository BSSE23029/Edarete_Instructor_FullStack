# API trace, part 2: PATHS entries 16 to 29

Covers `staff` through `work` in [client.js:35](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:35) to [client.js:49](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:49), plus the signed storage PUT. The shared pipeline is in [00-request-lifecycle.md](00-request-lifecycle.md).

- Backend references are Edarete_Node `origin/stagging` commit `b8306b5e`. This is static reading: nothing was run.
- Web references are the working tree, including the uncommitted upload changes.
- Server behaviour describes `edarete` mode (`VITE_BACKEND=edarete`). The `own` mode server (Edarete_Node_Instructor) was not read.

## Common to the sections below

- **Web transport.** [callApi](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:235) calls `send`, which adds `actionPerformerURDD` to the payload ([client.js:159](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:159)). [useApi](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useApi.js:71) is a GET through `callApi`. "Sends" lists omit that field and `version=1.0`.
- **URL to object.** [Services/Middlewares/config.js:88](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:88) capitalises the first letter of each path segment, lower-cases the rest, joins them and appends `_object`. [Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:297](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:297) and [:418](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:418) register the lower-cased spellings as aliases.
- **Duplicates.** The adapter reloads the project's objects over the framework's generated ones and locks them ([frameworkAdapter.js:199](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:199), [:416](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:416)). It runs unless `FRAMEWORK_ADAPTER=off` ([:174](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:174)). The deployed value is not verified.
- **Flags.** Every object below has platform encryption on, access-token encryption on and `otp: false`. Each section gives the rest.
- **Permissioned steps.** When `permission` is set, the adapter prepends the actor guard and course-scope pre-processes ([frameworkAdapter.js:371](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:371)) and turns token verification on, even where the object says `accessToken: false` ([:431](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/_FrameworkAdapter/frameworkAdapter.js:431)).

---

## Course staff

**API object (all three methods):** `CourseStaff_object`, [Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:43).

Shared settings:
- Pre-process `courseStaffAction` ([CourseStaff.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:34), wired at [:100](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:100)) dispatches by method to [Src/HelperFunctions/CourseStaff/courseStaff.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js). All `queryPayload`s return null. The post-process returns the pre-process result as is.
- Pagination off. `courseScope: { table: "courses", idKey: "courseId" }`. Declared params are in [CourseStaff/CRUD_parameters.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseStaff/CRUD_parameters.js) (`actionPerformerURDD`, `courseId`, `userId`, `role`, `departmentId`, `groupIds`, `permissionIds`, `newUser`), none confirmed as required except as the handler checks.

### GET /api/course/staff
Lists a course's staff, appointable people and the grants the caller may hand out.

- **FE chain:** [CourseStaffScreen.js:136](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseStaffScreen.js:136) `useApi` -> `callApi` -> [PATHS.staff](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:35). Query `courseId`.
- **Consumed:** [CourseStaffScreen.js:153](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseStaffScreen.js:153): `candidates` (`userId`, `name`, `email`), `appointableRoles`, `staff` (`userId`, `urdd`, `name`, `role`, `permissions[].permissionName`), `grantablePermissions` (`permissionId`, `permissionName`), `mayDelegate`, `mayDelegateReason`.
- **Backend:** permission `list_user_role_designation_permissions`. Handler `listCourseStaff` ([courseStaff.js:970](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:970)); staff SQL at [:237](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:237), candidates at [:326](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:326).
- **Response (bare, no `return` wrapper):** `courseId, staff, permissionGroups, candidates, grantablePermissions, mayDelegate, mayDelegateReason, appointableRoles`.
- **Mismatches:** none. `permissionGroups` is not read.

### POST /api/course/staff
Appoints a person as course staff.

- **FE chain:** [CourseStaffScreen.js:299](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseStaffScreen.js:299) -> [PATHS.staff](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:35). Body `courseId`, `userId` or `newUser {email, first_name, last_name}`, `role`, `departmentId: null`, `groupIds: []`, `permissionIds`.
- **Consumed:** the reply is not read. The list is reloaded.
- **Backend:** permission `add_user_role_designation_permissions`. `appointCourseStaff` ([courseStaff.js:1028](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:1028)). Guards: the caller is staff on the course and holds every permission granted ([:394](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:394)), may manage the target, and Head of Department limits apply.
- **Response:** `courseId, targetUrdd, userId, role, granted, inserted, updated, skippedBecauseUnscoped, revoked, assignment`.
- **Note:** the pipeline overwrites a client `userId` with the caller's. The server prefers `appointeeUserId` / `user_id` and recovers the web's `userId` from the `_clientPayload` snapshot ([courseStaff.js:114](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:114), [config.js:317](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:317)). It works through that fallback.

### PUT /api/course/staff
Replaces one staff member's grants on the course.

- **FE chain:** [CourseStaffScreen.js:282](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseStaffScreen.js:282) -> [PATHS.staff](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:35). Query `id` (the target's URDD). Body as for POST, with `userId` of the edited person. Offered only for non-instructors ([CourseStaffScreen.js:464](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseStaffScreen.js:464)).
- **Consumed:** the reply is not read. The list is reloaded.
- **Backend:** permission `update_user_role_designation_permissions`. `appointCourseStaff` with `replace: true`; the target comes from `?id=` ([courseStaff.js:102](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:102)).
- **Response:** as for POST.
- **Mismatch:** the web sends only the permissions behind its switches (marking, assessments; [CourseStaffScreen.js:36](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseStaffScreen.js:36)). PUT revokes every other permission the person holds on this course that is not in the list ([courseStaff.js:1099](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:1099)). Grants made elsewhere, such as through a permission group, are lost.

The web has no DELETE call for this path, although the object supports it.

---

## Assessments

### POST /api/AddSubcomponentBundle
Creates an assessment with its questions.

- **FE chain:** [NewAssessmentScreen.js:330](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:330) -> `callApi` -> [PATHS.addBundle](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:36). Body from [buildBody](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/assessment/body.js:88): `courseId`, `componentId`, `subcomponent_*`, `questions` (JSON string), `github*`, `advanced_*`, `addRubric: 'false'`.
- **Consumed:** `data.subComponentId` ([NewAssessmentScreen.js:338](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:338)).
- **API object:** `AddSubcomponentBundle_object`, [Src/Apis/ProjectSpecificApis/AddSubcomponentBundle/AddSubcomponentBundle.js:47](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/AddSubcomponentBundle/AddSubcomponentBundle.js:47).
- **Flags:** permission `add_subcomponents`; `accessToken: false` in the object, forced on; `courseScope: {table: "subcomponents"}`; pagination off. No params declared (`fields: []`).
- **Handler:** post-process in the object, one transaction, `createSubcomponentBundle` ([Src/HelperFunctions/SubcomponentBundleCreation.js:957](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:957); subcomponent INSERT at [:743](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleCreation.js:743)), then extension-bonus sync.
- **Guards:** component required, at least one question for a graded component, CLOs on questions only, component CLO limits.
- **Response:** `return {message, componentId, subComponentId, questionCount, questions, attendanceRows?}`. Failures are `return {error, field, message}`, which the web throws.
- **Mismatches:** none found.

### GET /api/SubcomponentBundleEdit
Reads one assessment to edit, copy or show its paper.

- **FE chain:** [NewAssessmentScreen.js:202](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:202) (edit) and [:558](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:558) (copy); [ItemScreen.js:103](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:103); [StudentWorkScreen.js:46](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:46) -> [PATHS.bundle](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:37). Query `id`.
- **Consumed:** the first record. Edit and copy: [draftFromBundle](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/assessment/draft.js:62) reads `componentId.value`, `subcomponent_*`, `questions`, `advanced_*`. Other screens: `questions[].id, codeContent, cloid`.
- **API object:** `SubcomponentBundleEdit_object`, [Src/Apis/ProjectSpecificApis/SubcomponentBundleEdit/SubcomponentBundleEdit.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/SubcomponentBundleEdit/SubcomponentBundleEdit.js:32).
- **Flags:** permission `view_subcomponents`; `accessToken: true`; `courseScope: {table: "subcomponents"}`; pagination off. No params declared.
- **Handler:** post-process, `getSubcomponentBundle` ([Src/HelperFunctions/SubcomponentBundleEdit.js:546](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:546); SQL from [:562](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:562)).
- **Response:** one-element array: `courseId, componentId{value,label}, subcomponent_*, showAdvanced, visibleToStudents, advanced_*, questions (JSON string), githubEnabled, github_*`.
- **Mismatches:** the web ignores `githubEnabled`, `github_*` and `questions[].answerLines` / `topicId`. This matters on save (next section).

### PUT /api/SubcomponentBundleEdit
Saves an edited assessment.

- **FE chain:** [NewAssessmentScreen.js:323](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:323) -> [PATHS.bundle](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:37). Query `id`. Body as for POST, with question `id`s.
- **Consumed:** the reply's data is not read.
- **API object:** the same `SubcomponentBundleEdit_object`, [SubcomponentBundleEdit.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/SubcomponentBundleEdit/SubcomponentBundleEdit.js:32).
- **Flags:** permission `update_subcomponents`; otherwise as GET.
- **Handler:** `updateSubcomponentBundle` ([Src/HelperFunctions/SubcomponentBundleEdit.js:916](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:916); UPDATE at [:1050](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:1050)) in a transaction, then bonus sync and live broadcast.
- **Guards:** once student work exists, component and total marks are frozen. Omitted config keys are carried forward ([:1047](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:1047)).
- **Response:** `return {...counts, message, liveStudentsUpdated}`, or `return {error, field, message}`.
- **Mismatches:**
  - **GitHub settings are cleared on every web edit.** The web always sends `githubEnabled: 'false'` and empty `github_*` ([body.js:116](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/assessment/body.js:116)). The server treats that as an explicit "No" and writes null template repo and slug ([SubcomponentBundleEdit.js:1024](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentBundleEdit.js:1024), [Src/HelperFunctions/Github/githubAssignmentSwitch.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Github/githubAssignmentSwitch.js)). Invitation URL and allowed paths also become null, and code layout becomes `shared`.
  - **Custom answer lines are reset.** The web sends `answerLines: ''` for text and code questions ([questionWire.js:85](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/logic/assessment/questionWire.js:85)), which the server reads as "automatic" ([Src/HelperFunctions/SubcomponentDocument/answerLines.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentDocument/answerLines.js)).
  - The effect of omitting `topicId` was not verified.

### DELETE /api/crud/subcomponents
Deactivates one assessment and what hangs off it.

- **FE chain:** [ItemScreen.js:204](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:204) -> [PATHS.itemDelete](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:43). Query `id`.
- **Consumed:** no fields. Success leaves the screen; an error shows its message.
- **API object:** `CrudSubcomponents_object`, [Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:280](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:280). A generated copy at [Src/Apis/GeneratedApis/Default/Subcomponents/Crud_Objects/Subcomponents.js:8](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/GeneratedApis/Default/Subcomponents/Crud_Objects/Subcomponents.js:8) is overridden; the project copy wins.
- **Flags:** permission `delete_subcomponents` ([:408](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:408)); `accessToken: false`, forced on; no `courseScope` declared; pagination on (not relevant to DELETE). `id` is declared from `req.query` ([Crud_Objects/CRUD_parameters.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/CRUD_parameters.js)).
- **Handler:** pre-processes from [:387](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:387). `subcomponentDeleteGuard` ([Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:219](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/SubcomponentCascade/subcomponentCascade.js:219)) deactivates everything in one transaction, so the `Delete` payload ([Subcomponents.js:366](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:366)) returns null. Post-process `pushLiveConfigAfterSave` ([:74](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:74)).
- **Guards:** with student work, only a super admin may delete.
- **Response:** `return {}`-like, `total_count`, `message`.
- **Mismatch:** none in the contract. The button shows on `update_subcomponents` or any non-assistant ([ItemScreen.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:95)), while the server requires `delete_subcomponents`.

---

## Reports, CLOs and grading

### GET /api/teaching/report/student
One student's result on one course.

- **FE chain:** [StudentScreen.js:82](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentScreen.js:82) -> `useApi` -> [PATHS.studentReport](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:38). Query `course_id`, `enrollment_id`.
- **Consumed:** `student.name/regNo`, `overall.percent/rank/of`, `assessments[]` (`subComponentId, name, componentName, mark.obtained, mark.released, totalMarks, status`), `clos[]` (`cloid, label, percent`).
- **API object:** `TeachingReportStudent_object`, [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportStudent.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportStudent.js:50).
- **Flags:** `permission: null`; `accessToken: true`; no courseScope; pagination off. Params `course_id`, `enrollment_id` (query).
- **Handler:** `teachingReportStudent` ([TeachingReportStudent.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportStudent.js:29)) -> `buildStudentReport` ([Src/HelperFunctions/TeachingHome/teachingReports.js:298](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:298), course read at [:117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/TeachingHome/teachingReports.js:117)).
- **Guards:** the URDD belongs to the token user; the caller runs the course or is super admin; the enrolment is a student of it.
- **Response:** `courseId, now, student, overall{percent,rank,of,classAvg}, attendance, assessments, components, clos`.
- **Mismatches:** none breaking. The server sends no `clos[].met`, so the web also calls the attainment endpoint for the KPI ([StudentScreen.js:89](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentScreen.js:89)).

### POST /api/obe/activity/clos
Sets the CLOs of an assessment's questions, with dry run and undo.

- **FE chain:** [ItemScreen.js:258](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/ItemScreen.js:258) `post` -> [PATHS.activityClos](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:39). Body `sub_component_id`, `questions[{question_id, cloIds}]`, `dryRun`. Undo sends the saved `revert` block.
- **Consumed:** `questions[]` (`changed, questionId, label, before.clos[].cloCode, after.clos[].cloCode`), `revert`.
- **API object:** `ObeActivityClos_object`, [Src/Apis/ProjectSpecificApis/Obe/OutcomeTags/ObeActivityClos.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/OutcomeTags/ObeActivityClos.js:32).
- **Flags:** permission `update_obe_activityclos`; `accessToken: true`; `courseScope: {table: "subcomponents"}`; pagination off. Params `sub_component_id` (required), `questions`, `cloIds`, `dryRun` (body).
- **Handler:** `obeActivityClos` ([Src/HelperFunctions/PostProcessingFunctions/Obe/obeActivityClos.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeActivityClos.js:43); write SQL from [:101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeActivityClos.js:101)).
- **Guards:** feature `activityCloTags`; `update_questions` on the course; graded activity with questions; CLOs belong to the course; write-conflict check.
- **Response:** `return {activity, course, dryRun, changed, written, questions, before, after, revert, warnings}`; errors `return {error, code, message, fields}`.
- **Mismatches:** none.

### POST /api/course/grading/preview
Grades the class under both schemes without saving.

- **FE chain:** [CourseGrades.js:92](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseGrades.js:92) -> [PATHS.gradingPreview](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:40). Body `course_id`, `policies[{key, scheme}]` (`absolute`, `relative_sigma`).
- **Consumed:** `students[]` (`enrollmentId, name, regNum, percentDisplay, grades`), `cohort` (`n, meanDisplay, sigmaDisplay`), `cutoffs`, `cutoffsDisplay`, `distribution`, `checksums`, `publishBlockers`.
- **API object:** `CourseGradingPreview_object`, [Src/Apis/ProjectSpecificApis/Obe/CourseGradingPreview/CourseGradingPreview.js:28](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseGradingPreview/CourseGradingPreview.js:28).
- **Flags:** permission `preview_obe_grades`; `accessToken: true`; `courseScope: {table: "courses"}`; pagination off. Params `course_id`, `policies` (required), `best_of`, `pool`, `weights`, `stream` (body).
- **Handler:** `courseGradingPreview` ([Src/HelperFunctions/PostProcessingFunctions/Obe/courseGradingPreview.js:14](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/courseGradingPreview.js:14)) -> `runGradingPreview` ([Src/HelperFunctions/Obe/load/grading.js:85](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/grading.js:85)).
- **Guards:** course staff only.
- **Response:** `return {course, definition, cohort, cutoffs, cutoffsDisplay, distribution, histogram, students, warnings, checksum, checksums, publishBlockers, saved:false}`.
- **Mismatches:** none. `warnings` is not shown.

### POST /api/obe/course/grading/publish
Writes the letter grades of one scheme.

- **FE chain:** [CourseGrades.js:136](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseGrades.js:136) `requestPublish` -> [PATHS.gradingPublish](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:41). Body `course_id`, `scheme`, `params: {}`, `checksum`, `dryRun`.
- **Consumed:** `wouldWrite`, `diff[]` (`enrollmentId, name, before/after`, `*Display`), `revert`.
- **API object:** `ObeCourseGradingPublish_object`, [Src/Apis/ProjectSpecificApis/Obe/GradingPublish/ObeCourseGradingPublish.js:33](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/GradingPublish/ObeCourseGradingPublish.js:33).
- **Flags:** permission `publish_obe_grades`; `accessToken: true`; `courseScope: {table: "courses"}`; pagination off. Params `course_id`, `scheme` (required), `params`, `checksum`, `best_of`, `pool`, `weights`, `acknowledge`, `dryRun` (body).
- **Handler:** `obeCourseGradingPublish` ([Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseGradingPublish.js:20](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseGradingPublish.js:20); UPDATE at [:74](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseGradingPublish.js:74)).
- **Guards:** feature `gradingPublish`; `update_enrollements` on the course; checksum matches; no blockers; warnings acknowledged.
- **Response:** `return {course, definition, checksum, dryRun, published, written, wouldWrite, unchanged, diff, distribution, cohort, acknowledgeRequired, acknowledged, warnings, revert}`.
- **Mismatch:** the web never sends `acknowledge` and ignores `acknowledgeRequired`. A real publish is refused with `UNACKNOWLEDGED_WARNING` ([:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseGradingPublish.js:66)) whenever `SMALL_COHORT` or `GRADES_ALREADY_SET` applies ([Src/HelperFunctions/Obe/policy.js:106](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/policy.js:106)), for example when it would change an existing grade. The dry run succeeds, so the failure appears only at the final confirm.

### POST /api/obe/course/grading/revert
Undoes a publish.

- **FE chain:** [CourseGrades.js:210](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/CourseGrades.js:210) -> [PATHS.gradingRevert](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:42). Body is the publish reply's `revert`: `course_id`, `rows[{enrollment_id, expected, restore}]`.
- **Consumed:** no fields.
- **API object:** `ObeCourseGradingRevert_object`, [Src/Apis/ProjectSpecificApis/Obe/GradingPublish/ObeCourseGradingRevert.js:18](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/GradingPublish/ObeCourseGradingRevert.js:18).
- **Flags:** permission `revert_obe_grades`; `accessToken: true`; `courseScope: {table: "courses"}`; pagination off. Params `course_id`, `rows` (required), `dryRun` (body).
- **Handler:** `obeCourseGradingRevert` ([Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseGradingRevert.js:16](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseGradingRevert.js:16); UPDATE at [:56](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseGradingRevert.js:56)).
- **Guards:** feature `gradingPublish`; `update_enrollements`; each grade still equals `expected`.
- **Response:** `return {course, dryRun, written, wouldWrite, unchanged, diff}`.
- **Mismatch:** edge case only. A publish that wrote nothing returns `rows: []`, the web still offers Undo, and the server refuses an empty array ([:21](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PostProcessingFunctions/Obe/obeCourseGradingRevert.js:21)).

### GET /api/teaching/suggest
The Bloom verb dictionary for question hints.

- **FE chain:** [NewAssessmentScreen.js:199](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/NewAssessmentScreen.js:199) -> `useApi` -> [PATHS.suggest](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:44). Query `course_id`.
- **Consumed:** `dictionary.levels`.
- **API object:** `TeachingSuggest_object`, [Src/Apis/ProjectSpecificApis/TeachingHome/TeachingSuggest.js:54](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingSuggest.js:54).
- **Flags:** permission `view_clo`; `accessToken: true`; `courseScope: false`; pagination off. Params `course_id`, `have` (query).
- **Handler:** `teachingSuggest` ([TeachingSuggest.js:34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingSuggest.js:34)) -> `suggestionProfile` ([Src/HelperFunctions/Suggestions/suggestionProfile.js:249](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Suggestions/suggestionProfile.js:249)).
- **Guards:** the caller runs the course or is super admin.
- **Response:** `return {courseId, clos, ..., dictionaryVersion, dictionary}`.
- **Mismatches:** none. The web never sends `have`, so the dictionary is sent every time.

---

## Uploads

[uploadWorkPhoto](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:306), called from [StudentWorkScreen.js:107](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:107), takes one of two routes. `edarete` mode: start, signed PUT, complete. `own` mode: `/uploads`, then `/marking/work`.

### POST /api/uploads
Multipart photo upload, `own` mode only.

- **FE chain:** `uploadWorkPhoto` -> [upload](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:259) -> [PATHS.upload](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:46). Field `photo`, Bearer token, no `version` query.
- **Consumed:** `url`.
- **API object:** none. No `Uploads_object` exists. **This endpoint does not exist on this server.** (`/upload`, singular and outside `/api`, in [Src/app.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/app.js) is a different route.)
- **Mismatch:** not reachable in `edarete` mode, which takes the other branch.

### POST /api/uploads/start
Asks where to send a new file.

- **FE chain:** `uploadWorkPhoto` -> [uploadToStorage](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:324) -> [PATHS.uploadStart](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:47). Body `kind: 'lecture'`, `name`, `contentType`, `size`, `courseId`.
- **Consumed:** `uploadUrl`, `headers`, `attachmentId`, `uploadTicket`.
- **API object:** `UploadsStart_object`, [Src/Apis/ProjectSpecificApis/Uploading/UploadsStart.js:22](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Uploading/UploadsStart.js:22).
- **Flags:** `permission: null` (checked in the handler); `accessToken: true`; `courseScope: false`; pagination off. Params `actionPerformerURDD`, `kind`, `name`, `contentType`, `size`, `courseId`, `subComponentId` (body).
- **Handler:** `startUpload` ([Src/HelperFunctions/Uploading/uploadFlow.js:165](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadFlow.js:165); attachments INSERT at [:214](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadFlow.js:214)).
- **Guards:** the URDD is the token user's; kind, extension, type and size ([uploadKinds.js:37](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadKinds.js:37)); runs the course; holds `update_subcomponents`.
- **Response:** `return {attachmentId, uploadUrl, method, headers, uploadTicket, expiresAt, storage}`.
- **Mismatches:**
  - The screen says "JPEG, PNG or WebP, up to 5 MB" ([StudentWorkScreen.js:422](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:422)) and the picker accepts any image. The `lecture` kind takes `png`, `jpg`, `jpeg` among images, so WebP is refused. Its size limit is 100 MB.
  - Staff without `update_subcomponents` are refused, even if they may mark.

### PUT {uploadUrl} (signed storage address, not a PATHS entry)
Sends the file's bytes to storage.

- **FE chain:** `uploadToStorage` -> [putFile](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:281). Headers exactly as `start` returned them; body is the file; no token.
- **Consumed:** the HTTP status only.
- **API object:** none; this is not an `/api` call.
- **Target:** Azure write link (`x-ms-blob-type`, `Content-Type`; [blobStorage.js:169](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/blobStorage.js:169)), a Google Drive upload session when the course uses Drive ([uploadFlow.js:239](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadFlow.js:239)), or `/local-storage` when `FILE_STORAGE=local` ([localStorage.js:158](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/localStorage.js:158)).
- **Guards:** the link expires after 15 minutes ([uploadFlow.js:98](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadFlow.js:98)).
- **Not verified:** storage CORS, and whether `/local-storage` is reachable from the dev server, which proxies only `/api` and `/uploads`.

### POST /api/uploads/complete
Confirms the file arrived.

- **FE chain:** `uploadToStorage` -> [PATHS.uploadComplete](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:48). Body `attachmentId`, `uploadTicket`.
- **Consumed:** no fields.
- **API object:** `UploadsComplete_object`, [Src/Apis/ProjectSpecificApis/Uploading/UploadsComplete.js:13](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Uploading/UploadsComplete.js:13).
- **Flags:** `permission: null`; `accessToken: true`; `courseScope: false`; pagination off. Params `actionPerformerURDD`, `attachmentId`, `uploadTicket` (body).
- **Handler:** `completeUpload` ([uploadFlow.js:296](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Uploading/uploadFlow.js:296) onwards; reads and updates the `attachments` row).
- **Guards:** ticket matches attachment and URDD; stored size and type re-checked, file deleted if refused.
- **Response:** `return {attachmentId, name, size, type, storage}`.
- **Mismatches:** none in the contract. The file is not linked to the student's work: the screen shows the local picked file and it is gone after a reload ([store/index.js:306](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:306)).

---

## Work comment and photo (`/marking/work`)

Neither route exists on this server: no `MarkingWork...` object is defined, so the resolver answers 404.

### PUT /api/marking/work/:subComponentId/:enrollmentId
Saves the comment, and in `own` mode the photo URL.

- **FE chain:** [StudentWorkScreen.js:173](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:173) (comment) or `uploadWorkPhoto` -> [saveWork](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:337) -> [PATHS.work](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:49). Body `comment` or `photoUrl`.
- **Consumed:** the screen reads no reply fields.
- **API object:** none. **Does not exist on this server.**
- **Mismatch:** `saveWork` has no `edarete` guard. Changing a comment and pressing "Save, next" shows "Comment not saved" ([StudentWorkScreen.js:177](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:177)) and stays on the same student. Marks are saved before this step.

### DELETE /api/marking/work/:subComponentId/:enrollmentId/photo
Removes the work photo.

- **FE chain:** [StudentWorkScreen.js:193](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:193) -> [removeWorkPhoto](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:347) -> `PATHS.work`.
- **API object:** none. **Does not exist on this server.**
- **Mismatch:** none at run time. `edarete` mode returns before calling, and the uploaded file stays in storage.

---

## Summary

"matches" means the request and reply contract lines up in static reading. Object paths are under `Src/Apis/ProjectSpecificApis/`.

| Endpoint | API object (file:line) | Permission | Status |
|---|---|---|---|
| GET /api/course/staff | `CourseStaff_object` ([CourseStaff/CourseStaff.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:43)) | `list_user_role_designation_permissions` | matches |
| POST /api/course/staff | `CourseStaff_object` ([CourseStaff/CourseStaff.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:43)) | `add_user_role_designation_permissions` | matches (via `userId` fallback) |
| PUT /api/course/staff | `CourseStaff_object` ([CourseStaff/CourseStaff.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/CourseStaff/CourseStaff.js:43)) | `update_user_role_designation_permissions` | mismatch (revokes other course grants) |
| POST /api/AddSubcomponentBundle | `AddSubcomponentBundle_object` ([AddSubcomponentBundle/AddSubcomponentBundle.js:47](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/AddSubcomponentBundle/AddSubcomponentBundle.js:47)) | `add_subcomponents` | matches |
| GET /api/SubcomponentBundleEdit | `SubcomponentBundleEdit_object` ([SubcomponentBundleEdit/SubcomponentBundleEdit.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/SubcomponentBundleEdit/SubcomponentBundleEdit.js:32)) | `view_subcomponents` | mismatch (GitHub, answer lines ignored) |
| PUT /api/SubcomponentBundleEdit | `SubcomponentBundleEdit_object` ([SubcomponentBundleEdit/SubcomponentBundleEdit.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/SubcomponentBundleEdit/SubcomponentBundleEdit.js:32)) | `update_subcomponents` | mismatch (clears GitHub and answer lines) |
| GET /api/teaching/report/student | `TeachingReportStudent_object` ([TeachingHome/TeachingReportStudent.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingReportStudent.js:50)) | none (ownership and course check) | matches |
| POST /api/obe/activity/clos | `ObeActivityClos_object` ([Obe/OutcomeTags/ObeActivityClos.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/OutcomeTags/ObeActivityClos.js:32)) | `update_obe_activityclos` | matches |
| POST /api/course/grading/preview | `CourseGradingPreview_object` ([Obe/CourseGradingPreview/CourseGradingPreview.js:28](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/CourseGradingPreview/CourseGradingPreview.js:28)) | `preview_obe_grades` | matches |
| POST /api/obe/course/grading/publish | `ObeCourseGradingPublish_object` ([Obe/GradingPublish/ObeCourseGradingPublish.js:33](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/GradingPublish/ObeCourseGradingPublish.js:33)) | `publish_obe_grades` | mismatch (`acknowledge` never sent) |
| POST /api/obe/course/grading/revert | `ObeCourseGradingRevert_object` ([Obe/GradingPublish/ObeCourseGradingRevert.js:18](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Obe/GradingPublish/ObeCourseGradingRevert.js:18)) | `revert_obe_grades` | matches (empty-rows edge) |
| DELETE /api/crud/subcomponents | `CrudSubcomponents_object` ([Subcomponents/Crud_Objects/Subcomponents.js:280](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Subcomponents/Crud_Objects/Subcomponents.js:280)) | `delete_subcomponents` | matches |
| GET /api/teaching/suggest | `TeachingSuggest_object` ([TeachingHome/TeachingSuggest.js:54](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/TeachingHome/TeachingSuggest.js:54)) | `view_clo` | matches |
| POST /api/uploads | no object exists | n/a | no server route (`own` mode only) |
| POST /api/uploads/start | `UploadsStart_object` ([Uploading/UploadsStart.js:22](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Uploading/UploadsStart.js:22)) | none declared; handler needs `update_subcomponents` | mismatch (WebP, stated limit) |
| PUT {uploadUrl} | no object (storage, not `/api`) | signed link | matches (CORS not verified) |
| POST /api/uploads/complete | `UploadsComplete_object` ([Uploading/UploadsComplete.js:13](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Uploading/UploadsComplete.js:13)) | none declared; ticket check | matches |
| PUT /api/marking/work/:s/:e | no object exists | n/a | no server route |
| DELETE /api/marking/work/:s/:e/photo | no object exists | n/a | no server route (not called in `edarete` mode) |

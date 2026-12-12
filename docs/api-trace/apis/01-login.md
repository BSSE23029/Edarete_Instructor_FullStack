# POST /api/login

Two-step email OTP sign-in. `?step=1` emails a code, `?step=2` checks it and returns the whole session. Called only by the sign-in screen (`LoginScreen`). The server object accepts POST only (both steps).

Shared middleware (19 stages): [00-request-lifecycle.md](../00-request-lifecycle.md). Static reading of Edarete_Node `b8306b5e`; nothing was run.

## 1. Web side

- `sendCode` [LoginScreen.js:189](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/LoginScreen.js:189) (step 1) and `verify` [LoginScreen.js:210](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/LoginScreen.js:210) (step 2) call `loginRequest` [LoginScreen.js:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/LoginScreen.js:167) -> `callApi` [index.js:235](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:235) with `withToken: false` -> `send` [client.js:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:144) -> `seal` [seal.js:26](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/seal.js:26).
- Query: `step` (1 or 2). Body: `email`, `device_name`, `os_version`, `device_identifier`, `platform_version`, plus `otp` on step 2. The device values come from `DEVICE` [LoginScreen.js:42](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/LoginScreen.js:42): `device_name` is the constant `'Android'` for every browser, `os_version` is `navigator.userAgent`.
- Reply: step 1 is ignored. Step 2 reads `raw.otpVerif.access_token`, then `loginSuccess` [index.js:81](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:81) reads `access_token`, `user`, `user_roles_designations_departments`, `user_permissions`; `appRoles` [index.js:28](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:28) filters roles on `role_name`.

## 2. API object

`global.Login_object` [Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:1](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:1). Two entries in `steps`: step 1 [Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:7](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:7), step 2 [Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:72).

| | step 1 | step 2 |
|---|---|---|
| features | multistep, parameters, no pagination | same |
| encryption | `platformEncryption: true` | plus `accessTokenEncryption: false` |
| verification | `otp: true`, `accessToken: false` | same |
| permission | `null` | `null` |
| params | `email` (required, `isValidEmailFormat`), `device_name` (required), both from `req.body` | `otp` (not required), `email`, `device_name` |
| preProcess / query / postProcess | none / empty / none | none / null / none |

`os_version`, `device_identifier` and `platform_version` are not declared. `os_version` is still read by the code-sending function.

## 3. Execution order

The object has no query and no pre or post function. All the work happens in the shared stage `otpVerificationHandler` [Services/Middlewares/config.js:404](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:404), which sets `payload.otpVerif` to the return of the project function below; any throw becomes HTTP 400, `scc: "E42"`, with the error message as description.

### Both steps

1. `loginOtpVerif(req, decryptedPayload, deps)` [Services/SysFunctions/otpVerif.login.project.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/otpVerif.login.project.js:50). If `req.query.step === "2"` go to step 2. Otherwise: if `req.headers.accesstoken` is set and not the string `"null"` it tries `sessionForToken`; else it sends a code. **Any** error in that block is logged and the code send is attempted a second time; the second error propagates. Returns the session or the string `"OTP Sent Successfully"`.

### Step 1 (send code)

2. `OTPGeneration(decryptedPayload)` [Services/SysFunctions/OTPGeneration.js:19](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/OTPGeneration.js:19) (the framework file, not `OTPGeneration.project`). Takes `email`, `device_name`, `os_version`. Returns the code (the caller discards it). Calls, in order:
   1. `newOtpCode()` [Src/HelperFunctions/Authz/otpCode.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpCode.js:29) -> `otpFormat()` [Src/HelperFunctions/Authz/otpCode.js:23](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpCode.js:23): 6 characters with `crypto.randomInt`, digits unless `OTP_FORMAT` is `alnum`.
   2. `testOtpFor(email)` [Src/HelperFunctions/Authz/otpPolicy.js:152](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:152) -> `parseOtpOverrides` [Src/HelperFunctions/Authz/otpPolicy.js:127](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:127), `isTypeableCode` [Src/HelperFunctions/Authz/otpPolicy.js:92](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:92), `isStagingServer` [Src/HelperFunctions/Authz/otpPolicy.js:142](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:142). Returns a fixed code for test accounts (env list, or a hard-coded staging list, not copied here), else `null`. A fixed code skips the cooldown and the email.
   3. Throws `Email is required` if the trimmed email is empty. Looks the user up (Q1); throws `User not found with email <email>`.
   4. `assertMayResend(userId)` [Src/HelperFunctions/Authz/otpPolicy.js:188](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:188) -> `secondsUntilResend` [Src/HelperFunctions/Authz/otpPolicy.js:169](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:169) (Q2) -> `otpResendCooldownSeconds` [Src/HelperFunctions/Authz/otpPolicy.js:108](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:108) (`OTP_RESEND_COOLDOWN_SECONDS`, default 60), `holdsCodeSql` [Src/HelperFunctions/Authz/otpPolicy.js:77](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:77). Throws `Please wait N seconds before requesting a new code.` through `publicError` [Src/HelperFunctions/Authz/otpPolicy.js:113](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:113).
   5. Finds the active device row for (user, `device_name`, `os_version`, platform version 1) (Q3) or inserts one (Q4).
   6. `issueOtp(userId, deviceId, code)` [Src/HelperFunctions/Authz/otpPolicy.js:199](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:199) -> `currentClientIp` [Src/HelperFunctions/RequestGuards/clientIp.js:94](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/RequestGuards/clientIp.js:94), `retireSql` [Src/HelperFunctions/Authz/otpPolicy.js:86](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:86): retires every older code of the user (Q5), inserts the new one (Q6). Returns false if nothing was inserted -> `Failed to assign OTP...`.
   7. `buildOtpEmail(code)` [Services/SysFunctions/EmailTemplates/otpEmail.js:31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/EmailTemplates/otpEmail.js:31) builds subject, HTML and text.
   8. **Email side effect:** `handleSendEmail` [Services/SysFunctions/sendEmail.project.js:54](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/sendEmail.project.js:54) (`sendEmail.project`) -> `sendThroughPool` [Src/HelperFunctions/Mail/mailboxPool.js:182](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Mail/mailboxPool.js:182) tries the configured SMTP mailboxes in order. On success it writes the recipient, subject and **the code itself** to `email_log` on the security database (Q7). It never throws; returns `{sent, error}`.
   9. If not sent: `releaseOtp` [Src/HelperFunctions/Authz/otpPolicy.js:219](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:219) retires the code as `unsent` (Q8), then throws `Could not send the OTP email. Please try again.`

### Step 1 with a saved token (not used by the web: it sends `accesstoken: "null"`)

- `sessionForToken` [Services/SysFunctions/otpVerif.login.project.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/otpVerif.login.project.js:38): runs Q9; no row throws `Invalid access token or device name` (caught, so a code is sent instead). Otherwise `verifyOTP(req, null, payload, 0, {viaDeviceToken: true})`: no code check, no token write.

### Step 2 (check code)

3. `verifyOTP(req, otp, decryptedPayload, updatedFlag = 1)` [Services/SysFunctions/otpVerif.project.js:69](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/otpVerif.project.js:69). Loads the user (Q10; none -> throws), calls `consumeOtp`, then `buildLoginSession`. Its catch rethrows errors marked `otpPublic`; **everything else becomes `Invalid OTP`** (real error only logged).
4. `consumeOtp({userId, otp, deviceName})` [Src/HelperFunctions/Authz/otpPolicy.js:296](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:296) -> `isTypeableCode`, `liveOtpSql` [Src/HelperFunctions/Authz/otpPolicy.js:124](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:124), `codeSql` [Src/HelperFunctions/Authz/otpPolicy.js:74](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:74), `partSql` [Src/HelperFunctions/Authz/otpPolicy.js:71](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:71), `otpValiditySeconds` [Src/HelperFunctions/Authz/otpPolicy.js:103](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:103) (`OTP_TTL_SECONDS`, default 300). Finds the code for this user and `device_name` (Q11), then marks it used (Q12). Throws `Invalid OTP`, or `This code has expired. Please request a new one.`
5. `buildLoginSession(req, userRow, decryptedPayload, {otp, updateToken: true})` [Src/HelperFunctions/Authz/loginSession.js:41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/loginSession.js:41):
   1. Starts ten reads together with `early` [Src/HelperFunctions/Obe/load/parallel.js:28](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/parallel.js:28) and awaits them in order with `inOrder` [Src/HelperFunctions/Obe/load/parallel.js:15](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Obe/load/parallel.js:15): devices (Q13), notifications (Q14), roles (Q15), URDDs (Q16), permissions (Q17), collective permissions (Q18), designations (Q19), departments (Q20), compound roles (Q21).
   2. `selectSignedInUrdd(rows, payload.role)` [Src/HelperFunctions/Authz/signedInUrdd.js:53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/signedInUrdd.js:53): active URDD matching the role name, else lowest id. The web sends no `role`, so lowest active id. None -> `No role assigned to the user...` (which the caller turns into `Invalid OTP`).
   3. `orderRoles` [Src/HelperFunctions/Authz/sessionRoles.js:109](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/sessionRoles.js:109): signed-in role first, then by URDD id.
   4. `generatePayload(userId, user_device[0].user_device_id, otp)` [Services/SysFunctions/generatePayload.project.js:3](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/generatePayload.project.js:3): `{userId, deviceId, OTP, exp: now+360 min, providedPermissions}`.
   5. `accessTokenSecret()` [Src/HelperFunctions/Authz/signingKeys.js:85](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/signingKeys.js:85) -> `keyFor` [Src/HelperFunctions/Authz/signingKeys.js:77](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/signingKeys.js:77) / `problemsWith` [Src/HelperFunctions/Authz/signingKeys.js:53](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/signingKeys.js:53); throws `SigningKeyError` if the key is missing or weak. `generateToken` [Services/SysFunctions/jwtUtils.project.js:3](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/jwtUtils.project.js:3) signs the JWT.
   6. Writes the token to the device row (Q22).
   7. `groupPermissions(urdds, permissionRows)` [Src/HelperFunctions/Authz/sessionRoles.js:117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/sessionRoles.js:117) -> `{urdd: [permission_name]}`. Sets `decryptedPayload.user_id` and `.user_role_designation_department_id`.
   8. `getUserPermissionDetails` [Src/HelperFunctions/PayloadFunctions/LoginStep2/getUserPermissionDetails.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getUserPermissionDetails.js:40) (Q23).
   9. **Permission self-heal side effect:** `healEmptyGrants(userId)` [Src/HelperFunctions/Authz/sessionRoles.js:133](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/sessionRoles.js:133) (off with `URDD_GRANT_SELFHEAL=off`; never throws). Q24; for each active URDD with no grant, `applyRoleDefaultPermissions(urdd)` [Src/HelperFunctions/Authz/roleDefaultPermissions.js:167](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/roleDefaultPermissions.js:167) -> `runQuery` [Src/HelperFunctions/Authz/roleDefaultPermissions.js:38](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/roleDefaultPermissions.js:38), `groupsForRole` [Src/HelperFunctions/Authz/roleDefaultPermissions.js:149](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/roleDefaultPermissions.js:149), `courseGroupsForRole` [Src/HelperFunctions/Authz/courseRoleGrants.js:143](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseRoleGrants.js:143), `withheldForRole` [Src/HelperFunctions/Authz/roleDefaultPermissions.js:119](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/roleDefaultPermissions.js:119) (Q25 to Q27). Its errors are swallowed into a `reason`.
   10. Twelve dashboard functions run in parallel (list below).
   11. Returns the session object (password removed).
6. `withoutPassword(session)` [Services/SysFunctions/otpVerif.login.project.js:74](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/otpVerif.login.project.js:74) deletes `session.user.password`.

### The twelve dashboard functions (step 5.10), each `(req, decryptedPayload)`

| fn | where | returns (key) | queries and helpers |
|---|---|---|---|
| `handleGetRolesByUserIdRequest` | [Src/HelperFunctions/PayloadFunctions/LoginStep2/getRoleByUserId.js:5](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getRoleByUserId.js:5) | `roleData` | Q28 |
| `handleGetUsersData` | [Src/HelperFunctions/PayloadFunctions/LoginStep2/getUserData.js:3](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getUserData.js:3) | `userData`, adds `USER_NAME` | Q29 |
| `GetUserRoleData` | [Src/HelperFunctions/PayloadFunctions/LoginStep2/getUserRoleData.js:3](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getUserRoleData.js:3) | `userRoleData` | Q30 |
| `getStudentData` | [Src/HelperFunctions/PayloadFunctions/LoginStep2/getStudentData.js:8](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getStudentData.js:8) | `studentData` | Q31, `firstTeacherEmployeeIdSql` [Src/HelperFunctions/Authz/courseStaffSql.js:123](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseStaffSql.js:123), `firstTaEmployeeIdSql` [Src/HelperFunctions/Authz/courseStaffSql.js:68](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseStaffSql.js:68), then `tasByCourse` (errors swallowed) |
| `getTeacherData` | [Src/HelperFunctions/PayloadFunctions/LoginStep2/getTeacherData.js:11](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getTeacherData.js:11) | `teacherData` | `courseIdInList`, Q32, `tasByCourse` |
| `getRollNumber` | [Src/HelperFunctions/PayloadFunctions/LoginStep2/getRollNumber.js:4](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getRollNumber.js:4) | `rollNumber` | Q33 |
| `getStudentUserId` | [Src/HelperFunctions/PayloadFunctions/LoginStep2/getStudentUserId.js:13](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getStudentUserId.js:13) | `studentUserId` | Q34 |
| `getStudentSemesterId` | [Src/HelperFunctions/PayloadFunctions/LoginStep2/getStudentSemesterId.js:13](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getStudentSemesterId.js:13) | `studentSemesterId` | Q35 |
| `getTAData` | [Src/HelperFunctions/PayloadFunctions/LoginStep2/getTAData.js:9](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getTAData.js:9) | `taData` | `courseIdInList`, Q36, `tasByCourse` |
| `getEmployeeData` | [Src/HelperFunctions/PayloadFunctions/LoginStep2/getEmployeeData.js:3](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getEmployeeData.js:3) | `EmployeeData` | Q37 |
| `handleGeStudentDashboardRequestRequest` | [Src/HelperFunctions/PayloadFunctions/LoginStep2/getStudentDashboard.js:24](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getStudentDashboard.js:24) | `earliestDeadline` | Q38 with `visibleToSql` [Src/HelperFunctions/Authz/subcomponentVisibility.js:83](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/subcomponentVisibility.js:83) |
| `getCourseSubDomain` | [Src/HelperFunctions/PayloadFunctions/LoginStep2/getCourseSubDomain.js:7](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getCourseSubDomain.js:7) | `Navigation` | Q39, only if there is an `Origin` header (or `currentUrl`) that does not contain `REACT_BASE_URL`; errors swallowed |

Second-level helpers:

- `courseIdInList(urdd)` [Src/HelperFunctions/Authz/staffCourses.js:163](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:163) -> `courseIdsForUrdd` [Src/HelperFunctions/Authz/staffCourses.js:153](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:153) -> `staffSourceRows` [Src/HelperFunctions/Authz/staffCourses.js:95](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:95) (Q40) -> `courseIdsFromRows` [Src/HelperFunctions/Authz/staffCourses.js:147](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:147) -> `scopeCourseIds` [Src/HelperFunctions/Authz/staffCourses.js:58](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:58) -> `parseScope` [Src/HelperFunctions/CourseStaff/courseStaff.js:130](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/CourseStaff/courseStaff.js:130). Returns `"1,2"` or `"NULL"`.
- `tasByCourse(ids)` [Src/HelperFunctions/Authz/courseTeachingStaff.js:151](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseTeachingStaff.js:151) -> `staffByCourse(ids, "TA")` [Src/HelperFunctions/Authz/courseTeachingStaff.js:45](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseTeachingStaff.js:45) (Q41 to Q43) -> `parseScope`.
- `firstTeacherEmployeeIdSql` and `firstTaEmployeeIdSql` use `teacherRoleSql` [Src/HelperFunctions/Authz/courseStaffSql.js:117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseStaffSql.js:117), `taRoleSql` [Src/HelperFunctions/Authz/courseStaffSql.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseStaffSql.js:50) and `hex` [Src/HelperFunctions/Authz/courseStaffSql.js:40](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseStaffSql.js:40).
- Every query goes through `executeQuery` [Services/Integrations/Database/queryExecution.project.js:5](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Integrations/Database/queryExecution.project.js:5) (takes a pooled connection and releases it).

## 4. Failure and success counting

The framework's one-time-code attempt limits are outside this call chain: `consumeOtp` does not increment `otp_failure_count` on a wrong code (it only resets it to 0 on success). Rate limiting by the global API guards is covered in the lifecycle document and was not re-verified here.

## 5. SQL

### Q1. [Services/SysFunctions/OTPGeneration.js:32](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/OTPGeneration.js:32), run by `OTPGeneration`, step 1 always. Bound: `[email]`
```sql
SELECT user_id FROM users WHERE LOWER(TRIM(email)) = LOWER(?)
```

### Q2. [Src/HelperFunctions/Authz/otpPolicy.js:172](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:172), run by `secondsUntilResend`, step 1 unless the account has a fixed test code. Bound: `[userId]`
```sql
SELECT TIMESTAMPDIFF(SECOND, MAX(code.updated_at), NOW()) AS age
       FROM device_otp code
       JOIN user_devices dev ON dev.user_device_id = code.user_device_id
      WHERE dev.user_id = ?
        AND ${holdsCodeSql("code")}
        AND code.status = 'active'
```

`${holdsCodeSql("code")}` expands from:
```js
const holdsCodeSql = (alias) => `${alias}.otp IS NOT NULL AND ${alias}.otp NOT REGEXP '${RETIRED_PATTERN}'`;
```
`RETIRED_PATTERN` is `^(used|replaced|unsent|expired)[|:]` ([Src/HelperFunctions/Authz/otpPolicy.js:67](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:67)).

### Q3. [Services/SysFunctions/OTPGeneration.js:50](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/OTPGeneration.js:50), run by `OTPGeneration`. Bound: `[userId, device_name, os_version, 1]`
```sql
SELECT user_device_id
FROM user_devices
WHERE user_id = ?
  AND device_name = ?
  AND status = 'active'
  AND IFNULL(os_version, '') = ?
  AND IFNULL(platform_version_id, 0) = ?
```

### Q4. [Services/SysFunctions/OTPGeneration.js:67](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/OTPGeneration.js:67), only when Q3 found nothing. Bound: `[userId, null, device_name, 1, os_version]`
```sql
INSERT INTO user_devices (user_id, device_token, device_name, platform_version_id, os_version)
VALUES (?, ?, ?, ?, ?)
```

### Q5. [Src/HelperFunctions/Authz/otpPolicy.js:203](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:203), run by `issueOtp`. Bound: `[ip, userId]`
```sql
UPDATE device_otp
        SET otp = ${retireSql(RETIRED.replaced)}, status = 'inactive', updated_at = NOW()
      WHERE ${holdsCodeSql("device_otp")}
        AND user_device_id IN (SELECT user_device_id FROM user_devices WHERE user_id = ?)
```

`retireSql("replaced")` builds:
```js
function retireSql(state, col = "otp") {
  if (!Object.values(RETIRED).includes(state)) throw new Error(`unknown OTP state: ${state}`);
  return `CONCAT('${state}|', ${col}, IF(LOCATE('|', ${col}) = 0, '||', ''), '|', ?)`;
}
```

### Q6. [Src/HelperFunctions/Authz/otpPolicy.js:211](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:211), run by `issueOtp`. Bound: `[userDeviceId, code, ip]`
```sql
INSERT INTO device_otp (user_device_id, otp, otp_failure_count, status, updated_at)
     VALUES (?, ${LIVE_VALUE_SQL}, 0, 'active', NOW())
```

with
```js
const SENT_AT_SQL = "DATE_FORMAT(NOW(), '%Y-%m-%d %H:%i:%s')";
```
```js
const LIVE_VALUE_SQL = `CONCAT(?, '|', ${SENT_AT_SQL}, '|', ?)`;
```

### Q7. [Services/SysFunctions/sendEmail.project.js:133](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/sendEmail.project.js:133), run by `handleSendEmail` after a successful send, on `securityDB`. Bound: `[email, subject, code]`
```sql
INSERT INTO email_log (recipient_email, subject, content)
VALUES (?, ?, ?)
```

### Q8. [Src/HelperFunctions/Authz/otpPolicy.js:221](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:221), run by `releaseOtp`, only when the email was not sent. Bound: `[ip, userDeviceId, code]`
```sql
UPDATE device_otp
        SET otp = ${retireSql(RETIRED.unsent)}, status = 'inactive', updated_at = NOW()
      WHERE user_device_id = ? AND ${holdsCodeSql("device_otp")} AND ${codeSql("device_otp")} = ?
```

### Q9. [Services/SysFunctions/otpVerif.login.project.js:29](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/otpVerif.login.project.js:29), run by `sessionForToken`. Bound: `[token, email, device_name]`
```sql
SELECT do.otp
  FROM users u
  JOIN user_devices ud ON u.user_id = ud.user_id
  JOIN device_otp do ON ud.user_device_id = do.user_device_id
 WHERE ud.device_token = ? AND u.email = ? AND ud.device_name = ?
```

### Q10. [Services/SysFunctions/otpVerif.project.js:75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/otpVerif.project.js:75), run by `verifyOTP`. Bound: `[email]`
```sql
SELECT u.*, a.attachment_link as user_image 
FROM users u  
LEFT JOIN attachments a ON u.image_attachment_id = a.attachment_id
WHERE u.email = ?
```

### Q11. [Src/HelperFunctions/Authz/otpPolicy.js:300](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:300), run by `consumeOtp`. Bound: `[ttlSeconds, userId, deviceName, code, code]`
```sql
SELECT code.device_otp_id,
            (${liveOtpSql("code")}) AS live
       FROM device_otp code
       JOIN user_devices dev ON dev.user_device_id = code.user_device_id
      WHERE dev.user_id = ?
        AND dev.device_name = ?
        AND ((${holdsCodeSql("code")} AND ${codeSql("code")} = ?)
             OR (code.otp LIKE 'expired|%' AND ${partSql("code", 2)} = ?))
      ORDER BY live DESC, code.device_otp_id DESC
      LIMIT 1
```

with
```js
const partSql = (alias, n) => `SUBSTRING_INDEX(SUBSTRING_INDEX(${alias}.otp, '|', ${n}), '|', -1)`;
```
```js
const codeSql = (alias) => `SUBSTRING_INDEX(${alias}.otp, '|', 1)`;
```
```js
const liveOtpSql = (alias) =>
  `${holdsCodeSql(alias)} AND ${alias}.status = 'active' AND ${alias}.updated_at > NOW() - INTERVAL ? SECOND`;
```

### Q12. [Src/HelperFunctions/Authz/otpPolicy.js:316](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/otpPolicy.js:316), run by `consumeOtp` when Q11 found a live code. Bound: `[ip, device_otp_id, code, ttlSeconds]`. Not exactly 1 affected row -> `Invalid OTP`
```sql
UPDATE device_otp code
        SET code.otp = ${retireSql(RETIRED.used, "code.otp")}, code.status = 'inactive',
            code.otp_failure_count = 0, code.updated_at = NOW()
      WHERE code.device_otp_id = ?
        AND ${codeSql("code")} = ?
        AND ${liveOtpSql("code")}
```

### Q13. [Src/HelperFunctions/Authz/loginSession.js:51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/loginSession.js:51), devices, run by `buildLoginSession`. Bound: `[userId]` (Q13 to Q21 all bind `[userId]`). No `ORDER BY`, no device filter
```sql
SELECT ud.*
FROM users u 
INNER JOIN user_devices ud ON u.user_id = ud.user_id
WHERE u.user_id = ?
```

### Q14. [Src/HelperFunctions/Authz/loginSession.js:70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/loginSession.js:70), notifications
```sql
SELECT n.*
FROM users u 
INNER JOIN user_devices ud ON u.user_id = ud.user_id
INNER JOIN user_device_notifications udn ON ud.user_device_id = udn.user_device_id 
INNER JOIN notifications n ON udn.notification_id = n.notification_id
WHERE u.user_id = ?
```

### Q15. [Src/HelperFunctions/Authz/sessionRoles.js:21](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/sessionRoles.js:21), `ROLES_SQL`
```sql
SELECT  r.*
FROM users u
INNER JOIN user_roles_designations_department urdd ON u.user_id = urdd.user_id
INNER JOIN roles_designations_department rdd ON urdd.role_designation_department_id = rdd.role_designation_department_id
INNER JOIN roles r ON rdd.role_id = r.role_id
WHERE u.user_id = ?
```

### Q16. [Src/HelperFunctions/Authz/signedInUrdd.js:84](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/signedInUrdd.js:84), `SIGNED_IN_URDD_QUERY`
```sql
SELECT urdd.*, r.role_name
FROM users u
INNER JOIN user_roles_designations_department urdd
    ON u.user_id = urdd.user_id
LEFT JOIN roles_designations_department rdd
    ON urdd.role_designation_department_id = rdd.role_designation_department_id
LEFT JOIN roles r
    ON rdd.role_id = r.role_id
WHERE u.user_id = ?
ORDER BY urdd.user_role_designation_department_id
```

### Q17. [Src/HelperFunctions/Authz/sessionRoles.js:30](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/sessionRoles.js:30), `PERMISSIONS_SQL`
```sql
SELECT *
FROM users u
INNER JOIN user_roles_designations_department urdd ON u.user_id = urdd.user_id
INNER JOIN user_role_designation_permissions urdp ON urdd.user_role_designation_department_id = urdp.user_role_designation_department_id
INNER JOIN permissions p ON urdp.permission_id = p.permission_id
WHERE u.user_id = ?
```

### Q18. [Src/HelperFunctions/Authz/sessionRoles.js:39](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/sessionRoles.js:39), `COLLECTIVE_PERMISSIONS_SQL`
```sql
SELECT p.*
FROM users u
INNER JOIN user_roles_designations_department urdd ON u.user_id = urdd.user_id
INNER JOIN user_role_designation_permissions urdp ON urdd.user_role_designation_department_id = urdp.user_role_designation_department_id
INNER JOIN permissions p ON urdp.permission_id = p.permission_id
WHERE u.user_id = ?
```

### Q19. [Src/HelperFunctions/Authz/sessionRoles.js:48](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/sessionRoles.js:48), `DESIGNATIONS_SQL`
```sql
SELECT  d.*
FROM users u
INNER JOIN user_roles_designations_department urdd ON u.user_id = urdd.user_id
INNER JOIN roles_designations_department rdd ON urdd.role_designation_department_id = rdd.role_designation_department_id
INNER JOIN designations d ON rdd.designation_id = d.designation_id
WHERE u.user_id = ?
```

### Q20. [Src/HelperFunctions/Authz/sessionRoles.js:57](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/sessionRoles.js:57), `DEPARTMENTS_SQL`
```sql
SELECT  d.*
FROM users u
INNER JOIN user_roles_designations_department urdd ON u.user_id = urdd.user_id
INNER JOIN roles_designations_department rdd ON urdd.role_designation_department_id = rdd.role_designation_department_id
INNER JOIN departments d ON rdd.department_id = d.department_id
WHERE u.user_id = ?
```

### Q21. [Src/HelperFunctions/Authz/sessionRoles.js:67](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/sessionRoles.js:67), `COMPOUND_ROLES_SQL`
```sql
SELECT
    u.user_id,
    u.email,
    urdd.user_role_designation_department_id,
    r.role_name,
    d.designation_name,
    dept.department_name
FROM users u
INNER JOIN user_roles_designations_department urdd
    ON u.user_id = urdd.user_id
INNER JOIN roles_designations_department rdd
    ON urdd.role_designation_department_id = rdd.role_designation_department_id
LEFT JOIN roles r
    ON rdd.role_id = r.role_id
LEFT JOIN designations d
    ON rdd.designation_id = d.designation_id
LEFT JOIN departments dept
    ON rdd.department_id = dept.department_id
WHERE u.user_id = ?
  AND urdd.status <> 'inactive';
```

### Q22. [Src/HelperFunctions/Authz/loginSession.js:154](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/loginSession.js:154), store the token, step 2 only (not the saved-token path). Bound: `[token, userId, user_device[0].user_device_id]`
```sql
UPDATE user_devices 
SET device_token = ? 
WHERE user_id = ? AND user_device_id = ?
```

### Q23. [Src/HelperFunctions/PayloadFunctions/LoginStep2/getUserPermissionDetails.js:49](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getUserPermissionDetails.js:49), `getUserPermissionDetails`. At login the URDD is always set, so variant (a) runs

(a) acting URDD known, bound `[user_id, urdd]`
```sql
SELECT
    p.permission_name AS PermissionName
FROM
    user_roles_designations_department ur
JOIN
    user_role_designation_permissions urdp
    ON ur.user_role_designation_department_id = urdp.user_role_designation_department_id
JOIN
    permissions p
    ON urdp.permission_id = p.permission_id
WHERE
    ur.user_id = ?
    AND ur.user_role_designation_department_id = ?
    AND ur.status != 'inactive'
    AND urdp.status != 'inactive'
```

(b) [Src/HelperFunctions/PayloadFunctions/LoginStep2/getUserPermissionDetails.js:69](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getUserPermissionDetails.js:69), only a role name known, bound `[user_id, role]`
```sql
SELECT
    p.permission_name AS PermissionName
FROM
    user_roles_designations_department ur
JOIN
    roles_designations_department rdd
    ON rdd.role_designation_department_id = ur.role_designation_department_id
JOIN
    roles r
    ON r.role_id = rdd.role_id
JOIN
    user_role_designation_permissions urdp
    ON ur.user_role_designation_department_id = urdp.user_role_designation_department_id
JOIN
    permissions p
    ON urdp.permission_id = p.permission_id
WHERE
    ur.user_id = ?
    AND LOWER(TRIM(r.role_name)) = LOWER(TRIM(?))
    AND ur.status != 'inactive'
    AND urdp.status != 'inactive'
```

(c) [Src/HelperFunctions/PayloadFunctions/LoginStep2/getUserPermissionDetails.js:96](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getUserPermissionDetails.js:96), neither, bound `[user_id]`
```sql
SELECT
    p.permission_name AS PermissionName
FROM
    user_roles_designations_department ur
JOIN
    user_role_designation_permissions urdp
    ON ur.user_role_designation_department_id = urdp.user_role_designation_department_id
JOIN
    permissions p
    ON urdp.permission_id = p.permission_id
WHERE
    ur.user_id = ?
```

### Q24. [Src/HelperFunctions/Authz/sessionRoles.js:90](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/sessionRoles.js:90), `healEmptyGrants`. Bound: `[userId]`
```sql
SELECT x.user_role_designation_department_id AS urdd
             FROM user_roles_designations_department x
             LEFT JOIN user_role_designation_permissions p
               ON p.user_role_designation_department_id = x.user_role_designation_department_id
            WHERE x.user_id = ?
              AND x.status = 'active'
              AND x.role_designation_department_id IS NOT NULL
            GROUP BY x.user_role_designation_department_id
           HAVING COUNT(p.permission_id) = 0
```

### Q25. [Src/HelperFunctions/Authz/roleDefaultPermissions.js:176](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/roleDefaultPermissions.js:176), per URDD with no grants. Bound: `[urddId]`
```sql
SELECT r.role_name
         FROM user_roles_designations_department u
         JOIN roles_designations_department rdd
           ON rdd.role_designation_department_id = u.role_designation_department_id
         JOIN roles r ON r.role_id = rdd.role_id
        WHERE u.user_role_designation_department_id = ?
        LIMIT 1
```

### Q26. [Src/HelperFunctions/Authz/roleDefaultPermissions.js:209](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/roleDefaultPermissions.js:209), once per default group and per course group of the role. Bound: `[urddId, scope, group, withheld or [""], urddId]`; `scope` is `{"course_id":[]}` for `HOD - Department` and for course groups, else `NULL`
```sql
INSERT INTO user_role_designation_permissions (user_role_designation_department_id, permission_id, included_id)
         SELECT ?, p.permission_id, ?
           FROM permission_groups g
           JOIN permission_groups_permissions gp ON gp.group_id = g.permission_group_id
           JOIN permissions p ON p.permission_id = gp.permission_id
          WHERE g.group_name = ?
            AND g.status <> 'inactive'
            AND p.permission_name NOT IN (?)
            AND NOT EXISTS (SELECT 1 FROM user_role_designation_permissions x
                             WHERE x.user_role_designation_department_id = ?
                               AND x.permission_id = p.permission_id)
```

### Q27. [Src/HelperFunctions/Authz/roleDefaultPermissions.js:240](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/roleDefaultPermissions.js:240), per scoped default group (HOD only). Bound: `[group, '{"course_id":[]}', urddId]`
```sql
UPDATE user_role_designation_permissions up
           JOIN permission_groups_permissions gp ON gp.permission_id = up.permission_id AND gp.status <> 'inactive'
           JOIN permission_groups g ON g.permission_group_id = gp.group_id AND g.group_name = ? AND g.status <> 'inactive'
            SET up.included_id = ?
          WHERE up.user_role_designation_department_id = ? AND up.included_id IS NULL
```

### Q28. [Src/HelperFunctions/PayloadFunctions/LoginStep2/getRoleByUserId.js:6](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getRoleByUserId.js:6). Bound: `[user_id]`
```sql
SELECT
    rdd.role_id as RoleId,
    ur.user_role_designation_department_id as UserroleId,
    r.role_name as RoleName
FROM
    user_roles_designations_department ur
LEFT JOIN 
    roles_designations_department rdd ON ur.role_designation_department_id = rdd.role_designation_department_id
LEFT JOIN 
    roles r ON rdd.role_id = r.role_id
WHERE 
    ur.user_id = ?
```

### Q29. [Src/HelperFunctions/PayloadFunctions/LoginStep2/getUserData.js:4](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getUserData.js:4). Bound: `[user_id]`
```sql
SELECT
    u.user_id as UserId,
    u.email as Email,
    u.first_name as FName,
    u.last_name as LName,
    u.phone_no as Mobile,
    u.address as Address,
    u.gender as Gender,
    u.cnic as Cnic,
    u.father_name as FatherName,
    u.image_attachment_id as ProfileImage,
    u.date_of_birth Birthday,
    u.blood_group as BloodGroup
from
    users u
WHERE
    u.status='active' AND user_id=?
```

### Q30. [Src/HelperFunctions/PayloadFunctions/LoginStep2/getUserRoleData.js:4](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getUserRoleData.js:4). Bound: `[user_id]`
```sql
SELECT
    ur.user_id as UserId,
    rdd.role_id as RoleId,
    ur.user_role_designation_department_id as UserRoleId
FROM
    user_roles_designations_department ur
JOIN
	roles_designations_department rdd
    ON ur.role_designation_department_id = rdd.role_designation_department_id
WHERE
    ur.Status = 'active' AND ur.user_id = ?
```

### Q31. [Src/HelperFunctions/PayloadFunctions/LoginStep2/getStudentData.js:9](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getStudentData.js:9). Bound: `[urdd]`. `${FIRST_TEACHER_SQL_C}` and `${firstTaEmployeeIdSql("c.course_id")}` are the subqueries shown after Q43
```sql
SELECT 
    en.enrollement_id as EnrollementId,
    en.student_semester_id as StudentSemesterId,
    en.grade as Grade,
    en.enrolled_date as EnrolledDate,
    en.group_name as GroupName,
    CONCAT(u.first_name, ' ', u.last_name) AS Student_Name,
    p.program_name as ProgramName,
    p.program_year as ProgramYear,
    d.department_name as DepartmentName,
    en.course_id as CourseId,
    pc.course_name as CourseName,
    -- course_name lives on plannedcourses and is NOT unique: two courses
    -- here are both "Test Course". The code is what distinguishes them to a
    -- student, so the sidebar can label a collision instead of showing two
    -- identical rows. Additive SELECT only.
    c.course_code as CourseCode,
    e_teacher.employee_id AS TeacherId,
    c.course_id,
    (SELECT COUNT(*) 
    FROM enrollements en_sub 
    WHERE en_sub.course_id = en.course_id 
        AND en_sub.status = 'active') AS StudentCount,
    CONCAT(u_teacher.first_name, ' ', u_teacher.last_name) AS TeacherName,
    u_teacher.email AS Teacher_Mail,
    CONCAT(u_ta.first_name, ' ', u_ta.last_name) AS AssistantName,
    u_ta.email AS TA_Mail,
    en.status as Status
    FROM
    enrollements en
    LEFT JOIN
    studentsemesters ss ON ss.student_semester_id = en.student_semester_id
    LEFT JOIN
    semesters s ON ss.semester_id = s.semester_id
    LEFT JOIN
    programs p ON s.program_id = p.program_id
    LEFT JOIN
    departments d ON p.department_id = d.department_id  
    LEFT JOIN
    students stu ON stu.student_user_id = ss.student_user_id
    LEFT JOIN
    user_roles_designations_department ur ON ur.user_role_designation_department_id = stu.urdd_id
    LEFT JOIN 
    users u ON u.user_id = ur.user_id
    LEFT JOIN 
    courses c ON c.course_id = en.course_id
    LEFT JOIN 
    employees e_teacher ON ${FIRST_TEACHER_SQL_C} = e_teacher.employee_id
    LEFT JOIN 
    user_roles_designations_department ur_teacher ON ur_teacher.user_role_designation_department_id = e_teacher.urdd_id
    LEFT JOIN 
    users u_teacher ON ur_teacher.user_id = u_teacher.user_id
    LEFT JOIN 
    employees e_ta ON e_ta.employee_id = ${firstTaEmployeeIdSql("c.course_id")}
    LEFT JOIN 
    user_roles_designations_department ur_ta ON ur_ta.user_role_designation_department_id = e_ta.urdd_id
    LEFT JOIN 
    users u_ta ON ur_ta.user_id = u_ta.user_id
    LEFT JOIN
    plannedcourses pc ON pc.planned_course_id = c.planned_course_id
    WHERE
    en.status = 'active'
    -- THE COURSE MUST BE LIVE TOO. Deleting a course is a soft delete
    -- (courses.status = 'inactive', HelperFunctions/CourseCascade) that
    -- takes its components and subcomponents with it but deliberately
    -- leaves the enrolments alone, so re-activating the course brings the
    -- class back intact. That means an active enrolment in a dead course
    -- is normal, and this list is what the student's sidebar and course
    -- count are built from — without this line an inactive course kept
    -- showing there (TEST-TA-01, 2026-08-30). Same predicate as the
    -- teacher and TA lists beside this file.
    AND c.status = 'active'
    -- ⚠️ RESOLVE THE USER, DO NOT FILTER BY THE SIGN-IN URDD.
    --
    -- ⚠️⚠️ AND KEEP QUESTION MARKS OUT OF THIS COMMENT. mysql2 substitutes
    -- placeholders by scanning the string and does NOT skip SQL comments, so
    -- a question mark written in prose here is counted as a placeholder. An
    -- earlier version of this note quoted the old predicate verbatim; its two
    -- question marks swallowed the single bound parameter, the real
    -- placeholder below was left unbound, and every login died on
    -- ER_PARSE_ERROR inside the OTP verification handler.
    --
    -- This predicate used to match the students row against the URDD the
    -- caller signed in AS. A person holding both a TA and a Student URDD —
    -- normal and supported — then got an EMPTY enrolment list whenever they
    -- signed in as TA, because a TA URDD has no students row of its own.
    --
    -- That list becomes otpVerif.studentData, which the frontend caches once
    -- at login (Utils/loginData/loginData.jsx) and never re-fetches. So
    -- switching to the Student role afterwards updated actionPerformerURDD
    -- but not this list: the sidebar showed the course (a live
    -- /crud/classcomponent call) over a dashboard that could find no
    -- matching enrolment and white-screened on \`.EnrollementId\` of
    -- undefined. Reported on staging for TA urdd 347 / Student urdd 350.
    --
    -- The login response already returns every role's context side by side
    -- — teacherData, taData, EmployeeData — and only this one was filtered
    -- by the sign-in role. Keying on the USER makes it consistent with its
    -- siblings and fixes every client without a frontend release.
    --
    -- This is not a widening of access: the presented URDD still identifies
    -- the caller, it is simply used to find the person rather than to filter
    -- that person's own records.
    AND ur.user_id = (
          SELECT caller.user_id
            FROM user_roles_designations_department caller
           WHERE caller.user_role_designation_department_id = ?
        )
    AND stu.status != 'inactive'
    -- The COURSE's own status was never checked — only the enrolment's and
    -- the student's. Deactivating a course therefore did nothing on the
    -- student side: the enrolment row stays 'active' (it is the course that
    -- ended, not the enrolment), so the course kept appearing in the sidebar
    -- and stayed clickable, with its announcements, assignments and results
    -- all still reachable.
    --
    -- Both levels matter. courses is the offering the student enrolled in;
    -- plannedcourses carries the name shown in the sidebar, so a retired
    -- planned course would otherwise surface a course with no usable title.
    --
    -- These are LEFT JOINs, so a NULL c/pc makes the comparison NULL and the
    -- row drops — which is the behaviour we want: an enrolment whose course
    -- no longer resolves has no name to render and nothing to open.
    AND c.status != 'inactive'
    AND pc.status != 'inactive'
    GROUP BY
    en.enrollement_id,
    en.student_semester_id,
    en.grade,
    en.enrolled_date,
    en.group_name,
    CONCAT(u.first_name, ' ', u.last_name),
    p.program_name,
    p.program_year,
    d.department_name,
    en.course_id,
    pc.course_name,
    e_teacher.employee_id,
    u_teacher.first_name, u_teacher.last_name,
    u_teacher.email,
    u_ta.first_name, u_ta.last_name,
    u_ta.email
```

### Q32. [Src/HelperFunctions/PayloadFunctions/LoginStep2/getTeacherData.js:28](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getTeacherData.js:28). No bound values; `${courseIds}` is the comma list from `courseIdInList` (integers only) or `NULL`
```sql
SELECT
    teachers_users.first_name AS TeacherName,
    assistants_users.first_name AS AssistantName,
    teachers.employee_id AS TeacherId,
    assistants.employee_id AS AssistantId,
    p.program_name AS ProgramName,
    p.program_year AS ProgramYear,
    s.semester_num AS SemesterNum,
    d.department_name AS DepartmentName,
    pc.course_name AS CourseName,
    pc.planned_course_id AS PlannedCourseId,
    pc.credit_hours AS CreditHours,
    c.status AS Status,
    c.course_id AS CourseId,
    COUNT(en.course_id) AS EnrollmentCount
FROM
    courses c
JOIN
    plannedcourses pc ON c.planned_course_id = pc.planned_course_id
LEFT JOIN
    semesters s ON pc.semester_id = s.semester_id
LEFT JOIN
    programs p ON s.program_id = p.program_id
LEFT JOIN
    departments d ON d.department_id = p.department_id    
LEFT JOIN
    employees AS teachers ON ${FIRST_TEACHER_SQL_C} = teachers.employee_id
LEFT JOIN
    employees AS assistants ON assistants.employee_id = ${firstTaEmployeeIdSql("c.course_id")}
LEFT JOIN
    user_roles_designations_department AS teacher_roles 
        ON teachers.urdd_id = teacher_roles.user_role_designation_department_id
LEFT JOIN
    users AS teachers_users ON teacher_roles.user_id = teachers_users.user_id
LEFT JOIN
    user_roles_designations_department AS assistant_roles 
        ON assistants.urdd_id = assistant_roles.user_role_designation_department_id
LEFT JOIN
    users AS assistants_users ON assistant_roles.user_id = assistants_users.user_id
-- enrollements.status is enum('active','inactive'). This said 'approved',
-- which never matches, so EnrollmentCount was 0 on every course
-- ("Total Students - 0" on the teacher course cards).
LEFT JOIN
    enrollements en ON c.course_id = en.course_id 
    AND en.status = 'active'
WHERE
    c.status = 'active'
    AND c.course_id IN (${courseIds})
GROUP BY
teachers_users.first_name,
assistants_users.first_name,
teachers.employee_id,
assistants.employee_id,
p.program_name,
d.department_name,
s.semester_num,
pc.course_name,
pc.planned_course_id,
pc.credit_hours,
c.status,
c.course_id
```

### Q33. [Src/HelperFunctions/PayloadFunctions/LoginStep2/getRollNumber.js:5](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getRollNumber.js:5). Bound: `[user_id]`
```sql
SELECT
  s.reg_num AS RegNum
FROM students s
JOIN user_roles_designations_department x
  ON x.user_role_designation_department_id = s.urdd_id
WHERE x.user_id = ?
  AND s.status <> 'inactive'
  AND x.status <> 'inactive'
ORDER BY s.student_user_id
```

### Q34. [Src/HelperFunctions/PayloadFunctions/LoginStep2/getStudentUserId.js:14](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getStudentUserId.js:14). Bound: `[user_id]`
```sql
SELECT
  s.student_user_id AS StudentUserId
FROM students s
JOIN user_roles_designations_department x
  ON x.user_role_designation_department_id = s.urdd_id
WHERE x.user_id = ?
  AND s.status <> 'inactive'
  AND x.status <> 'inactive'
ORDER BY s.student_user_id
```

### Q35. [Src/HelperFunctions/PayloadFunctions/LoginStep2/getStudentSemesterId.js:14](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getStudentSemesterId.js:14). Bound: `[user_id]`
```sql
SELECT
  ss.student_semester_id AS StudentSemesterId
FROM studentsemesters ss
JOIN students s ON s.student_user_id = ss.student_user_id
JOIN user_roles_designations_department x
  ON x.user_role_designation_department_id = s.urdd_id
WHERE x.user_id = ?
  AND s.status <> 'inactive'
  AND x.status <> 'inactive'
ORDER BY ss.student_semester_id
```

### Q36. [Src/HelperFunctions/PayloadFunctions/LoginStep2/getTAData.js:25](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getTAData.js:25). No bound values; `${courseIds}` as in Q32
```sql
SELECT
    teachers_users.first_name AS TeacherName,
    assistants_users.first_name AS AssistantName,
    teachers.employee_id AS TeacherId,
    assistants.employee_id AS AssistantId,
    pc.course_name CourseName,
    pc.planned_course_id PlannedCourseId,
    pc.credit_hours CreditHours,
    c.status Status,
    c.course_id CourseId
FROM
    courses c
JOIN
    plannedcourses pc ON c.planned_course_id = pc.planned_course_id
LEFT JOIN
    employees AS teachers ON ${FIRST_TEACHER_SQL_C} = teachers.employee_id
LEFT JOIN
    employees AS assistants ON assistants.employee_id = ${firstTaEmployeeIdSql("c.course_id")}
LEFT JOIN
    user_roles_designations_department AS teacher_roles 
        ON teachers.urdd_id = teacher_roles.user_role_designation_department_id
LEFT JOIN
    users AS teachers_users ON teacher_roles.user_id = teachers_users.user_id
LEFT JOIN
    user_roles_designations_department AS assistant_roles 
        ON assistants.urdd_id = assistant_roles.user_role_designation_department_id
LEFT JOIN
    users AS assistants_users ON assistant_roles.user_id = assistants_users.user_id
WHERE
    c.status = 'active'
    AND c.course_id IN (${courseIds})
```

### Q37. [Src/HelperFunctions/PayloadFunctions/LoginStep2/getEmployeeData.js:4](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getEmployeeData.js:4). Bound: `[urdd]`
```sql
SELECT 
  e.employee_id EmployeeId
FROM
  employees e
WHERE
 e.urdd_id=?
```

### Q38. [Src/HelperFunctions/PayloadFunctions/LoginStep2/getStudentDashboard.js:25](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getStudentDashboard.js:25). Bound: `[user_id]`
```sql
SELECT
    pc.course_name AS CourseName,
    c.course_id    AS CourseId,
    sc.end_time    AS EndTime,
    CONCAT(cc.component_name, ' ', sc.sub_component_num) AS SubcomponentName,
    sc.end_time    AS EarliestUpcomingDeadline
FROM subcomponents sc
JOIN classcomponent cc   ON cc.component_id = sc.component_id AND cc.status = 'active'
JOIN courses c           ON c.course_id = cc.course_id        AND c.status  = 'active'
LEFT JOIN plannedcourses pc ON pc.planned_course_id = c.planned_course_id
JOIN enrollements e      ON e.course_id = c.course_id         AND e.status  = 'active'
JOIN studentsemesters ss ON ss.student_semester_id = e.student_semester_id AND ss.status != 'inactive'
JOIN students s          ON s.student_user_id = ss.student_user_id         AND s.status  != 'inactive'
-- decryptedPayload.user_id is a USER id; the record is the person's through
-- its role. (This compared s.student_user_id — the students key — with it,
-- so imported students never saw a deadline, or saw another student's.)
JOIN user_roles_designations_department x
  ON x.user_role_designation_department_id = s.urdd_id AND x.status != 'inactive'
WHERE x.user_id = ?
  AND sc.status = 'active'
  AND sc.end_time IS NOT NULL
  AND sc.end_time > NOW()
  -- Not an item shown to other students only (subcomponentVisibility.js).
  AND ${visibleToSql("sc.config", "s.urdd_id")}
ORDER BY sc.end_time ASC
LIMIT 1
```

`${visibleToSql("sc.config", "s.urdd_id")}` is built by:
```js
function visibleToSql(configCol, urddSql) {
  const list = `(CASE WHEN JSON_VALID(${configCol}) THEN COALESCE(JSON_EXTRACT(${configCol}, '$.${KEY}'), JSON_EXTRACT(${configCol}, '$[0].${KEY}')) END)`;
  return `(${list} IS NULL OR JSON_LENGTH(${list}) = 0 OR JSON_CONTAINS(${list}, JSON_QUOTE(CAST(${urddSql} AS CHAR))))`;
}
```

### Q39. [Src/HelperFunctions/PayloadFunctions/LoginStep2/getCourseSubDomain.js:13](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getCourseSubDomain.js:13), conditional (see table). A value `[urdd]` is passed although the text has no placeholder
```sql
SELECT 
    c.course_id AS CourseId,
    pc.course_name AS CourseName ,
    c.course_sub_domain_prefix AS CourseSubDomainPrefix,
    e.employee_id AS EmployeeId,
    e.personal_domain_url AS PersonalDomailUrl
FROM
    courses c 
LEFT JOIN 
    plannedcourses pc ON c.planned_course_id = pc.planned_course_id 
LEFT JOIN 
    employees e ON ${FIRST_TEACHER_SQL_C} = e.employee_id 
LEFT JOIN
    user_roles_designations_department urdd ON urdd.user_role_designation_department_id = e.urdd_id
LEFT JOIN 
    users u ON urdd.user_id = u.user_id 
WHERE 
    c.course_sub_domain_prefix LIKE CONCAT('%', e.personal_domain_url, '%');
```

### Q40. [Src/HelperFunctions/Authz/staffCourses.js:87](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/staffCourses.js:87), `STAFF_SOURCE_SQL`, run by `staffSourceRows` (once for `getTeacherData`, once for `getTAData`). Bound: `[urdd, urdd]`
```sql
SELECT 'scope' AS kind, included_id, NULL AS course_id
       FROM user_role_designation_permissions
      WHERE user_role_designation_department_id = ?
        AND status != 'inactive'
        AND included_id IS NOT NULL
```

`UNION ALL`

```sql
SELECT 'assigned' AS kind, NULL AS included_id, ra.scope_id AS course_id
       FROM role_assignments ra
       JOIN courses c ON c.course_id = ra.scope_id
      WHERE ra.urdd_id = ?
        AND ra.scope_type = 'course'
        AND ra.status != 'inactive'
        AND c.status = 'active'
```

### Q41. [Src/HelperFunctions/Authz/courseTeachingStaff.js:84](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseTeachingStaff.js:84), `staffByCourse`, when at least one course id. Bound: course ids. `${PERSON.replace(...)}` is the join block below, `${ph}` one `?` per id
```sql
SELECT ra.scope_id AS course_id, ra.urdd_id AS urdd,
              r.role_name, u.first_name, u.last_name, u.email
         FROM role_assignments ra
         ${PERSON.replace("%URDD%", "ra.urdd_id")}
        WHERE ra.scope_type = 'course'
          AND ra.status != 'inactive'
          AND ra.scope_id IN (${ph})
```

```sql
JOIN user_roles_designations_department urdd
  ON urdd.user_role_designation_department_id = %URDD%
 AND urdd.status != 'inactive'
JOIN roles_designations_department rdd
  ON rdd.role_designation_department_id = urdd.role_designation_department_id
JOIN roles r ON r.role_id = rdd.role_id
JOIN users u ON u.user_id = urdd.user_id AND u.status != 'inactive'
```

### Q42. [Src/HelperFunctions/Authz/courseTeachingStaff.js:94](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseTeachingStaff.js:94), same call. No bound values
```sql
SELECT up.user_role_designation_department_id AS urdd, up.included_id,
              r.role_name, u.first_name, u.last_name, u.email
         FROM user_role_designation_permissions up
         ${PERSON.replace("%URDD%", "up.user_role_designation_department_id")}
        WHERE up.status != 'inactive'
          AND up.included_id IS NOT NULL
```

### Q43. [Src/HelperFunctions/Authz/courseTeachingStaff.js:123](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/courseTeachingStaff.js:123), same call. Bound: course ids
```sql
SELECT ra.urdd_id, ra.scope_id AS course_id
       FROM role_assignments ra
      WHERE ra.scope_type = 'course'
        AND ra.status = 'inactive'
        AND ra.scope_id IN (${ph})
        AND NOT EXISTS (
          SELECT 1 FROM role_assignments live
           WHERE live.urdd_id = ra.urdd_id
             AND live.scope_type = 'course'
             AND live.scope_id = ra.scope_id
             AND live.status != 'inactive'
        )
```

### Subquery builders used in Q31, Q32, Q36, Q39
```js
function taRoleSql(assignmentAlias) {
  identifier(assignmentAlias, "assignment alias");
  return `LOWER(TRIM(${assignmentAlias}.assignment_role)) IN (${TA_ROLES.map(hex).join(", ")})`;
}
```
```js
function firstTaEmployeeIdSql(courseIdExpr) {
  identifier(courseIdExpr, "course id expression");
  const inactive = hex("inactive");
  return (
    "(SELECT e_ta.employee_id" +
    " FROM role_assignments ra_ta" +
    ` JOIN employees e_ta ON e_ta.urdd_id = ra_ta.urdd_id AND e_ta.status <> ${inactive}` +
    " JOIN user_roles_designations_department u_ta" +
    ` ON u_ta.user_role_designation_department_id = ra_ta.urdd_id AND u_ta.status <> ${inactive}` +
    ` WHERE ra_ta.scope_type = ${hex("course")}` +
    ` AND ra_ta.scope_id = ${courseIdExpr}` +
    ` AND ra_ta.status = ${hex("active")}` +
    ` AND ${taRoleSql("ra_ta")}` +
    " ORDER BY ra_ta.role_assignment_id LIMIT 1)"
  );
}
```
```js
function teacherRoleSql(assignmentAlias) {
  identifier(assignmentAlias, "assignment alias");
  return `NOT (${taRoleSql(assignmentAlias)})`;
}

/** Scalar subquery: the course's first teacher as an employee id, or NULL. */
function firstTeacherEmployeeIdSql(courseIdExpr) {
  identifier(courseIdExpr, "course id expression");
  const inactive = hex("inactive");
  return (
    "(SELECT e_te.employee_id" +
    " FROM role_assignments ra_te" +
    ` JOIN employees e_te ON e_te.urdd_id = ra_te.urdd_id AND e_te.status <> ${inactive}` +
    " JOIN user_roles_designations_department u_te" +
    ` ON u_te.user_role_designation_department_id = ra_te.urdd_id AND u_te.status <> ${inactive}` +
    ` WHERE ra_te.scope_type = ${hex("course")}` +
    ` AND ra_te.scope_id = ${courseIdExpr}` +
    ` AND ra_te.status = ${hex("active")}` +
    ` AND ${teacherRoleSql("ra_te")}` +
    " ORDER BY ra_te.role_assignment_id LIMIT 1)"
  );
}
```

### Tables

- Read: `users`, `attachments`, `user_devices`, `device_otp`, `user_device_notifications`, `notifications`, `roles`, `user_roles_designations_department`, `roles_designations_department`, `designations`, `departments`, `permissions`, `user_role_designation_permissions`, `permission_groups`, `permission_groups_permissions`, `enrollements`, `studentsemesters`, `semesters`, `programs`, `students`, `courses`, `plannedcourses`, `employees`, `role_assignments`, `subcomponents`, `classcomponent`.
- Written: `user_devices` (insert on step 1, `device_token` on step 2), `device_otp` (retire, insert, use up), `user_role_designation_permissions` (self-heal only), `email_log` (security database).

## 6. Response, refusals, mismatches

- Step 1: `payload.otpVerif` is `"OTP Sent Successfully"`.
- Step 2: `payload.otpVerif` has `user_id`, `user`, `device_name`, `access_token`, `user_roles_designations_departments`, `user_devices`, `user_devices_notifications`, `user_roles`, `user_permissions`, `collective_user_permissions`, `user_departments`, `user_designations`, `permissionTypes`, `roleData`, `userData`, `userRoleData`, `studentData`, `rollNumber`, `studentUserId`, `teacherData`, `taData`, `EmployeeData`, `studentSemesterId`, `extractedUserRoleId`, `earliestDeadline`, `Navigation` ([Src/HelperFunctions/Authz/loginSession.js:209](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/loginSession.js:209)). `return` is empty.
- Refusals (HTTP 400, `E42`): `Invalid OTP`, expired-code message, cooldown message, `User not found with email ...` (step 1 only; step 2 relabels it), mail failure message. Parameter validation runs after this stage in the pipeline, so a bad email format is not refused before a code is attempted.
- Web and server keys match. The web reads 4 of the roughly 26 session keys.

Findings from reading this chain:

1. The token is written to, and carries the id of, `user_device[0]` from Q13 (no `ORDER BY`, no filter on `device_name`), not necessarily the device that signed in ([Src/HelperFunctions/Authz/loginSession.js:149](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Authz/loginSession.js:149)).
2. The sign-in code is stored in clear in `email_log.content` on the security database ([Services/SysFunctions/sendEmail.project.js:137](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/sendEmail.project.js:137)).
3. The code is also placed in the signed (not encrypted) token payload as `OTP` ([Services/SysFunctions/generatePayload.project.js:5](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/generatePayload.project.js:5)). It is already used up by then.
4. Q39's result is filtered on `course.course_sub_domain_prefix` but selected as `CourseSubDomainPrefix` ([Src/HelperFunctions/PayloadFunctions/LoginStep2/getCourseSubDomain.js:43](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PayloadFunctions/LoginStep2/getCourseSubDomain.js:43)), so any returned row would throw and `Navigation` would be undefined (swallowed). The web does not read it.
5. Step 1 tells the caller whether an email address has an account.

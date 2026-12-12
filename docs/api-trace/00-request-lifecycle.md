# The life of one request (edarete mode)

Web app (`VITE_BACKEND=edarete`) to Edarete_Node and back.

**How to read the references**

- Linked refs are web code in this repo, as in the working tree when written (`client.js` had uncommitted changes, so line numbers may move).
- Plain `code` refs are **Edarete_Node at `origin/stagging` `b8306b5e`** (read from a snapshot, never run). Everything about the server describes that commit. Env values of a deployed server are not verified.

The pipeline has **19 stages** (8 PreProcessing, 9 Processing, 2 PostProcessing): [Services/Middlewares/config.js:650-685](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:650). The knowledge doc [.claude/knowledge/system_context/02_request_pipeline.md](../../../Edarete_Node-trace/.claude/knowledge/system_context/02_request_pipeline.md) in Edarete_Node is stale (it says 16 stages and was verified at an older commit). Trust the code.

## Diagram

```mermaid
sequenceDiagram
    participant S as Screen or hook
    participant C as callApi
    participant X as send and seal
    participant V as Vite proxy
    participant E as Express global and guards
    participant P as 19-stage pipeline
    participant DB as MySQL

    S->>C: callApi(request)
    C->>X: add token and urdd
    X->>X: encrypt inner, then outer envelope
    X->>V: fetch /api/path?version=1.0
    V->>E: forward, Origin header removed
    alt guard refuses (CORS, rate limit, filter, session)
        E-->>X: error, pipeline never runs
    else
        E->>P: middlewareHandler
        P->>DB: api_logs, session, permission, endpoint queries
        alt a stage throws
            P-->>X: HTTP error, payload not encrypted
        else
            P->>P: encrypt payload with the request's inner key
            P-->>X: 200 envelope, maybe x-new-accesstoken
        end
    end
    X->>X: decodeReply, check return.error, unwrap return
    X-->>C: data, total, raw, newToken
    C->>C: rotate token, or logout on 401
    C-->>S: result or ApiError
```

## A. Web side, before sending

### A1. Screen or hook

Screens call `callApi({ path: PATHS.x, method, query, body })`. GETs usually go through the [`useApi` hook](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/data/useApi.js:71). Server paths are listed in [`PATHS`](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:19).

### A2. `callApi` ([store/index.js:235](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:235))

- Reads the token and the chosen role from Redux. The role id becomes `urdd` ([:236-249](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:236)).
- Calls `send`. A GET that fails with status 0 (offline or timeout) is retried once after 1 s. Other methods are never repeated ([:254-263](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:254)).

### A3. `send` ([api/client.js:144](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:144)), steps 1-3

1. Copies the body and adds `actionPerformerURDD` when a role is set ([:153-160](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:153)).
2. Builds the options ([:162-188](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:162)):
   - Inner key is `token + PLATFORM_KEY`, or `PLATFORM_KEY` alone for login (`withToken: false`) ([:163](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:163)).
   - Header `accesstoken: String(token)`, so it is the text `null` before sign-in ([:169](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:169)).
   - POST and PUT put `{ encryptedRequest }` in the body. GET and DELETE put it in the `encryptedrequest` header ([:170-175](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:170)).
3. `fetch` with a 30 s abort ([:54](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:54), [:190-205](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:190)). The URL is `BASE_URL + path + ?version=1.0&...`, and empty query values are dropped ([:73-85](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:73)). The role is not in the query, only inside the sealed payload.

Photo uploads in edarete mode use `callApi` for `/uploads/start` and `/uploads/complete`, but send the bytes straight to a signed storage URL with no sealing ([store/index.js:324-334](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:324), [client.js:281](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:281)).

### A4. Sealing ([api/seal.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/seal.js:26))

- AES-ECB with PKCS7. The key is cut or zero-padded to exactly 32 characters ([:11-15](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/seal.js:11)).
- Inner layer: `AES(payload, innerKey)`.
- Outer layer: `AES({ reqData, encryptionDetails: { PlatformName, PlatformVersion } }, SECRET_KEY)` ([:26-36](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/seal.js:26)).
- Key settings come from Vite env variables ([config/env.js:12-16](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/config/env.js:12)), so they ship in the browser bundle.

> **Security note (inferred from code, not tested).** Because the key is cut to 32 characters (server too: [Services/SysFunctions/Encryption/aes.js:4-11](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/Encryption/aes.js:4)) and the token comes first, the inner key for a signed-in request is only the start of the JWT. Tokens are signed with the library default algorithm ([Services/SysFunctions/jwtUtils.js:74](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/jwtUtils.js:74)), and the first 32 characters of such a JWT are its fixed header, the same for every user. So `PLATFORM_KEY` never reaches the key, and the inner layer should not be treated as a secret per user or per platform. Authentication rests on the token check, not on this encryption.

### A5. Vite proxy ([vite.config.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/vite.config.js:9))

- `/api` and `/uploads` go to `API_TARGET` with `changeOrigin` ([:9-12](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/vite.config.js:9), [:26](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/vite.config.js:26)).
- In edarete mode it removes the `Origin` header, because the server refuses unlisted origins and accepts requests with none ([:15-19](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/vite.config.js:15); server: [Src/Config/Security/securityConfig.js:106](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Config/Security/securityConfig.js:106), [:124-131](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Config/Security/securityConfig.js:124)).
- This is the dev server only. Setting `VITE_API_URL` skips it ([env.js:10](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/config/env.js:10)), and then CORS applies ([Src/Config/Security/securityConfig.js:86-101](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Config/Security/securityConfig.js:86)). The CORS options list no `exposedHeaders` ([:124-136](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Config/Security/securityConfig.js:124)), so a cross-origin page could not read `x-new-accesstoken`.

## B. Edarete_Node

### B1. Process entry and global middleware

The entry is [index.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/index.js). `prepareProcess` loads `.env` first ([index.js:20](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/index.js:20), [Src/Bootstrap/processSetup.project.js:18-31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Bootstrap/processSetup.project.js:18)). `start()` then mounts things in this order ([index.js:36-61](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/index.js:36)). [Src/app.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/app.js) is not used by this entry.

| Order | What | Where | Can answer with |
|---|---|---|---|
| 1 | Trusted proxies, real client IP into `req.ip` | [Src/Bootstrap/projectRoutes.project.js:20-22](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Bootstrap/projectRoutes.project.js:20) | |
| 2 | Bandwidth counter | [projectRoutes.project.js:25-26](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Bootstrap/projectRoutes.project.js:25) | |
| 3 | `express.json`, 50 MB default, keeps `req.rawBody` | [projectRoutes.project.js:33-36](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Bootstrap/projectRoutes.project.js:33) | body parse errors |
| 4 | `rateLimitIdentity`: limiter bucket per user, else per IP and user agent | [projectRoutes.project.js:39](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Bootstrap/projectRoutes.project.js:39), [Src/HelperFunctions/RequestGuards/sessionGate.js:45-51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/RequestGuards/sessionGate.js:45) | |
| 5 | CORS | [Src/Config/Security/securityConfig.js:236](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Config/Security/securityConfig.js:236) | 403 for an unlisted origin |
| 6 | Rate limit, 100 per minute | [securityConfig.js:214-220](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Config/Security/securityConfig.js:214), [:238](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Config/Security/securityConfig.js:238) | 429 with a plain text body |
| 7 | Request log file (redacted), helmet headers, raw octet-stream parser, 401 recorder | [securityConfig.js:239-264](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Config/Security/securityConfig.js:239) | |
| 8 | `user_activity` row after the response (`/api`) | [projectRoutes.project.js:44](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Bootstrap/projectRoutes.project.js:44), [Src/HelperFunctions/RequestLogging/requestActivityLogger.js:98-164](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/RequestLogging/requestActivityLogger.js:98) | |
| 9 | Routes outside `/api` (marking upload, compile, IDE, recordings, proxy, assets) and lab relay routes | [projectRoutes.project.js:47-59](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Bootstrap/projectRoutes.project.js:47), [Src/Bootstrap/realtime.project.js:19-23](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Bootstrap/realtime.project.js:19) | whether any of them also matches an `/api` path is not verified |
| 10 | `/api` guards, in this order: outbound context, client IP context, `fitActivityColumns`, `rejectUnsafeFilters`, `requireSession` | [Src/Bootstrap/apiGuards.project.js:21-25](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Bootstrap/apiGuards.project.js:21) | see below |
| 11 | `multer` in memory, any files | [Src/Routes/dynamicRoutes.js:5-11](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Routes/dynamicRoutes.js:5) | |
| 12 | `middlewareHandler` for `/api` | [dynamicRoutes.js:14-16](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Routes/dynamicRoutes.js:14) | |

The guards that reject:

- `rejectUnsafeFilters`: 400 `E22` for a bad filter column, operator or `sort_by` ([Src/HelperFunctions/RequestGuards/requestShape.js:46-67](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/RequestGuards/requestShape.js:46)).
- `requireSession`: if the object needs a token (`verification.accessToken` or `communication.encryption.accessToken`) and the `accesstoken` header is missing, expired or badly signed, 401 `E500` ([sessionGate.js:72-84](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/RequestGuards/sessionGate.js:72)). It reads the first `versionData` entry and first platform entry ([:61-70](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/RequestGuards/sessionGate.js:61)). If the guard itself throws, the request goes on ([:85-87](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/RequestGuards/sessionGate.js:85)).

`fitActivityColumns` only trims the user agent and URL to 100 characters ([requestShape.js:25-34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/RequestGuards/requestShape.js:25)).

### B2. The pipeline loop

`middlewareHandler` ([Services/Middlewares/middlewares.js:43-148](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/middlewares.js:43)) creates fresh `decryptedPayload` (request data), `apiObject` (endpoint config) and `payload` (reply) objects ([:44-47](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/middlewares.js:44)), then awaits each stage as `(req, res, decryptedPayload, apiObject, payload)` ([:54-76](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/middlewares.js:54)). `res.earlyExit` stops the loop ([:66](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/middlewares.js:66), [:75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/middlewares.js:75)). A throw goes to the error path (C2). `/api` is stripped from `req.path` by the mount, so `/api/teaching/home` resolves as `/teaching/home`.

"Always" below means there is no config switch. Errors not given a status or code default to **500 `E99`** ([config.js:11-25](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:11)), though known MySQL errors are reclassified ([Services/SysFunctions/errorClassification.js:1-16](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/errorClassification.js:1)). All [config.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js) refs are [Services/Middlewares/config.js](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js).

### B3. PreProcessing

**1. `apiLogCapture`** ([Services/Middlewares/ApiLogger/apiLogCapture.js:72](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/ApiLogger/apiLogCapture.js:72))
- Reads: method, URL, IP, headers (redacted). Writes: an `api_logs` row (main and security DB, or a local queue), encrypted fields, `_apiLogStart`.
- Skipped: for `/logs`, or when `DB_ENCRYPTION_KEY` is unset ([:75-82](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/ApiLogger/apiLogCapture.js:75)).
- Rejects: nothing by design. Insert failures are swallowed.

**2. `getApiObjectHandler`** ([config.js:119](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:119))
- Reads: `req.path`, turned into `global.<Name>_object` ([config.js:88-107](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:88)), and its `templateName`. Writes: `apiObject`, the template deep-merged with the object ([:131-146](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:131)).
- Skipped: always runs.
- Rejects: 404 `E50` "API Object not found".

**3. `handleVersionCheckingHandler`** ([config.js:162](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:162))
- Reads: `?version`, `?step` ([Services/Middlewares/VersionCheck/versionChecker.js:8-17](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/VersionCheck/versionChecker.js:8)). Writes: replaces `apiObject` with `{ platform, data, response, config }` of that step.
- Skipped: always runs.
- Rejects: 400 `E22` for a bad or unknown version or step ([Services/SysFunctions/apiVersionMatch.project.js:26-31](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/apiVersionMatch.project.js:26), [:87-117](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/apiVersionMatch.project.js:87)).

**4. `apiGeneratorHandler`** ([config.js:256](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:256))
- Reads: `req.method`, `?id`. Writes: the generated CRUD operation (List, View, Add, Update, Delete) into `apiObject` ([Services/SysFunctions/ApiObjectFunctions/ApiObjectsGenerator.js:19-41](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/ApiObjectFunctions/ApiObjectsGenerator.js:19)).
- Skipped: unless `data.apiInfo.utilityFunctions.crudFunction === "crudApiGenerator"`.
- Rejects: 500 `E99`.

**5. `platformConfigHandler`** ([config.js:214](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:214))
- Reads: `apiObject.platform`, `req.ip`, `Origin`, and for named-platform entries the `PlatformName` from the outer envelope ([:200-207](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:200)). Writes: `apiObject.config`, the first matching entry ([Services/Middlewares/PlatformCheck/platformHandler.js:40-52](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/PlatformCheck/platformHandler.js:40)).
- Skipped: no `platform` list means the step's own `config`.
- Rejects: 400 `E51` unsupported platform or origin. 500 `E99` for a badly written API object.

**6. `deviceHeadersValidator`** ([Services/Middlewares/DeviceHeaders/validateDeviceHeaders.js:80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/DeviceHeaders/validateDeviceHeaders.js:80))
- Reads: `x-client-*`, `x-app-*`, language, IP, user agent. Writes: `req.deviceContext`, `decryptedPayload.deviceContext`.
- Skipped: always runs, but only enforces when `DEVICE_HEADERS_MODE` is `strict`, or `guest` on guest paths. The default is `lax` ([:64-69](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/DeviceHeaders/validateDeviceHeaders.js:64)). The web app sends none of these headers.
- Rejects: 400 `E10` ([:71-90](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/DeviceHeaders/validateDeviceHeaders.js:71)).

**7. `encryptionHandler`** ([config.js:311](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:311))
- Encrypted (`config.communication.encryption`): `handleEncryption` ([Services/Middlewares/PlatformCheck/platformEncryption.js:97](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/PlatformCheck/platformEncryption.js:97)) reads the `encryptedrequest` header, else `body.encryptedRequest`, and opens it with `SECRET_KEY` ([:37-65](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/PlatformCheck/platformEncryption.js:37)). The inner key is `accesstoken` (if `encryption.accessToken`) + `plainKey` + the platform version's key looked up in the DB (if `platformEncryption`) ([:111-158](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/PlatformCheck/platformEncryption.js:111)). It then decrypts `reqData` ([:159-161](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/PlatformCheck/platformEncryption.js:159)).
- Plain: merges the `reqdata` header and then `req.body` ([config.js:323-326](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:323)).
- Writes: `decryptedPayload` (payload keys, `encryptionKey`, `PlatformName`, `PlatformVersion`, `_clientPayload` for the log). Client keys starting with `_` and server-owned keys such as `userId` are dropped ([config.js:276-307](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:276)).
- Skipped: always runs. The config flag only picks the branch.
- Rejects: **500 `E99`** with a description starting `SSC: E40 => Decryption Error` ([platformEncryption.js:68-75](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/PlatformCheck/platformEncryption.js:68)). The `E40` and `E10` codes are only inside the text.

**8. `requestMethodValidator`** ([config.js:337](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:337))
- Reads: `data.requestMetaData.requestMethod`, `req.method`. Writes: nothing.
- Skipped: always runs.
- Rejects: 405 `E52` "Incorrect Request Method". It runs after decryption.

### B4. Processing

**9. `execReqProcessFuncs`** ([config.js:73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:73))
- Reads and writes `decryptedPayload`: `selectFilter` turns dropdown `{ value, label }` objects into `value` ([Src/HelperFunctions/PreProcessingFunctions/selectFilter.js:1-35](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/PreProcessingFunctions/selectFilter.js:1)).
- Skipped: always runs.
- Rejects: 500 `E99`.

**10. `accessTokenValidator`** ([config.js:360](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:360))
- Reads: `accesstoken` header. `validateToken` ([Services/Middlewares/TokenValidation/validateToken.js:9](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/TokenValidation/validateToken.js:9)) checks signature and expiry, then the stored session: device row and user must be active ([Services/SysFunctions/sessionCheck.project.js:56-60](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/sessionCheck.project.js:56), [:126-158](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/sessionCheck.project.js:126)). `TOKEN_SESSION_CHECK` is `active` by default, `exact` also compares the stored token, `off` skips the check ([:48-51](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/sessionCheck.project.js:48)).
- Writes: `userId`, `deviceId`, `decodedToken`, `accessToken`, `updatedToken`, `_needsRefresh` ([config.js:388-398](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:388)), and a `user_activity` row after the response ([validateToken.js:50-62](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/TokenValidation/validateToken.js:50)).
- Renewal: see C3.
- Skipped: unless `config.verification.accessToken`.
- Rejects: 401 `E500` "Token is no longer valid for this device" or "Invalid token device binding" ([sessionCheck.project.js:91-99](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/sessionCheck.project.js:91)). Other token errors are rethrown raw and become 500 `E99` ([config.js:400-402](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:400)), but `requireSession` normally answers 401 first.

**11. `otpVerificationHandler`** ([config.js:404](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:404))
- Reads: `?step`, email, `otp`, `accesstoken` ([Services/SysFunctions/otpVerif.login.project.js:50-71](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/otpVerif.login.project.js:50)). Step 1 signs in with a stored device token or sends a code. Step 2 verifies the code.
- Writes: `decryptedPayload.otpVerif`, `payload.otpVerif`.
- Skipped: unless `config.verification.otp` (the login object has it: [Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:23](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/Apis/ProjectSpecificApis/Login/Custom_Objects/LoginWithOTP/login.js:23)).
- Rejects: 400 `E42` by default (the thrown error's own status or code wins).

**12. `actionPerformerValidator`** ([config.js:428](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:428))
- Reads: `actionPerformerURDD` from query or payload ([Services/Middlewares/PermissionCheck/actionPerformer.js:8-12](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/PermissionCheck/actionPerformer.js:8)). Writes: `decryptedPayload._actionPerformerURDD` on token-verified APIs ([:125-131](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/PermissionCheck/actionPerformer.js:125)).
- Skipped: checks nothing when no URDD is supplied ([:84](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/PermissionCheck/actionPerformer.js:84)).
- Rejects: 400 `E22` not a positive integer. 403 `E41` not an active role of the token's user, or a permission API with no token ([:88-116](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/PermissionCheck/actionPerformer.js:88)).

**13. `permissionHandler`** ([config.js:444](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:444))
- Reads: `data.requestMetaData.permission`, URDD, and optionally `providedPermissions` in the token. Writes: `decryptedPayload.permission_results`, which is the row filters for GET and `null` otherwise ([Services/Middlewares/PermissionCheck/permissionChecker.js:134-252](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/PermissionCheck/permissionChecker.js:134)).
- Skipped: no `permission` sets `permission_results = null`.
- Rejects: 403 `E41` when the role lacks the permission ([:200-205](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/PermissionCheck/permissionChecker.js:200)). Missing URDD or DB errors: 403 `E31`.
- Note: `permissionHandler` passes no path argument ([config.js:448](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:448)), so the email-based `/login` branch in the checker ([permissionChecker.js:146](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/PermissionCheck/permissionChecker.js:146)) is not reached from the pipeline.

**14. `fileHandlerExecutor`** ([config.js:464](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:464))
- Reads: `config.file` (`upload` or `download`). Writes: sends its own reply and sets `res.earlyExit` ([Services/Integrations/FileHandling/fileHandler.js:40-73](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Integrations/FileHandling/fileHandler.js:40)). That reply is not encrypted, and stages 15-19 do not run.
- Skipped: unless `config.file`.
- Rejects: `E22`, 400 for a config error, else 500.

**15. `parameterValidator`** ([config.js:483](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:483))
- Reads: `data.parameters.fields`, values from `decryptedPayload` then query ([Services/Middlewares/ParameterValidation/validateParamatersMiddleware.js:6-34](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/ParameterValidation/validateParamatersMiddleware.js:6)). Writes: nothing.
- Skipped: no `data.parameters`.
- Rejects: 400 `E99` for a missing required parameter or a failed or unknown validation.

**16. `preProcessHandler`** ([config.js:517](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:517))
- Reads and writes: runs each `data.apiInfo.preProcessFunctions` in turn and stores the result at `decryptedPayload[fn.name]`.
- Skipped: when the list is empty.
- Rejects: whatever the function throws, default 500 `E99`.

**17. `queryResolverHandler`** ([config.js:498](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:498))
- Reads: `data.apiInfo.query`, payload, query string, `permission_results`. `queryResolver` ([Services/Middlewares/QueryResolver/queryResolver.js:659](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/QueryResolver/queryResolver.js:659)) resolves the query, adds tenancy (when `TENANCY_CHECK` is on, [:215-220](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/QueryResolver/queryResolver.js:215)) and permission filters, fills `{{placeholders}}` with escaped literals ([:828](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/QueryResolver/queryResolver.js:828)) and runs it. A query array or a path without `parameters.fields` skips parts of this.
- Writes: `decryptedPayload.queryResolverOutput`.
- Skipped: no query payload returns an empty list.
- Rejects: DB errors, 500 `E99` or the classified status.

### B5. PostProcessing

**18. `postProcessHandler`** ([config.js:534](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:534))
- Reads: `data.apiInfo.postProcessFunction`, query results. Writes: `payload.return` (the function's value, else the rows) and `payload.total_count = return.length || 0`.
- Skipped: always runs.
- Rejects: default 500 `E99`.

**19. `responseSender`** ([config.js:550](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:550)): see C1.

After every request, success or failure, the `finally` block closes the `api_logs` row and clears the objects ([middlewares.js:121-146](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/middlewares.js:121)).

## C. The response

### C1. Success (stage 19, [config.js:550-604](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:550))

- Message from the message catalog for object, operation, language and step, with a generic fallback ([:552-567](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:552)).
- Status 200, unless `payload.return.__httpStatus` sets another ([:571-578](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:571)).
- Renewed token: header `x-new-accesstoken` and `payload.accessToken` ([:582-585](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:582)). `payload.needs_refresh` when the session is flagged ([:588-590](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:588)).
- Encrypted APIs: the whole `payload` is AES-encrypted with the request's `encryptionKey` ([:591-593](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:591)).
- `sendResponse` writes `{ status, message, payload, source, scc }` ([Services/SysFunctions/response.js:39-47](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/response.js:39)). It takes six parameters ([:6](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/response.js:6)), so the `priority` that callers pass is dropped. A plain payload with `return.filePath` is sent as a file instead ([:12-36](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/response.js:12)).

### C2. Errors

| Source | Body |
|---|---|
| Pipeline stage | `LogError` ([middlewares.js:91-118](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/middlewares.js:91), [Services/Integrations/Database/Errorlog.js:83-137](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Integrations/Database/Errorlog.js:83)): writes `error_log`, then `{ status, message: <friendly text>, payload: <error description>, source, scc }`, **not encrypted** |
| `/api` guards | [Errorlog.project.js:360-389](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Integrations/Database/Errorlog.project.js:360), same shape. `payload` is `null` for recognised DB errors and `UI::` messages |
| Rate limit, CORS, body parser | Not this shape (plain text or the Express default) |

An error reply never carries `x-new-accesstoken`, since stage 19 does not run.

### C3. Token renewal

- At stage 10, if the token has `TOKEN_RENEWAL_THRESHOLD_SECONDS` (default 300) or less left, a new one is signed (lifetime `TOKEN_LIFETIME_MINUTES`, default 60) ([config.js:375-386](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:375), [Services/SysFunctions/generatePayload.js:4-5](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/generatePayload.js:4)).
- `generateToken` stores it in `user_devices.device_token` right away and remembers the old one for 60 s ([Services/SysFunctions/jwtUtils.js:8](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/jwtUtils.js:8), [:67-80](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/SysFunctions/jwtUtils.js:67)). That grace list is per process.
- A request still using the replaced token is not renewed again ([config.js:384](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:384)). This flag is only set in `exact` mode.
- Because the store happens before later stages, a request that then fails or exits early at stage 14 never returns the new token. In the default `active` mode the old token keeps working until it expires. In `exact` mode only the 60 s grace covers it.

### C4. Web decode: `send` steps 4-8

4. Reads the text, then parses JSON or gives `null` ([client.js:207-209](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:207)).
5. Non-2xx throws `ApiError(errorMessageOf, status)` ([:211-214](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:211)). [`errorMessageOf`](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:104) shows a fixed "session expired" text for 401, else the string `payload`, else `message`, else "Request failed (n)". So users see the server's raw error description (for example `SSC: E40 => ...`), not its friendly `message`.
6. Decodes with [`decodeReply`](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:119): a string `payload` is decrypted with the same inner key, an object `payload` is used as is, and no `payload` means the whole JSON. A failure throws "Could not read the server reply." ([:216-225](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:216)).
7. `return.error` inside a 2xx reply throws, using `return.status` or 200 ([:227-232](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:227)).
8. `data` is `decoded.return`, or `decoded` when there is no `return`. `newToken` is the `x-new-accesstoken` header, else `decoded.accessToken` ([:234-251](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:234)).

> **Latent mismatch.** If an encrypted API sets `__httpStatus` of 400 or more (some helpers do, for example [Src/HelperFunctions/Practice/practiceService.js:55](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/HelperFunctions/Practice/practiceService.js:55)), the error `payload` is ciphertext, and step 5 would show it as the message. Whether any path in the web app's `PATHS` can hit this is not verified.

`needs_refresh` is not read by `send` or `callApi`; it is only present in `raw`.

### C5. `callApi` afterwards

- A different `newToken` dispatches [`tokenRotated`](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:106) ([:265-267](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:265)). The store subscriber saves it to localStorage ([:195-202](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:195)).
- Status 401 (HTTP, or from `return.status`) on a request that is not login dispatches `logout(message)` ([:269-274](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:269)). The error is rethrown to the screen either way.

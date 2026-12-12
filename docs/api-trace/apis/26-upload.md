# POST /api/uploads

Multipart photo upload used only in `own` mode. **This server has no such route.** Called from the Student work screen.

The shared 19-stage middleware runs around these steps: [request lifecycle](../00-request-lifecycle.md). Backend references are `Edarete_Node-trace` at `b8306b5e`. This is static reading: nothing was run.

## Web side

Screen `StudentWorkScreen` picker ([StudentWorkScreen.js:107](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:107), hook [usePhotoPicker.js:12](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/hooks/forms/usePhotoPicker.js:12)) -> `uploadWorkPhoto` ([index.js:306](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:306)). With `env.SEALED` (edarete mode) it calls `uploadToStorage` ([index.js:324](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:324)): start -> `putFile` ([client.js:281](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:281)) -> complete. Otherwise (`own` mode) `upload` ([client.js:259](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:259)) -> `saveWork`.

- `upload({file, fileName, token})`: `POST env.BASE_URL + PATHS.upload` ([client.js:264](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:264)), multipart field `photo`, header `Authorization: Bearer`, no `version` query, no sealing. Reply field read: `url`. A 401 signs out ([index.js:316](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:316)).
- Next step in `own` mode: `PUT /marking/work/:item/:student {photoUrl: url}` (see [29-work](29-work.md)).

## Server

- API object: none. No `global.Uploads_object` is defined, so `getApiObjectHandler` ([Services/Middlewares/config.js:119](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:119)) would answer 404 `E50`. Not verified: what the shared guards answer first for a multipart request with no `accesstoken` header.
- `/upload` (singular, outside `/api`) in [Src/app.js:11](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Src/app.js:11) is a different route and does not match.
- The Vite dev proxy forwards `/uploads` as well as `/api` ([vite.config.js:26](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/vite.config.js:26)), for the `own` server's static files.
- Pre/post-process functions, helpers, SQL, tables: none on this server.
- The `own` server (Edarete_Node_Instructor) was not read.

## Mismatch

Unreachable in edarete mode, because `uploadWorkPhoto` takes the other branch when `env.SEALED` is true.

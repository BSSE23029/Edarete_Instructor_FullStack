# PUT and DELETE /api/marking/work

Work comment and photo on one student's assessment. **This server has no such route.** Called from the Student work screen.

The shared 19-stage middleware runs around these steps: [request lifecycle](../00-request-lifecycle.md). Backend references are `Edarete_Node-trace` at `b8306b5e`. This is static reading: nothing was run.

## PUT /api/marking/work/:subComponentId/:enrollmentId

**Web:** comment: `saveNext` in `StudentWorkScreen` ([StudentWorkScreen.js:173](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:173)) -> `saveWork` ([index.js:337](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:337)), body `{comment}`. Photo (`own` mode only): `uploadWorkPhoto` -> `saveWork`, body `{photoUrl}`. Path constant [client.js:49](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:49). `send` adds `actionPerformerURDD`. The screen reads no reply field; it later reads `student.work.photoUrl` and `.comment` from the mark sheet ([StudentWorkScreen.js:206](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:206)).

**Server:** no API object is defined for this path, so the object lookup ([Services/Middlewares/config.js:119](vscode://file/Users/raza/Documents/GitHub/Edarete_Node-trace/Services/Middlewares/config.js:119)) answers 404 `E50`. No pre-process, query, post-process, helper or SQL runs for it; only the shared stages before the lookup.

**Mismatch:** `saveWork` has no edarete guard. Changing a comment and pressing "Save, next" shows "Comment not saved" ([StudentWorkScreen.js:177](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:177)) and stays on the same student. Marks are saved before this step.

## DELETE /api/marking/work/:subComponentId/:enrollmentId/photo

**Web:** the photo's Remove chip -> `dropPhoto` ([StudentWorkScreen.js:193](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/screens/StudentWorkScreen.js:193)) -> `removeWorkPhoto` ([index.js:347](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/store/index.js:347)). In edarete mode it returns before sending anything.

**Server:** no API object; no functions or SQL. Not reachable from the web in edarete mode.

**Mismatch:** none at run time, but the file uploaded through [27](27-uploadStart.md) and [28](28-uploadComplete.md) stays in storage, and the screen only forgets it. The `own` server was not read.

**Tables read or written:** none.

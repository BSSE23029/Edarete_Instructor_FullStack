import { openUrl } from '../ui/web';
import env from '../config/env';
import { decryptObject, seal } from './seal';

// Talks to the Edarete instructor server (Edarete_Node_Instructor).
//
// WEB CHANGE: the phone app sealed every request in two layers of AES, because the Edarete
// staging server requires it. Our own Node server takes plain JSON over the same paths, so:
//   - the body is sent as JSON (POST / PUT), nothing in an `encryptedrequest` header
//   - the sign-in token goes in the standard header: Authorization: Bearer <token>
//   - the reply is plain JSON (the decode step below still accepts the old shapes)
// Ids and filters still go in the URL query, exactly as before.
//
// With VITE_BACKEND=edarete the app talks to the main Edarete server (Edarete_Node) instead,
// which wants the sealed requests and the `accesstoken` header again (see seal.js).

// Every server address the app uses, in one place. Screens call
// callApi({ path: PATHS.home }) instead of typing the address.
export const PATHS = {
  login: '/login', //                          POST step 1 (email) / step 2 (code)
  loginGoogle: '/login/google', //             POST { idToken, device... } (edarete backend only)
  home: '/teaching/home', //                    GET  summary of all my courses
  item: '/teaching/item', //                    GET  one assessment, student by student
  marks: '/marking/subcomponent', //            GET  marks sheet of one assessment
  saveMarks: '/marking/savemarks', //           POST
  clos: '/teaching/course/clos', //             GET  the course's CLOs
  attainment: '/obe/course/clo/attainment', //  GET  CLO attainment (OBE)
  classReport: '/teaching/report/class', //     GET  class results
  component: '/teaching/component', //          POST add a component
  componentUpdate: '/teaching/component/update', // PUT  change a component
  componentDelete: '/teaching/component/delete', // DELETE an empty component
  timetable: '/teaching/timetable', //          GET  weekly slots
  lectures: '/teaching/lectures', //            POST add a course's lectures
  outcomes: '/obe/course/outcomes', //          GET  CLOs with Bloom level + PLOs
  outline: '/course/outline', //                GET  course outline
  staff: '/course/staff', //                    GET / POST / PUT course staff
  addBundle: '/AddSubcomponentBundle', //       POST a new assessment
  bundle: '/SubcomponentBundleEdit', //         GET  one assessment to copy / edit; PUT saves
  studentReport: '/teaching/report/student', // GET  one student's course result
  activityClos: '/obe/activity/clos', //        POST an item's question CLOs
  gradingPreview: '/course/grading/preview', // POST grades by a scheme (saves nothing)
  gradingPublish: '/obe/course/grading/publish', // POST publish grades
  gradingRevert: '/obe/course/grading/revert', //  POST undo a publish
  itemDelete: '/crud/subcomponents', //        DELETE one assessment
  suggest: '/teaching/suggest', //              GET  the Bloom verb dictionary
  // WEB ADDITION: the phone kept the paper photo and comment on the phone only
  upload: '/uploads', //                        POST a photo (multipart) -> { url }
  uploadStart: '/uploads/start', //            POST (edarete) where to send a new file
  uploadComplete: '/uploads/complete', //      POST (edarete) confirm the file arrived
  work: '/marking/work', //                     PUT  /:subComponentId/:enrollmentId { photoUrl, comment }
  //                                            DELETE /:subComponentId/:enrollmentId/photo
};

// How long to wait for the server before giving up (30 seconds).
const TIMEOUT_MS = 30000;

// ApiError: the error every failed request throws.
// It is a normal JavaScript Error (so it has .message) plus a .status number:
//   0   - the server was never reached (offline, or it took too long)
//   401 - the session expired (callApi signs the user out)
//   any other number - the server refused the request (400, 403, ...)
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// ---------- building the URL ----------

// buildUrl('/teaching/home', { course_id: 5 })
//   -> 'https://.../api/teaching/home?version=1.0&course_id=5'
// version=1.0 always comes first. Empty values (undefined, null, '') are left out.
export function buildUrl(path, query) {
  const parts = ['version=1.0'];
  if (query) {
    for (const name in query) {
      const value = query[name];
      if (value === undefined || value === null || value === '') {
        continue; // skip empty values
      }
      parts.push(encodeURIComponent(name) + '=' + encodeURIComponent(value));
    }
  }
  return env.BASE_URL + path + '?' + parts.join('&');
}

// ---------- reading the reply ----------

// Turn the reply text into an object. An error page may not be JSON, so a
// text that cannot be parsed gives null instead of crashing.
function parseJson(text) {
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    return null;
  }
}

// The message to show when the server answered with an HTTP error code.
// These refusals come back NOT encrypted.
function errorMessageOf(response, json) {
  if (response.status === 401) {
    return 'Your session has expired. Please sign in again.';
  }
  if (json && typeof json.payload === 'string' && json.payload) {
    return json.payload;
  }
  if (json && json.message) {
    return json.message;
  }
  return 'Request failed (' + response.status + ')';
}

// The reply. A `payload` wrapper (the staging server's shape) is unwrapped; a reply with
// no payload at all (our Node server's plain JSON) is used whole.
function decodeReply(json, innerKey) {
  if (!json) {
    return null;
  }
  if (env.SEALED && typeof json.payload === 'string') {
    return decryptObject(json.payload, innerKey);
  }
  if (json.payload !== undefined && json.payload !== null) {
    return json.payload;
  }
  return json;
}

// ---------- send: one request ----------

// Sends one request and returns { data, total, raw, newToken }.
// Only callApi (store/index.js) calls this; it adds the token and the role.
//   path      - a PATHS value
//   method    - 'GET' (default) | 'POST' | 'PUT' | 'DELETE'
//   query     - URL query values (see buildUrl)
//   body      - the POST / PUT body
//   token     - the signed-in token (null before sign-in)
//   urdd      - the id of the role the user acts as (undefined before a role is chosen)
//   withToken - false only for the two login requests
// Throws an ApiError when anything goes wrong.
export async function send({
  path,
  method = 'GET',
  query,
  body = {},
  token = null,
  urdd,
  withToken = true,
}) {
  // 1. Copy the body and add the role the user is acting as
  const payload = {};
  for (const name in body) {
    payload[name] = body[name];
  }
  if (urdd) {
    payload.actionPerformerURDD = urdd;
  }

  // 2. Build the fetch options. innerKey is only used by the sealed (Edarete) server.
  const innerKey = withToken ? token + env.PLATFORM_KEY : env.PLATFORM_KEY;
  const headers = { 'Content-Type': 'application/json' };
  const options = { method: method, headers: headers };
  const hasBody = method !== 'GET' && method !== 'DELETE';
  if (env.SEALED) {
    // GET / DELETE put the sealed request in a header, the rest in the body
    headers.accesstoken = String(token);
    const sealed = seal(payload, innerKey);
    if (hasBody) {
      options.body = JSON.stringify({ encryptedRequest: sealed });
    } else {
      headers.encryptedrequest = sealed;
    }
  } else {
    // the token in the Authorization header (the two login requests have none), the role
    // in a header too (GET / DELETE have no body), the body as plain JSON
    if (withToken && token) {
      headers.Authorization = 'Bearer ' + token;
    }
    if (urdd) {
      headers['x-acting-urdd'] = String(urdd);
    }
    if (hasBody) {
      options.body = JSON.stringify(payload);
    }
  }

  // 3. Send it. fetch has no timeout of its own, so an AbortController cancels it
  //    after TIMEOUT_MS.
  const controller = new AbortController();
  options.signal = controller.signal;
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let response;
  try {
    response = await fetch(buildUrl(path, query), options);
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new ApiError('The server took too long to answer.', 0);
    }
    throw new ApiError('Cannot reach the server. Check your connection.', 0);
  } finally {
    clearTimeout(timer);
  }

  // 4. Read the reply as text first: an error page may not be JSON.
  const text = await response.text();
  const json = parseJson(text);

  // 5. An HTTP error code (401, 403, 400, ...)
  if (!response.ok) {
    throw new ApiError(errorMessageOf(response, json), response.status);
  }

  // 6. Read the reply (a 204 No Content has none)
  if (response.status !== 204 && text && json === null) {
    throw new ApiError('Could not read the server reply.', response.status);
  }
  let decoded;
  try {
    decoded = decodeReply(json, innerKey);
  } catch (error) {
    throw new ApiError('Could not read the server reply.', response.status);
  }

  // 7. Many endpoints report a refusal as HTTP 200 with return.error
  if (decoded && decoded.return && decoded.return.error) {
    const message = decoded.return.message || 'The server refused the request.';
    const status = decoded.return.status || 200;
    throw new ApiError(message, status);
  }

  // 8. Most replies wrap the data in `return`; a few (GET /course/staff) send it bare.
  let data = decoded;
  if (decoded && typeof decoded === 'object' && 'return' in decoded) {
    data = decoded.return;
  }

  // The server renews the token shortly before it expires (in a header or in the reply).
  let newToken = response.headers.get('x-new-accesstoken');
  if (!newToken && decoded && decoded.accessToken) {
    newToken = decoded.accessToken;
  }

  return {
    data: data,
    total: decoded ? decoded.total_count : undefined,
    raw: decoded,
    newToken: newToken || null,
  };
}

// ---------- upload: one file (WEB ADDITION) ----------

// Sends one photo as multipart/form-data (a file is binary, so not JSON):
//   upload({ file, token }) -> { url, fileName, size, mimeType }
// No Content-Type header is set on purpose: fetch adds "multipart/form-data; boundary=...".
export async function upload({ file, fileName, token }) {
  const form = new FormData();
  form.append('photo', file, fileName || file.name); // the field name the server expects
  let response;
  try {
    response = await fetch(env.BASE_URL + PATHS.upload, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token },
      body: form,
    });
  } catch (error) {
    throw new ApiError('Cannot reach the server. Check your connection.', 0);
  }
  const json = parseJson(await response.text());
  if (!response.ok) {
    throw new ApiError(errorMessageOf(response, json), response.status);
  }
  return json;
}

// edarete mode: send the file's bytes to the address /uploads/start gave. That address
// is a signed link to the file storage, so it takes no token and no sealing.
export async function putFile({ uploadUrl, headers, file }) {
  let response;
  try {
    response = await fetch(uploadUrl, { method: 'PUT', headers: headers, body: file });
  } catch (error) {
    throw new ApiError('Cannot reach the file storage. Check your connection.', 0);
  }
  if (!response.ok) {
    throw new ApiError('The file was not uploaded (' + response.status + ').', response.status);
  }
}

// ---------- the web portal ----------

// The web portal's address (env.WEB_URL) plus path, for things the phone app does not do.
//   path  default ''. Used: none (openWeb) and '/courses' (test).
export function webUrl(path = '') {
  return env.WEB_URL + path;
}

// Open the web portal in a new tab.
export function openWeb() {
  openUrl(webUrl());
}

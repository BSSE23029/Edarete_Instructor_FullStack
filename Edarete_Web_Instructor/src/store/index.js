import { combineReducers, configureStore, createSlice } from '@reduxjs/toolkit';
import AsyncStorage from '../native/async-storage';
import { PATHS, send, upload } from '../api/client';

// The whole Redux store in one file (Redux Toolkit).
//
// What lives here, top to bottom:
//   1. roles         - which of the user's roles may use this app
//   2. the auth slice - the signed-in session (token, user, roles, chosen role)
//   3. the store     - configureStore
//   4. the session   - saved to / read from AsyncStorage so a sign-in survives an app restart
//   5. callApi       - the ONE function every screen uses to talk to the server
//
// Redux only holds the session. Screen data (courses, marks, ...) is kept in each
// screen's own state (see hooks/index.js useApi).

// ---------- 1. roles ----------

// WEB CHANGE: the web app is the instructor side only, so it serves just this role (the
// phone app also let TAs and Lab Engineers in). Other roles (TA, Student, Admin, ...) cannot
// use it. If the user holds exactly one of these, it is picked for them.
const APP_ROLES = ['Instructor'];

// appRoles: out of every role the user holds, keep only the ones this app serves.
//   roles - the role rows from login, e.g.
//           [{ user_role_designation_department_id, role_name, ... }]
export function appRoles(roles) {
  if (!roles) {
    return [];
  }
  return roles.filter(role => APP_ROLES.includes(role.role_name));
}

// isAssistant: TAs and Lab Engineers see a "locked" version of some course actions.
//   role - one role row (state.auth.role), or null
export function isAssistant(role) {
  if (!role) {
    return false;
  }
  return role.role_name === 'TA' || role.role_name === 'Lab Engineer';
}

// ---------- 2. the auth slice ----------

// The state before anyone has signed in. Logging out puts this back.
const signedOutState = {
  restoring: true, // true until the saved session has been read at app start
  token: null, // the access token sent with every request
  user: null, // { first_name, ... }
  roles: [], // every role the user holds
  permissions: {}, // { roleId: ['view_clo', 'add_subcomponents', ...] }
  role: null, // the role chosen for this session
  notice: null, // why the user was signed out, shown on the login screen
};

// createSlice builds the reducer AND the action creators (loginSuccess(), logout(), ...).
// Inside a reducer we may write `state.token = ...`: Redux Toolkit (via a library called
// Immer) turns that into a brand new state object, so the old state is never changed.
const authSlice = createSlice({
  name: 'auth',
  initialState: signedOutState,
  reducers: {
    // The app has started and the saved session was read.
    //   action.payload - the saved { token, user, roles, permissions, role }, or null
    sessionRestored(state, action) {
      const saved = action.payload;
      if (saved) {
        state.token = saved.token;
        state.user = saved.user;
        state.roles = saved.roles;
        state.permissions = saved.permissions;
        state.role = saved.role;
      }
      state.restoring = false;
    },

    // The one-time code was correct: the user is signed in.
    //   action.payload - the server's step-2 login reply:
    //   { access_token, user, user_roles_designations_departments, user_permissions }
    loginSuccess(state, action) {
      const reply = action.payload;
      state.token = reply.access_token;
      state.user = reply.user;
      state.roles = reply.user_roles_designations_departments || [];
      state.permissions = reply.user_permissions || {};
      state.notice = null;

      // Only one teaching role? Pick it, no need to ask.
      const choices = appRoles(state.roles);
      if (choices.length === 1) {
        state.role = choices[0];
      } else {
        state.role = null;
      }
    },

    // The user picked a role on the "Continue as" screen.
    //   action.payload - one role row
    selectRole(state, action) {
      state.role = action.payload;
    },

    // The server sent a renewed token (it does that shortly before the old one expires).
    //   action.payload - the new token string
    tokenRotated(state, action) {
      state.token = action.payload;
    },

    // Sign out. Everything goes back to the signed-out values.
    //   action.payload - why (e.g. 'Your session has expired...'), or nothing when the
    //                    user pressed "Sign out" themselves
    logout(state, action) {
      state.restoring = false;
      state.token = null;
      state.user = null;
      state.roles = [];
      state.permissions = {};
      state.role = null;
      state.notice = action.payload || null;
    },
  },
});

export const {
  sessionRestored,
  loginSuccess,
  selectRole,
  tokenRotated,
  logout,
} = authSlice.actions;

// The root reducer. Exported because the tests build their own small stores with it.
export const reducers = combineReducers({ auth: authSlice.reducer });

// selectCan: does the chosen role hold this permission?
// Screens use it with useSelector, e.g. useSelector(s => selectCan(s, 'add_subcomponents')).
//   state - the whole Redux state
//   permission - a permission name such as 'add_subcomponentmarks' or 'publish_obe_grades'
export function selectCan(state, permission) {
  const role = state.auth.role;
  if (!role) {
    return false;
  }
  const rolePermissions =
    state.auth.permissions[role.user_role_designation_department_id] || [];
  return rolePermissions.includes(permission);
}

// ---------- 3. the store ----------

export const store = configureStore({ reducer: reducers });

// ---------- 4. the session: survive an app restart (AsyncStorage) ----------

// The AsyncStorage key the session is saved under.
const SESSION_KEY = 'session';

// Read the saved session once, when the app starts. Until this finishes,
// state.auth.restoring is true and App.js shows the splash screen.
async function restoreSession() {
  let saved = null;
  try {
    const text = await AsyncStorage.getItem(SESSION_KEY);
    if (text) {
      saved = JSON.parse(text);
    }
  } catch (error) {
    saved = null; // a missing or broken value just means "not signed in"
  }
  store.dispatch(sessionRestored(saved));
}

// Write the session to AsyncStorage (or remove it after a logout).
async function saveSession(auth) {
  try {
    if (auth.token) {
      const session = {
        token: auth.token,
        user: auth.user,
        roles: auth.roles,
        permissions: auth.permissions,
        role: auth.role,
      };
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      await AsyncStorage.removeItem(SESSION_KEY);
    }
  } catch (error) {
    // storage failing only means the user signs in again next time
  }
}

// store.subscribe(listener) calls the listener after EVERY dispatched action.
// We save the session whenever the auth state has changed (sign in, role picked,
// token renewed, sign out). While the saved session is still being read we do
// nothing, so the empty start-up state never overwrites it.
let lastSavedAuth = null;
store.subscribe(() => {
  const auth = store.getState().auth;
  if (auth.restoring || auth === lastSavedAuth) {
    return;
  }
  lastSavedAuth = auth;
  saveSession(auth);
});

restoreSession();

// ---------- 5. callApi: every request goes through here ----------

// A GET that never reached the server (no signal, a dropped connection) is tried once
// more after this pause. A POST / PUT / DELETE is never repeated, so nothing is saved twice.
const RETRY_DELAY_MS = 1000;

// wait(1000) -> a Promise that finishes after 1 second
function wait(milliseconds) {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}

// callApi: send one request to the server.
//
//   const { data } = await callApi({ path: PATHS.home });
//   await callApi({ path: PATHS.component, method: 'POST', body: { ... } });
//
// It adds the signed-in token and the chosen role to the request, then:
//   - tries a failed GET once more if the server could not be reached (status 0)
//   - keeps a renewed token if the server sent one
//   - signs the user out if the server says the session expired (401)
//
//   request.path      - a PATHS value, e.g. PATHS.home
//   request.method    - 'GET' (default) | 'POST' | 'PUT' | 'DELETE'
//   request.query     - URL query values, e.g. { course_id: 5 }
//   request.body      - the body of a POST / PUT
//   request.withToken - false only for the login requests
//
// Returns { data, total, raw, newToken } (see api/client.js send).
// Throws an ApiError whose .message can be shown to the user.
export async function callApi(request) {
  const auth = store.getState().auth;
  let urdd; // the id of the role the user is acting as
  if (auth.role) {
    urdd = auth.role.user_role_designation_department_id;
  }
  const fullRequest = {
    path: request.path,
    method: request.method,
    query: request.query,
    body: request.body,
    withToken: request.withToken,
    token: auth.token,
    urdd: urdd,
  };

  try {
    let result;
    try {
      result = await send(fullRequest);
    } catch (error) {
      const isGet = !request.method || request.method === 'GET';
      const neverReachedServer = error.status === 0;
      if (!isGet || !neverReachedServer) {
        throw error; // nothing to retry: pass the error on
      }
      await wait(RETRY_DELAY_MS);
      result = await send(fullRequest);
    }

    if (result.newToken && result.newToken !== auth.token) {
      store.dispatch(tokenRotated(result.newToken));
    }
    return result;
  } catch (error) {
    const sessionExpired = error.status === 401;
    if (sessionExpired && request.withToken !== false) {
      store.dispatch(logout(error.message));
    }
    throw error;
  }
}

// saveMarks: save the marks of one assessment.
//   POST /marking/savemarks { subComponentId: '697', outOf: 10, marks: [...] }
//   subComponentId - the assessment's id (always sent as a string)
//   outOf          - the assessment's total marks
//   marks          - one row per student: { enrollmentId, obtained, outOf, questions? }
// Returns the server's reply, e.g. { message, skipped: [{ reason }] }.
export async function saveMarks({ subComponentId, outOf, marks }) {
  const result = await callApi({
    path: PATHS.saveMarks,
    method: 'POST',
    body: {
      subComponentId: String(subComponentId),
      outOf: outOf,
      marks: marks,
    },
  });
  return result.data;
}

// ---------- the work photo and comment (WEB ADDITION) ----------
// The phone kept these on the phone. The web saves them on the server in two steps (L22):
//   1. POST /uploads (the file, multipart)  -> { url }
//   2. PUT /marking/work/:item/:student { photoUrl: url }   (plain JSON, only the address)

// uploadWorkPhoto: upload a picked photo and keep it on this student's work -> its url
//   picked  { file, fileName } from usePhotoPicker
export async function uploadWorkPhoto(subComponentId, enrollmentId, picked) {
  const auth = store.getState().auth;
  let uploaded;
  try {
    uploaded = await upload({ file: picked.file, fileName: picked.fileName, token: auth.token });
  } catch (error) {
    if (error.status === 401) store.dispatch(logout(error.message));
    throw error;
  }
  await saveWork(subComponentId, enrollmentId, { photoUrl: uploaded.url });
  return uploaded.url;
}

// saveWork: save the photo address and/or the comment on one student's work
export async function saveWork(subComponentId, enrollmentId, work) {
  const result = await callApi({
    path: `${PATHS.work}/${subComponentId}/${enrollmentId}`,
    method: 'PUT',
    body: work,
  });
  return result.data;
}

// removeWorkPhoto: take the photo off this student's work (the server deletes the file)
export async function removeWorkPhoto(subComponentId, enrollmentId) {
  await callApi({
    path: `${PATHS.work}/${subComponentId}/${enrollmentId}/photo`,
    method: 'DELETE',
  });
}

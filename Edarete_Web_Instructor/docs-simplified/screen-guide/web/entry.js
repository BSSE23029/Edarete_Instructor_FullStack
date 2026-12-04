// The app as it ships (src/App.js), mounted in the guide's frame. Only the server (send, upload),
// the settings (env) and AsyncStorage are stand-ins (shims/).
import './trace'; // first: the app's functions record their calls from the moment they load
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from '../../../src/App';
import { reducers, store } from '../../../src/store';
import { flattenStyle } from '../../../src/native/style';
import './playground'; // the component sandbox (window.__PG__)

// every redux action, for the guide's log: the same root reducer, with a note on the way in.
// Wrapping the reducer (not dispatch) catches every action, whoever dispatches it.
const plain = v => JSON.parse(JSON.stringify(v ?? null, (k, x) => (typeof x === 'function' ? `ƒ ${x.name || k}` : x)));
store.replaceReducer((state, action) => {
  if (!action.type.startsWith('@@redux')) {
    (window.__GUIDE_LOG__ = window.__GUIDE_LOG__ || []).push({ t: Date.now(), kind: 'action', type: action.type, payload: plain(action.payload) });
    window.dispatchEvent(new Event('guide-log'));
  }
  return reducers(state, action);
});
window.__GUIDE_STORE__ = store; // the page shows the current state next to the log
window.__GUIDE_FLATTEN__ = flattenStyle; // the inspector shows a style prop as its final values

createRoot(document.getElementById('root')).render(<App />);

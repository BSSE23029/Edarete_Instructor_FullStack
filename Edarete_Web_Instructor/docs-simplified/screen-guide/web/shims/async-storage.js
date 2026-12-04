// Stands in for src/native/async-storage.js. The real one writes to localStorage, which the app
// frame shares with the guide page, so this keeps everything in memory and starts each run in the
// state the picked screen needs (window.__GUIDE_START__):
//   'in'      signed in with a role, so the store's own restoreSession opens the app
//   'norole'  signed in, no role picked yet: "Continue as"
//   'out'     nobody signed in: the login screen
// The theme (the app's own themeMode setting) comes from window.__GUIDE_THEME__.
import { sampleSession } from '../sample-data';

const start = window.__GUIDE_START__ || 'in';
const mem = new Map([['themeMode', window.__GUIDE_THEME__ || 'system']]);
if (start !== 'out') mem.set('session', JSON.stringify(sampleSession(start === 'norole')));

function log(what, key, value) {
  (window.__GUIDE_LOG__ = window.__GUIDE_LOG__ || []).push({ t: Date.now(), kind: 'platform', what: `AsyncStorage.${what}`, detail: key, value });
  window.dispatchEvent(new Event('guide-log'));
}

const AsyncStorage = {
  async getItem(key) { const v = mem.has(key) ? mem.get(key) : null; log('getItem', key, v); return v; },
  async setItem(key, value) { mem.set(key, String(value)); log('setItem', key, String(value)); },
  async removeItem(key) { mem.delete(key); log('removeItem', key); },
  async clear() { mem.clear(); log('clear', ''); },
  async getAllKeys() { return [...mem.keys()]; },
};
export default AsyncStorage;

// Stands in for src/api/client.js: everything is the real module except send() and upload(), which
// answer from the sample data (sample-data.js) instead of a server. callApi (src/store/index.js),
// the hooks and the screens above it run unchanged.
//
// The guide page can make the "server" misbehave (window.__GUIDE_NET__), with the same errors the
// real send() throws:
//   'normal'   the sample answer
//   'loading'  never answers (the loading state stays up)
//   'error'    HTTP 500: ApiError('Request failed (500)', 500)
//   'empty'    the sample answer with every list emptied (the empty states)
//   'offline'  no connection: ApiError('Cannot reach the server. ...', 0); callApi tries a GET once more
//   'expired'  HTTP 401: callApi dispatches logout() and the user lands on Login with the notice
// Every request is logged for the page (window.__GUIDE_LOG__).
import { answer } from '../sample-data';
import { ApiError } from 'REAL_CLIENT';

export * from 'REAL_CLIENT';

const emptied = v =>
  Array.isArray(v) ? [] : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, emptied(x)])) : v;

function log(entry) {
  (window.__GUIDE_LOG__ = window.__GUIDE_LOG__ || []).push({ t: Date.now(), ...entry });
  window.dispatchEvent(new Event('guide-log'));
}

async function reply({ path, method = 'GET', query, body }) {
  const mode = window.__GUIDE_NET__ || 'normal';
  const fail = (message, status) => {
    log({ kind: 'api', method, path, query, body, status, error: message, mode });
    throw new ApiError(message, status);
  };
  if (mode === 'loading') {
    log({ kind: 'api', method, path, query, body, status: 'pending', mode });
    return new Promise(() => {});
  }
  await new Promise(r => setTimeout(r, 120)); // a little network time, so loading states flash
  if (mode === 'error') fail('Request failed (500)', 500);
  if (mode === 'offline') fail('Cannot reach the server. Check your connection.', 0);
  if (mode === 'expired') fail('Your session has expired. Please sign in again.', 401);
  let { data } = await answer({ path, method, query, body });
  if (mode === 'empty') data = emptied(data);
  log({ kind: 'api', method, path, query, body, status: 200, data, mode });
  return data;
}

// send(request) -> the same shape the real send resolves with
export async function send(request) {
  const data = await reply(request);
  return { data, total: Array.isArray(data) ? data.length : undefined, raw: { return: data }, newToken: null };
}

// upload({ file }) -> { url, ... }: the picked photo stays in the browser
export async function upload({ file, fileName }) {
  await reply({ path: '/uploads', method: 'POST', body: { fileName: fileName || (file && file.name) } });
  return { url: URL.createObjectURL(file), fileName: fileName || file.name, size: file.size, mimeType: file.type };
}

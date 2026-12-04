// Lets the GitHub Pages build use the Edarete_Node server on this computer.
//   node scripts/pagesBridge.mjs
// The page sends plain JSON here; this seals it the way Edarete_Node requires (see
// src/api/seal.js) and opens the reply, so the keys in .env.local are never published.
import http from 'node:http';
import CryptoJS from 'crypto-js';
import { loadEnv } from 'vite';

const env = loadEnv('development', new URL('..', import.meta.url).pathname, '');
const TARGET = env.API_TARGET || 'http://localhost:3002';
const PORT = Number(process.env.BRIDGE_PORT) || 4010;
const ORIGIN = 'https://bsse23029.github.io';

const key = (k) => CryptoJS.enc.Utf8.parse(String(k).slice(0, 32).padEnd(32, '0'));
const AES = { mode: CryptoJS.mode.ECB, padding: CryptoJS.pad.Pkcs7 };
const encrypt = (o, k) => CryptoJS.AES.encrypt(JSON.stringify(o), key(k), AES).toString();
const decrypt = (t, k) => JSON.parse(CryptoJS.AES.decrypt(t, key(k), AES).toString(CryptoJS.enc.Utf8));

http
  .createServer(async (req, res) => {
    const cors = {
      'Access-Control-Allow-Origin': ORIGIN,
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE',
      'Access-Control-Allow-Headers': 'authorization,content-type,x-acting-urdd',
      'Access-Control-Expose-Headers': 'x-new-accesstoken',
    };
    // one line when a request arrives and one when it is answered, so a stuck one shows
    const started = Date.now();
    const log = (...more) =>
      console.log(new Date().toLocaleTimeString('en-GB'), req.method, req.url.split('?')[0], ...more);
    log('->');
    const reply = (status, body, extra = {}) => {
      res.writeHead(status, { ...cors, ...extra, 'Content-Type': 'application/json' });
      res.end(body);
      log(status, `${Date.now() - started}ms`);
    };
    const refuse = (status, message) => reply(status, JSON.stringify({ message }));
    try {
      if (req.method === 'OPTIONS') return reply(204);
      if (req.headers.origin && req.headers.origin !== ORIGIN) return refuse(403, 'Origin not allowed.');
      if (!req.url.startsWith('/api/')) return refuse(404, 'Not found.');
      if ((req.headers['content-type'] || '').startsWith('multipart/'))
        return refuse(400, 'Photos and comments are not supported by this server yet.');

      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const payload = chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {};
      const urdd = req.headers['x-acting-urdd'];
      if (urdd) payload.actionPerformerURDD = Number(urdd) || urdd;
      const token = (req.headers.authorization || '').replace(/^Bearer /, '') || null;
      const innerKey = (token || '') + env.VITE_PLATFORM_KEY;
      const sealed = encrypt(
        {
          reqData: encrypt(payload, innerKey),
          encryptionDetails: {
            PlatformName: env.VITE_PLATFORM_NAME || 'Web App',
            PlatformVersion: env.VITE_PLATFORM_VERSION || '1.0',
          },
        },
        env.VITE_SECRET_KEY,
      );
      const headers = { 'Content-Type': 'application/json', accesstoken: String(token) };
      const options = { method: req.method, headers };
      if (req.method === 'GET' || req.method === 'DELETE') headers.encryptedrequest = sealed;
      else options.body = JSON.stringify({ encryptedRequest: sealed });

      const response = await fetch(TARGET + req.url, options);
      let text = await response.text();
      try {
        const json = JSON.parse(text);
        if (typeof json.payload === 'string') text = JSON.stringify(decrypt(json.payload, innerKey));
      } catch {
        // not sealed (a plain error reply): pass it on as it is
      }
      const newToken = response.headers.get('x-new-accesstoken');
      reply(response.status, text, newToken ? { 'x-new-accesstoken': newToken } : {});
    } catch (error) {
      console.error(error.message);
      refuse(502, 'The local server did not answer.');
    }
  })
  .listen(PORT, () => console.log(`bridge on :${PORT} -> ${TARGET}`));

// Server addresses for the web app.
//
// WEB CHANGE: the phone app's env.js held the staging server's address and its two AES keys.
// The web app talks to our own Node server (Edarete_Node_Instructor), which needs no keys.
//   BASE_URL  '/api': the Vite dev server passes /api/* on to the Node server (vite.config.js),
//             so the page and the API share one origin. Set VITE_API_URL to call it directly.
//   WEB_URL   the full Edarete portal, opened by "Open on the web" for the things this app
//             leaves to it (the same link the phone app opens).
export default {
  BASE_URL: import.meta.env.VITE_API_URL || '/api',
  WEB_URL: import.meta.env.VITE_PORTAL_URL || 'https://stagging.edarete.com',
};

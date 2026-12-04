// Server settings for the web app. Copy .env.example to .env.local to change them.
//
//   VITE_BACKEND  'own' (default): our Node server (Edarete_Node_Instructor), plain JSON.
//                 'edarete': the main Edarete server (Edarete_Node), sealed requests.
//   BASE_URL      '/api': the Vite dev server passes /api/* on to the server (vite.config.js),
//                 so the page and the API share one origin. Set VITE_API_URL to call it directly.
//   WEB_URL       the full Edarete portal, opened by "Open on the web" for the things this app
//                 leaves to it (the same link the phone app opens).
export default {
  BASE_URL: import.meta.env.VITE_API_URL || '/api',
  WEB_URL: import.meta.env.VITE_PORTAL_URL || 'https://stagging.edarete.com',
  SEALED: import.meta.env.VITE_BACKEND === 'edarete',
  PLATFORM_NAME: import.meta.env.VITE_PLATFORM_NAME || 'Web App',
  PLATFORM_VERSION: import.meta.env.VITE_PLATFORM_VERSION || '1.0',
  PLATFORM_KEY: import.meta.env.VITE_PLATFORM_KEY || '',
  SECRET_KEY: import.meta.env.VITE_SECRET_KEY || '',
};

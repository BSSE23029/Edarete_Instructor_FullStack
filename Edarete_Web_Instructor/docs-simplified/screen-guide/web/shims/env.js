// Stands in for src/config/env.js: the guide never talks to a server, so no address or key from
// .env / .env.local can end up inside the page (the build never reads those files).
export default {
  BASE_URL: '', // no server: screens that build a photo address get the stand-in's own URL
  WEB_URL: 'https://portal.example.invalid',
  SEALED: false,
  PLATFORM_NAME: 'Web App',
  PLATFORM_VERSION: '1.0',
  PLATFORM_KEY: '',
  SECRET_KEY: '',
};

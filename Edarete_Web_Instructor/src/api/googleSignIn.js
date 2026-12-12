import env from '../config/env';

// Google sign-in, browser side. Firebase Authentication shows the Google popup and gives back
// an ID token; the Edarete server (POST /login/google) checks it and decides who may sign in.
// Only works with VITE_BACKEND=edarete: our own Node server has no /login/google.
// Same flow as Edarete_React (SignIn/googleSignIn.js).

const FIREBASE_APP = 'google-sign-in';
const filled = v => typeof v === 'string' && v.trim() !== '';

// The button shows only when the Firebase web config is in the build.
export function isGoogleSignInConfigured(config = env) {
  return (
    config.SEALED &&
    filled(config.FIREBASE_API_KEY) &&
    filled(config.FIREBASE_AUTH_DOMAIN) &&
    filled(config.FIREBASE_PROJECT_ID)
  );
}

// Loaded on click, so the sign-in page does not carry Firebase for everyone.
const loadFirebase = async () => ({
  app: await import('firebase/app'),
  auth: await import('firebase/auth'),
});

// Opens Google's account chooser and returns a Firebase ID token. Firebase is signed out again
// straight away: Edarete's own session is the only one kept. Popup errors are thrown unchanged.
export async function getGoogleIdToken({ config = env, load = loadFirebase } = {}) {
  if (!isGoogleSignInConfigured(config)) {
    throw new Error('Google sign-in is not configured.');
  }
  const { app, auth } = await load();
  const firebaseApp =
    app.getApps().find(a => a.name === FIREBASE_APP) ||
    app.initializeApp(
      {
        apiKey: config.FIREBASE_API_KEY,
        authDomain: config.FIREBASE_AUTH_DOMAIN,
        projectId: config.FIREBASE_PROJECT_ID,
        appId: config.FIREBASE_APP_ID,
      },
      FIREBASE_APP,
    );
  const firebaseAuth = auth.getAuth(firebaseApp);
  const provider = new auth.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const { user } = await auth.signInWithPopup(firebaseAuth, provider);
  try {
    return await user.getIdToken();
  } finally {
    await auth.signOut(firebaseAuth).catch(() => {});
  }
}

// The person closed or replaced the popup: not an error worth a message.
const DISMISSED = [
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
  'auth/user-cancelled',
];
export function isPopupDismissed(error) {
  return DISMISSED.includes(error && error.code);
}

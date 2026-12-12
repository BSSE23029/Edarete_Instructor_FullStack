import React, { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import { keyframes } from '@mui/material/styles';
import Text, { TextInput } from '../components/Text';
import { useWide } from '../hooks/ui/useWide';
import { useDispatch, useSelector } from 'react-redux';
import Icon from '../components/Icon';
import { Button, Field, TextField } from '../components/Controls';
import { useForm } from '../hooks';
import { callApi, loginSuccess } from '../store';
import { PATHS } from '../api/client';
import {
  getGoogleIdToken,
  isGoogleSignInConfigured,
  isPopupDismissed,
} from '../api/googleSignIn';
import { validateLogin } from '../logic/forms/login';
import { formatCountdown } from '../logic/shared/portalTime';
import { wordsOf } from '../logic/shared/text';
import {
  RADIUS,
  SPACING,
  TYPE,
  brandGradient,
  dawnBand,
  useTheme,
} from '../theme';
import logoPng from '../assets/logo.png';
import { focusRing, quietScrollbar } from '../components/style';
import Tappable from './Tappable';

// Signing in takes two requests (the wireframe's S1 splash, S2 email, S3 code):
//   step 1: POST /login?step=1 { email, device... }       -> the server emails a 6-character code
//   step 2: POST /login?step=2 { email, otp, device... }  -> a token and the user's roles
// After step 2 the store has a token, and App.js shows the role picker or the app by itself.

// The three things this screen can show. validateLogin (logic/forms/login) also uses the
// numbers 1 and 2, so keep these values as they are.
const STEP_SPLASH = 0; // S1: the logo and a "Sign in" button
const STEP_EMAIL = 1; // S2: type your email
const STEP_CODE = 2; // S3: type the code from the email

// The server ties the code to this phone (device_name, os_version), so BOTH steps
// must send exactly the same values.
const DEVICE = {
  device_name: 'Android',
  os_version: navigator.userAgent,
  device_identifier: 'edarete-mobile-web',
  platform_version: '1.0',
};
// How many code boxes are drawn and how many characters the code input takes.
// validateLogin checks for 6 on its own, so change it there too.
const CODE_LENGTH = 6;
// Seconds before "Resend code" unlocks after a code is sent (and after each resend).
const RESEND_AFTER = 42; // as in the wireframe
// The logo on the splash and the small logo above the email step.
const LOGO = logoPng;

// the splash's entrance: the logo springs up, then the text and button fade in and slide up
const grow = keyframes({ from: { transform: 'scale(0.6)' }, to: { transform: 'scale(1)' } });
const rise = keyframes({
  from: { opacity: 0, transform: 'translateY(16px)' },
  to: { opacity: 1, transform: 'translateY(0)' },
});

// ---------- Splash (S1) ----------
// The logo on the brand gradient, with a staged entrance animation:
//   1. the logo "springs" from 60% to full size,
//   2. then the text and button fade in while sliding up 16 px (both at once).
//   onSignIn - called by the "Sign in" button (LoginScreen moves to the email step)
function Splash({ onSignIn }) {
  return (
    <Stack
      style={{ ...styles.splash, backgroundColor: dawnBand[1], backgroundImage: brandGradient }}
      data-testid="login-screen"
    >
      <Box
        component="img"
        src={LOGO}
        alt=""
        sx={{ animation: `${grow} 600ms cubic-bezier(0.34, 1.4, 0.64, 1) both` }}
        style={styles.logo}
      />
      <Stack
        sx={{ animation: `${rise} 350ms cubic-bezier(0.215, 0.61, 0.355, 1) 600ms both` }}
        style={styles.splashBody}
      >
        <Text style={styles.splashText}>
          Courses, marks and outcomes, in your pocket.
        </Text>
        <Button
          title="Sign in"
          variant="white"
          wide
          onPress={onSignIn}
          style={styles.splashBtn}
          testID="splash-sign-in"
        />
      </Stack>
    </Stack>
  );
}

// ---------- Note ----------
// One coloured line of text under the form, or nothing when there is no text.
// Used for the "session expired" notice, the code error and server errors.
function Note({ text, color, testID }) {
  if (!text) {
    return null;
  }
  return (
    <Text style={[styles.sub, { color: color }]} testID={testID}>
      {text}
    </Text>
  );
}

// ---------- LoginScreen (route 'Login') ----------
// App.js shows this screen whenever nobody is signed in. If the store has a notice
// (e.g. "session expired"), it skips the splash and opens on the email step.
export default function LoginScreen() {
  const { colors } = useTheme();
  const dispatch = useDispatch();
  const notice = useSelector(state => state.auth.notice);

  // WEB CHANGE: a desktop window shows the brand beside the form, so it skips the splash
  const wide = useWide();
  let firstStep = wide ? STEP_EMAIL : STEP_SPLASH;
  if (notice) {
    firstStep = STEP_EMAIL;
  }
  const [step, setStep] = useState(firstStep);
  const [busy, setBusy] = useState(false); // a request is running (button spinner)
  const [codeFocused, setCodeFocused] = useState(false); // the hidden code input has focus
  const [serverError, setServerError] = useState(null);
  const [wait, setWait] = useState(0); // seconds left before "Resend" unlocks
  const resendAtRef = useRef(0); // the moment "Resend" unlocks (ms since 1970)
  const codeInputRef = useRef(null); // the hidden code input, so we can focus it
  const { values, errors, setField, touchField, submit, reset } = useForm(
    { email: '', otp: '' },
    formValues => validateLogin(formValues, step),
  );

  // The "Resend in 0:42" countdown.
  // Timers can fire late, so a tick never just subtracts 1: the end time is kept in a
  // ref and every tick works out what is left from the clock (so it never drifts).
  // The effect runs only when counting starts or stops, not on every tick.
  const counting = wait > 0;
  useEffect(() => {
    if (!counting) {
      return undefined;
    }
    const timer = setInterval(() => {
      const left = Math.ceil((resendAtRef.current - Date.now()) / 1000);
      setWait(Math.max(0, left));
    }, 250);
    // cleanup: stop the timer when counting ends or the screen closes
    return () => clearInterval(timer);
  }, [counting]);

  function focusCodeInput() {
    if (codeInputRef.current) {
      codeInputRef.current.focus();
    }
  }

  // loginRequest: one sign-in request. Every request carries the DEVICE values.
  //   stepNumber - 1 (email me a code) or 2 (check the code)
  //   otp        - the typed code; only step 2 sends it
  function loginRequest(stepNumber, email, otp) {
    const body = {
      email: email,
      device_name: DEVICE.device_name,
      os_version: DEVICE.os_version,
      device_identifier: DEVICE.device_identifier,
      platform_version: DEVICE.platform_version,
    };
    if (otp !== undefined) {
      body.otp = otp;
    }
    return callApi({
      path: PATHS.login,
      method: 'POST',
      query: { step: stepNumber },
      body: body,
      withToken: false,
    });
  }

  // sendCode: "Send code", the keyboard's send key and "Resend code".
  // It moves to the code step and starts the resend countdown.
  async function sendCode() {
    document.activeElement?.blur(); // put the keyboard away on submit
    setBusy(true);
    setServerError(null);
    try {
      await loginRequest(1, values.email.trim());
      // the code step starts clean: no error shows before the user types
      reset({ email: values.email, otp: '' });
      setStep(STEP_CODE);
      resendAtRef.current = Date.now() + RESEND_AFTER * 1000;
      setWait(RESEND_AFTER);
      // wait a moment so the code input exists before we focus it
      setTimeout(focusCodeInput, 150);
    } catch (e) {
      setServerError(e.message);
    } finally {
      setBusy(false);
    }
  }

  // verify: "Verify" and the code keyboard's done key.
  async function verify() {
    document.activeElement?.blur();
    setBusy(true);
    setServerError(null);
    try {
      const result = await loginRequest(
        2,
        values.email.trim(),
        values.otp.trim(),
      );
      const session = result.raw ? result.raw.otpVerif : null;
      if (!session || !session.access_token) {
        throw new Error('Sign-in failed. Request a new code.');
      }
      dispatch(loginSuccess(session)); // App.js then switches screens by itself
    } catch (e) {
      setServerError(e.message);
    } finally {
      setBusy(false);
    }
  }

  // signInWithGoogle: "Continue with Google". Google's popup gives an ID token; the server
  // checks it and answers with the same session the code step returns.
  async function signInWithGoogle() {
    setBusy(true);
    setServerError(null);
    try {
      const idToken = await getGoogleIdToken();
      const result = await callApi({
        path: PATHS.loginGoogle,
        method: 'POST',
        body: {
          idToken: idToken,
          device_name: DEVICE.device_name,
          os_version: DEVICE.os_version,
          device_identifier: DEVICE.device_identifier,
          platform_version: DEVICE.platform_version,
        },
        withToken: false,
      });
      // the body is the session itself; accept the code step's otpVerif nesting too
      const raw = result.raw || {};
      const session = raw.access_token ? raw : raw.otpVerif;
      if (!session || !session.access_token) {
        throw new Error('Google sign-in failed. Try again.');
      }
      dispatch(loginSuccess(session));
    } catch (e) {
      if (!isPopupDismissed(e)) {
        setServerError(e.message);
      }
    } finally {
      setBusy(false);
    }
  }

  if (step === STEP_SPLASH) {
    return <Splash onSignIn={() => setStep(STEP_EMAIL)} />;
  }

  const muted = [styles.sub, { color: colors.inkMute }];

  // ----- the email step (S2) -----
  const emailStep = (
    <>
      <Stack style={{ ...styles.mini, borderColor: colors.line }}>
        <Box component="img" src={LOGO} alt="" style={styles.miniImg} />
      </Stack>
      <Stack style={styles.centerBlock}>
        <Text style={[styles.title, styles.center, { color: colors.ink }]}>
          Sign in
        </Text>
        <Text style={[muted, styles.center]}>With your university email.</Text>
      </Stack>
      <Note text={notice} color={colors.warning} />
      <Field
        label="Email"
        required
        error={errors.email}
        errorTestID="email-error"
      >
        <TextField
          testID="email"
          value={values.email}
          onChangeText={value => setField('email', value)}
          onBlur={() => touchField('email')}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          returnKeyType="send"
          onSubmitEditing={() => submit(sendCode)}
          invalid={Boolean(errors.email)}
        />
      </Field>
      <Note text={serverError} color={colors.error} testID="login-error" />
      <Button
        title="Send code"
        wide
        onPress={() => submit(sendCode)}
        loading={busy}
        testID="login-submit"
      />
      {isGoogleSignInConfigured() ? (
        <Button
          title="Continue with Google"
          variant="outline"
          wide
          onPress={signInWithGoogle}
          disabled={busy}
          testID="login-google"
        />
      ) : null}
      <Text style={[muted, styles.center]}>
        Only university domains can sign in.
      </Text>
    </>
  );

  // ----- the code step (S3) -----
  // Six boxes drawn over ONE hidden text input: typing or pasting fills them all.
  // The box where the next character goes gets the coloured ring while typing.
  const code = values.otp.toUpperCase();
  const activeBox = Math.min(code.length, CODE_LENGTH - 1);
  const codeBoxes = [];
  for (let i = 0; i < CODE_LENGTH; i++) {
    const isActive = codeFocused && i === activeBox;
    codeBoxes.push(
      <Stack
        key={i}
        style={{
          ...styles.box,
          borderColor: isActive ? colors.primary : colors.line,
          backgroundColor: colors.card,
          ...(isActive && { ...styles.ring, outlineColor: colors.primaryTint }),
        }}
      >
        <Text style={[styles.boxText, { color: colors.ink }]}>
          {code[i] || ''}
        </Text>
      </Stack>,
    );
  }

  const codeStep = (
    <>
      <Stack direction="row" style={styles.top}>
        <IconButton
          onClick={() => setStep(STEP_EMAIL)}
          data-testid="otp-back"
          aria-label="Back"
          sx={{ p: 0, borderRadius: 0, ...focusRing }}
        >
          <Icon name="chevron-back" size={22} color={colors.inkMute} />
        </IconButton>
      </Stack>
      <Stack>
        <Text style={[styles.title, { color: colors.ink }]}>
          Enter the code
        </Text>
        <Text style={muted}>Sent to {values.email.trim()}</Text>
      </Stack>
      <Tappable onPress={focusCodeInput} style={styles.otp}>
        {codeBoxes}
        <TextInput
          ref={codeInputRef}
          testID="otp"
          value={values.otp}
          // no spaces or tabs (its words joined), and never more than CODE_LENGTH characters
          // (also when pasting)
          onChangeText={text =>
            setField('otp', wordsOf(text).join('').slice(0, CODE_LENGTH))
          }
          onFocus={() => setCodeFocused(true)}
          onBlur={() => setCodeFocused(false)}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={CODE_LENGTH}
          style={styles.hidden}
          caretHidden
          returnKeyType="done"
          onSubmitEditing={() => submit(verify)}
        />
      </Tappable>
      <Note text={errors.otp} color={colors.error} />
      <Note text={serverError} color={colors.error} testID="login-error" />
      <Button
        title="Verify"
        wide
        onPress={() => submit(verify)}
        loading={busy}
        testID="otp-verify"
      />
      <Stack direction="row" style={styles.split}>
        <Text style={muted}>Didn't get it?</Text>
        {wait > 0 ? (
          <Text style={[muted, styles.tabular]}>
            Resend in {formatCountdown(wait)}
          </Text>
        ) : (
          <Text
            style={[styles.sub, { color: colors.primary }]}
            onPress={sendCode}
            testID="otp-resend"
          >
            Resend code
          </Text>
        )}
      </Stack>
    </>
  );

  let content = codeStep;
  if (step === STEP_EMAIL) {
    content = emailStep;
  }

  return (
    <Stack style={{ ...styles.fill, backgroundColor: colors.page }} data-testid="login-screen">
      <Stack style={SCROLL}>
        <Stack
          style={{
            ...styles.body,
            ...(step === STEP_CODE && styles.bodyCode),
            ...(step === STEP_EMAIL && styles.bodyCentered),
          }}
        >
          {content}
        </Stack>
      </Stack>
    </Stack>
  );
}

const SCROLL = { flex: '1 1 0%', minHeight: 0, overflowX: 'hidden', overflowY: 'auto', ...quietScrollbar };

const styles = {
  fill: { flex: 1 },
  body: {
    paddingInline: SPACING.gutter,
    paddingTop: 28,
    paddingBottom: SPACING.xl,
    gap: 18,
  },
  bodyCode: { paddingTop: 12 },
  // the email step sits in the middle of the screen
  bodyCentered: { flexGrow: 1, justifyContent: 'center' },
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    padding: SPACING.xl,
  },
  splashBody: { alignItems: 'center', gap: 18 },
  // the splash logo: a white card with a soft shadow
  logo: {
    display: 'block',
    boxSizing: 'border-box',
    flexShrink: 0,
    objectFit: 'contain',
    width: 168,
    height: 150,
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.xl,
    boxShadow: '0 16px 40px rgba(0,0,0,0.25)',
  },
  splashText: {
    color: '#FFFFFF',
    opacity: 0.9,
    fontSize: 15,
    textAlign: 'center',
    maxWidth: 240,
  },
  splashBtn: { alignSelf: 'center', paddingInline: 28 },
  // the small logo above the email step
  mini: {
    width: 44,
    alignSelf: 'center',
    padding: 3,
    borderWidth: 1,
    borderStyle: 'solid',
    borderRadius: RADIUS.md,
    backgroundColor: '#FFFFFF',
  },
  miniImg: { display: 'block', width: 36, height: 32, objectFit: 'contain' },
  title: TYPE.hero,
  sub: TYPE.sub,
  tabular: { fontVariantNumeric: 'tabular-nums' }, // the countdown digits do not jitter
  center: { textAlign: 'center' },
  centerBlock: { alignItems: 'center' },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 6 },
  otp: { flexDirection: 'row', gap: SPACING.sm },
  box: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderStyle: 'solid',
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxText: { fontSize: 20, fontWeight: '500' },
  ring: { outlineWidth: 3, outlineStyle: 'solid' }, // the active box's ring
  hidden: { position: 'absolute', opacity: 0, width: 1, height: 1 }, // the real input, invisible
  split: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
};

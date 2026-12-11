// Checks for the sign-in form. validate() returns { field: message }; {} means fine.
// Used by: LoginScreen.
import isEmail from 'validator/lib/isEmail';

// ---------- S2 / S3 sign in ----------
// step 1 checks the email only; step 2 also checks the code from the email.
// -> { email?, otp? }. The 6 below is the code length: keep it equal to CODE_LENGTH in
//    LoginScreen.js (a 5-character code = change both).
export function validateLogin(form, step) {
  const errors = {};
  const email = String(form.email || '').trim();
  const otp = String(form.otp || '').trim();
  // validator's isEmail: 'sana@uni.edu.pk' passes; 'sana@uni', 'sa na@uni.pk' fail
  if (!isEmail(email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (step === 2 && otp.length !== 6) {
    errors.otp = 'Enter the code from your email.';
  }
  return errors;
}

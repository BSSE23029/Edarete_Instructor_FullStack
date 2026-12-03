// Sign-in: two steps, exactly as the phone app calls them.
//   POST /api/login?step=1  { email, device... }  -> a 6-digit code is made for that email
//   POST /api/login?step=2  { email, otp, ... }   -> { otpVerif: { access_token, user, roles, permissions } }
// There is no mail server in this project, so the code is printed in the server's console
// (and DEV_FIXED_OTP in .env can pin it to a known value while developing).
const crypto = require('crypto');
const config = require('../config');
const { users, otps } = require('../db/users');
const { signToken } = require('../middleware/requireAuth');
const { badRequest, forbidden } = require('../services/errors');

const MAX_ATTEMPTS = 5;
// what an instructor may do (the phone app checks these names)
const INSTRUCTOR_PERMISSIONS = [
  'view_courses',
  'add_subcomponentmarks',
  'update_subcomponentmarks',
  'add_subcomponents',
  'update_subcomponents',
  'add_classcomponent',
  'publish_obe_grades',
];

// only a hash of the code is stored, never the code itself
const hashOf = code => crypto.createHash('sha256').update(`${code}:${config.jwtSecret}`).digest('hex');

function emailOf(body) {
  const email = String((body && body.email) || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw badRequest('Enter a valid email address.');
  return email;
}

async function stepOne(req, res) {
  const email = emailOf(req.body);
  const user = await users.findByEmail(email);
  const isInstructor = user && (user.roles || []).some(r => r.role_name === 'Instructor');
  if (!isInstructor) throw forbidden('No instructor account uses this email.');

  const code = config.devFixedOtp || String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  const expiresAt = new Date(Date.now() + config.otpTtlMinutes * 60 * 1000);
  await otps.save(email, hashOf(code), expiresAt);
  console.log(`[sign-in] code for ${email}: ${code} (valid ${config.otpTtlMinutes} min)`);
  res.status(200).json({ message: 'A sign-in code has been sent.' });
}

async function stepTwo(req, res) {
  const email = emailOf(req.body);
  const code = String(req.body.otp || '').trim();
  if (!/^\d{6}$/.test(code)) throw badRequest('Enter the 6-digit code.');

  const saved = await otps.findLive(email);
  if (!saved) throw badRequest('That code has expired. Request a new code.');
  if (saved.codeHash !== hashOf(code)) {
    const tries = await otps.addAttempt(email);
    if (tries >= MAX_ATTEMPTS) {
      await otps.remove(email);
      throw badRequest('Too many wrong codes. Request a new code.');
    }
    throw badRequest('That code is not right.');
  }
  await otps.remove(email); // a code works once

  const user = await users.findByEmail(email);
  const role = user.roles.find(r => r.role_name === 'Instructor');
  res.status(200).json({
    otpVerif: {
      access_token: signToken(user, role),
      user: { user_id: user._id, first_name: user.first_name, last_name: user.last_name, email: user.email },
      user_roles_designations_departments: user.roles.map(r => ({
        user_id: user._id,
        email: user.email,
        user_role_designation_department_id: r.urdd,
        role_name: r.role_name,
        designation_name: r.designation_name,
        department_name: r.department_name,
      })),
      user_permissions: Object.fromEntries(user.roles.map(r => [r.urdd, INSTRUCTOR_PERMISSIONS])),
    },
  });
}

// POST /api/login?step=1|2
async function login(req, res, next) {
  try {
    const step = Number(req.query.step);
    if (step === 1) return await stepOne(req, res);
    if (step === 2) return await stepTwo(req, res);
    throw badRequest('step must be 1 or 2.');
  } catch (err) {
    next(err);
  }
}

module.exports = { login, INSTRUCTOR_PERMISSIONS };

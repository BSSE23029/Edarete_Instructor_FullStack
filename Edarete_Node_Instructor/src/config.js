// Settings, read once from .env (Lecture 20: secrets live in .env, never in the code).
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name} in .env (see .env.example)`);
  return value;
}

module.exports = {
  port: Number(process.env.PORT) || 4000,
  mongoUrl: required('MONGO_URL'),
  mongoDb: process.env.MONGO_DB || 'edarete_instructor',
  mongoPoolSize: Number(process.env.MONGO_POOL_SIZE) || 10,
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  otpTtlMinutes: Number(process.env.OTP_TTL_MINUTES) || 10,
  devFixedOtp: process.env.NODE_ENV === 'production' ? '' : process.env.DEV_FIXED_OTP || '',
  uploadDir: path.resolve(__dirname, '..', process.env.UPLOAD_DIR || 'uploads'),
  uploadMaxBytes: (Number(process.env.UPLOAD_MAX_MB) || 5) * 1024 * 1024,
  webOrigin: process.env.WEB_ORIGIN || 'http://localhost:5180',
};

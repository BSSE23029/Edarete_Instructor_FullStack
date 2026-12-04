import CryptoJS from 'crypto-js';
import env from '../config/env';

// The two layers of AES that the main Edarete server (Edarete_Node) requires.
// Same settings as the phone app (Edarete_Mobile_Instructor/src/api/client.js).
//   inner layer = AES( body + actionPerformerURDD,           key = token + PLATFORM_KEY )
//   outer layer = AES( { reqData: inner, encryptionDetails }, key = SECRET_KEY )
// The reply's `payload` is encrypted with the same inner key.

// The key must be exactly 32 characters: cut if longer, padded with "0" if shorter.
function makeAesKey(key) {
  return CryptoJS.enc.Utf8.parse(String(key).slice(0, 32).padEnd(32, '0'));
}

const AES_OPTIONS = { mode: CryptoJS.mode.ECB, padding: CryptoJS.pad.Pkcs7 };

export function encryptObject(object, key) {
  return CryptoJS.AES.encrypt(JSON.stringify(object), makeAesKey(key), AES_OPTIONS).toString();
}

export function decryptObject(text, key) {
  const decrypted = CryptoJS.AES.decrypt(text, makeAesKey(key), AES_OPTIONS);
  return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
}

export function seal(payload, innerKey) {
  return encryptObject(
    {
      reqData: encryptObject(payload, innerKey),
      encryptionDetails: {
        PlatformName: env.PLATFORM_NAME,
        PlatformVersion: env.PLATFORM_VERSION,
      },
    },
    env.SECRET_KEY,
  );
}

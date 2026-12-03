// requireAuth: the guard in front of every route except sign-in (Lecture 19's per-route guard,
// made real). It reads "Authorization: Bearer <token>", checks the token's signature and age,
// loads the user, and puts them on req.user for the controllers.
//   no / bad / expired token  -> 401 (the app then signs the user out)
//   not an instructor         -> 403
// A token close to expiry is renewed: the new one goes back in the x-new-accesstoken header,
// which the app picks up by itself (store tokenRotated).
const jwt = require('jsonwebtoken');
const config = require('../config');
const { users } = require('../db/users');
const { unauthorized, forbidden } = require('../services/errors');

const RENEW_WITHIN_S = 60 * 60; // renew when less than an hour is left

function signToken(user, role) {
  return jwt.sign({ sub: String(user._id), urdd: role.urdd }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) throw unauthorized('Please sign in.');

    let claims;
    try {
      claims = jwt.verify(token, config.jwtSecret);
    } catch (e) {
      throw unauthorized('Your session has expired. Please sign in again.');
    }

    const user = await users.findById(claims.sub);
    if (!user) throw unauthorized('This account no longer exists.');
    const role = (user.roles || []).find(r => r.role_name === 'Instructor');
    if (!role) throw forbidden('This app is for instructors.');

    req.user = user;
    req.role = role;
    if (claims.exp - Date.now() / 1000 < RENEW_WITHIN_S) {
      res.set('x-new-accesstoken', signToken(user, role));
    }
    next();
  } catch (err) {
    next(err); // hand off to the error handler
  }
}

module.exports = { requireAuth, signToken };

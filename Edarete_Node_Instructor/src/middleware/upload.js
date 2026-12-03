// upload: receiving a photo (Lecture 22). multer is Express middleware that reads a
// multipart/form-data request, saves the file to disk and fills in req.file.
//   diskStorage  which folder, and a file name the SERVER chooses (never the user's name as-is)
//   fileFilter   JPEG / PNG / WebP only
//   limits       at most 5 MB (UPLOAD_MAX_MB) and one file
// .single('photo') takes the one file in the form field called "photo".
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const config = require('../config');

fs.mkdirSync(config.uploadDir, { recursive: true });

const TYPES = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, config.uploadDir),
  // e.g. 1765112345678-3f9a1c2b.jpg: a timestamp + random part, and the extension of its type
  filename: (req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${TYPES[file.mimetype]}`),
});

const upload = multer({
  storage,
  limits: { fileSize: config.uploadMaxBytes, files: 1 },
  fileFilter: (req, file, cb) => {
    if (TYPES[file.mimetype]) return cb(null, true);
    const err = new Error('Only JPEG, PNG or WebP photos can be uploaded.');
    err.code = 'WRONG_TYPE';
    cb(err, false);
  },
});

// the file on disk behind a /uploads/... address (only names inside the upload folder)
function fileOfUrl(url) {
  if (!url || !String(url).startsWith('/uploads/')) return null;
  return path.join(config.uploadDir, path.basename(url));
}

// remove an uploaded file; a file already gone is not an error
function removeUpload(url) {
  const file = fileOfUrl(url);
  if (!file) return Promise.resolve();
  return fs.promises.unlink(file).catch(err => {
    if (err.code !== 'ENOENT') console.warn('Could not remove', file, err.message);
  });
}

module.exports = { photo: upload.single('photo'), removeUpload };

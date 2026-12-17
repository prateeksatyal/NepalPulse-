const fs = require('fs');
const path = require('path');
const multer = require('multer');

const uploadDir = path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    cb(null, `${Date.now()}_${base}${ext}`);
  }
});

const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'application/pdf']);

function fileFilter(req, file, cb) {
  if (!allowedMimeTypes.has(file.mimetype)) {
    const err = new Error('Only JPG, PNG, and PDF supporting documents are allowed.');
    err.statusCode = 400;
    return cb(err, false);
  }
  return cb(null, true);
}

function hasValidMagicBytes(filePath, mimetype) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const buf = Buffer.alloc(4);
    const bytesRead = fs.readSync(fd, buf, 0, 4, 0);
    if (bytesRead < 3) return false;

    if (mimetype === 'image/jpeg') {
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    }
    if (mimetype === 'image/png') {
      return bytesRead === 4 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    }
    if (mimetype === 'application/pdf') {
      return bytesRead === 4 && buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46;
    }
    return false;
  } finally {
    fs.closeSync(fd);
  }
}

function cleanupFiles(files) {
  for (const f of files || []) {
    try {
      if (f && f.path && fs.existsSync(f.path)) fs.unlinkSync(f.path);
    } catch (_) {}
  }
}

function validateUploadedFiles(req, res, next) {
  const files = req.files || (req.file ? [req.file] : []);
  for (const file of files) {
    if (!hasValidMagicBytes(file.path, file.mimetype)) {
      cleanupFiles(files);
      return res.status(400).json({
        success: false,
        message: 'Uploaded file content does not match an allowed JPG, PNG, or PDF signature.'
      });
    }
  }
  return next();
}

const uploadEvidence = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

module.exports = { uploadEvidence, validateUploadedFiles, uploadDir };

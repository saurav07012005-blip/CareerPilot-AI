import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { env } from '../config/env.js';
import { Errors } from '../utils/AppError.js';

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.docx']);
const ALLOWED_MIMES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/octet-stream' // Some clients send octet-stream; magic bytes check enforces truth
]);

function ensureUploadDir() {
  if (!fs.existsSync(env.uploadDir)) {
    fs.mkdirSync(env.uploadDir, { recursive: true });
  }
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureUploadDir();
    cb(null, env.uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '';
    cb(null, `${crypto.randomUUID()}${safeExt}`);
  }
});

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return cb(Errors.badRequest('Only PDF and DOCX files are supported (.pdf, .docx).'));
  }
  if (!ALLOWED_MIMES.has(file.mimetype)) {
    return cb(Errors.badRequest(`Unsupported MIME type: ${file.mimetype}. Upload a valid PDF or DOCX file.`));
  }
  return cb(null, true);
}

export const resumeUploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.maxUploadMb * 1024 * 1024,
    files: 1
  }
}).single('file');

/**
 * Validates file signature (magic bytes) on disk.
 * PDF begins with %PDF- (0x25 0x50 0x44 0x46 0x2D).
 * DOCX is a ZIP container beginning with PK\x03\x04 (0x50 0x4B 0x03 0x04).
 */
export function verifyFileMagicBytes(buffer, ext) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 8) {
    return false;
  }
  if (ext === '.pdf') {
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (ext === '.docx') {
    return buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04;
  }
  return false;
}

import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { config } from '../config.js';
import { AppError } from '../errors.js';

const extensions = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, config.uploadDir),
  filename: (req, file, cb) => cb(null, randomUUID() + extensions.get(file.mimetype)),
});

export const uploadRoomPhoto = multer({
  storage,
  limits: { fileSize: config.maxPhotoMb * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!extensions.has(file.mimetype)) {
      return cb(new AppError(400, 'VALIDATION', 'Недопустимый тип файла'));
    }
    cb(null, true);
  },
}).single('photo');

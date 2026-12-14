import 'dotenv/config';
import path from 'node:path';
import fs from 'node:fs';

export const config = {
  port: Number(process.env.PORT || 3000),
  databaseUrl: process.env.DATABASE_URL || 'postgres://itbook:itbook@db:5432/itbook',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  jwtExpires: process.env.JWT_EXPIRES || '7d',
  uploadDir: path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads'),
  maxPhotoMb: Number(process.env.MAX_PHOTO_MB || 2),
};

// Каталог для фото создаём заранее, чтобы multer не упал на отсутствующей папке
fs.mkdirSync(config.uploadDir, { recursive: true });
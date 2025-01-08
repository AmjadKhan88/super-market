import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 6,
  },
  fileFilter: (_req, file, cb) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return cb(ApiError.badRequest('Only JPG, PNG, WEBP, GIF or AVIF images are allowed'));
    }
    return cb(null, true);
  },
});

export const uploadSingle = upload.single('file');
export const uploadMultiple = upload.array('files', 6);

import { Router } from 'express';
import multer from 'multer';
import { env } from '../config/env.js';
import { uploadImage } from '../controllers/upload.controller.js';
import { requireAuth, requireRoles } from '../middlewares/auth.js';

const router = Router();
const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.uploadMaxBytes
  },
  fileFilter(req, file, callback) {
    if (!allowedImageTypes.includes(file.mimetype)) {
      return callback(new Error('Only JPG, PNG, WEBP, and GIF image files are allowed'));
    }

    callback(null, true);
  }
});

router.post('/image', requireAuth, requireRoles('seller'), upload.single('image'), uploadImage);

export default router;

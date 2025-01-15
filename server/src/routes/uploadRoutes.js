import { Router } from 'express';
import { uploadImages } from '../controllers/uploadController.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadMultiple } from '../middleware/upload.js';

const router = Router();

// Authentication is required for every upload. The controller allows product
// images for admins and avatar images for any signed-in customer.
router.post('/', requireAuth, uploadMultiple, uploadImages);

export default router;

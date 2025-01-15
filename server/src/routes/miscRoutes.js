import { Router } from 'express';
import { contact, subscribe } from '../controllers/miscController.js';
import { contactLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { contactSchema, newsletterSchema } from '../validators/schemas.js';

const router = Router();

router.post('/newsletter', contactLimiter, validate(newsletterSchema), subscribe);
router.post('/contact', contactLimiter, validate(contactSchema), contact);

export default router;

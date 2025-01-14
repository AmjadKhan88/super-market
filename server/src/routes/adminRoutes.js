import { Router } from 'express';
import {
  getMessages,
  getOrders,
  getProduct,
  getProducts,
  getStats,
  markMessageRead,
  patchOrderStatus,
} from '../controllers/adminController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateOrderStatusSchema } from '../validators/schemas.js';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/stats', getStats);
router.get('/products', getProducts);
router.get('/products/:id', getProduct);
router.get('/orders', getOrders);
router.patch('/orders/:id/status', validate(updateOrderStatusSchema), patchOrderStatus);
router.get('/messages', getMessages);
router.patch('/messages/:id/read', markMessageRead);

export default router;

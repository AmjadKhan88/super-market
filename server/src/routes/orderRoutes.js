import { Router } from 'express';
import { getMyOrder, myOrders, placeOrder } from '../controllers/orderController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createOrderSchema } from '../validators/schemas.js';

const router = Router();

router.use(requireAuth);
router.post('/', validate(createOrderSchema), placeOrder);
router.get('/mine', myOrders);
router.get('/:id', getMyOrder);

export default router;

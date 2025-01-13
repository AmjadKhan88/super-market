import { Router } from 'express';
import {
  createProduct,
  getFilters,
  getProduct,
  getProducts,
  removeProduct,
  updateProduct,
} from '../controllers/productController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { productSchema, updateProductSchema } from '../validators/schemas.js';

const router = Router();

router.get('/', getProducts);
router.get('/meta/filters', getFilters);
router.get('/:slug', getProduct);

router.post('/', requireAuth, requireAdmin, validate(productSchema), createProduct);
router.patch('/:id', requireAuth, requireAdmin, validate(updateProductSchema), updateProduct);
router.delete('/:id', requireAuth, requireAdmin, removeProduct);

export default router;

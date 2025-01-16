import { Router } from 'express';
import authRoutes from './authRoutes.js';
import productRoutes from './productRoutes.js';
import orderRoutes from './orderRoutes.js';
import adminRoutes from './adminRoutes.js';
import uploadRoutes from './uploadRoutes.js';
import miscRoutes from './miscRoutes.js';
import { freeShippingInfo } from '../controllers/orderController.js';
import { db } from '../db/index.js';
import { isCloudinaryConfigured, isMailConfigured } from '../config/env.js';
import { uploadProvider } from '../services/uploadService.js';

const router = Router();

router.get('/health', (_req, res) => {
  const dbOk = (() => {
    try {
      return db.prepare('SELECT 1 AS ok').get().ok === 1;
    } catch {
      return false;
    }
  })();

  res.json({
    success: true,
    data: {
      status: dbOk ? 'ok' : 'degraded',
      database: dbOk ? 'connected' : 'error',
      mail: isMailConfigured ? 'gmail' : 'preview',
      uploads: uploadProvider(),
      cloudinary: isCloudinaryConfigured,
      store: freeShippingInfo(),
      time: new Date().toISOString(),
    },
  });
});

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/orders', orderRoutes);
router.use('/admin', adminRoutes);
router.use('/uploads', uploadRoutes);
router.use('/', miscRoutes);

export default router;

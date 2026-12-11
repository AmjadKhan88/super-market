import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createOrder,
  getOrderById,
  listOrders,
} from '../repositories/orderRepository.js';
import { sendMail } from '../services/mailer.js';
import { orderConfirmationEmail } from '../services/emailTemplates.js';

export const placeOrder = asyncHandler(async (req, res) => {
  const { items, shipping, paymentMethod, notes } = req.body;

  const order = await createOrder({
    user: req.user,
    shipping,
    items,
    paymentMethod,
    notes,
  });

  void sendMail({
    to: order.email,
    ...orderConfirmationEmail({ name: order.customerName, order }),
  }).catch((error) => console.error('[mail] order confirmation failed:', error.message));

  res.status(201).json({
    success: true,
    message: `Order ${order.orderNumber} placed successfully`,
    data: order,
  });
});

export const myOrders = asyncHandler(async (req, res) => {
  const result = await listOrders({
    userId: req.user.id,
    page: req.query.page,
    limit: req.query.limit || 10,
  });
  res.json({ success: true, data: result.items, pagination: result.pagination });
});

export const getMyOrder = asyncHandler(async (req, res) => {
  const order = await getOrderById(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');

  const isOwner = order.userId === req.user.id;
  if (!isOwner && req.user.role !== 'admin') {
    throw ApiError.forbidden('You do not have access to this order');
  }

  res.json({ success: true, data: order });
});

export const freeShippingInfo = () => ({
  threshold: env.freeShippingThreshold,
  fee: env.shippingFee,
});

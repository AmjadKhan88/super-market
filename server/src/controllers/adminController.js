import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parseProductFilters } from '../utils/productQuery.js';
import {
  findAllProducts,
  findProductById,
} from '../repositories/productRepository.js';
import {
  listOrders,
  updateOrderStatus,
} from '../repositories/orderRepository.js';
import {
  getAdminMessages,
  getDashboardStats,
  markContactMessageRead,
} from '../repositories/statsRepository.js';

export const getStats = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await getDashboardStats() });
});

export const getProducts = asyncHandler(async (req, res) => {
  const filters = parseProductFilters(req.query);
  const isActive = req.query.isActive;
  const result = await findAllProducts({
    ...filters,
    includeInactive: true,
    ...(isActive === 'true' ? { isActive: true } : isActive === 'false' ? { isActive: false } : {}),
  });
  res.json({ success: true, data: result.items, pagination: result.pagination });
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await findProductById(req.params.id);
  if (!product) throw ApiError.notFound('Product not found');
  res.json({ success: true, data: product });
});

export const getOrders = asyncHandler(async (req, res) => {
  const result = await listOrders({
    page: req.query.page,
    limit: req.query.limit || 12,
    status: req.query.status,
    search: req.query.search,
  });
  res.json({ success: true, data: result.items, pagination: result.pagination });
});

export const patchOrderStatus = asyncHandler(async (req, res) => {
  const order = await updateOrderStatus(req.params.id, req.body.status);
  if (!order) throw ApiError.notFound('Order not found');
  res.json({ success: true, message: `Order marked as ${order.status}`, data: order });
});

export const getMessages = asyncHandler(async (req, res) => {
  const result = await getAdminMessages({ page: req.query.page, limit: req.query.limit });
  res.json({ success: true, data: result.items, pagination: result.pagination });
});

export const markMessageRead = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid message id');

  const message = await markContactMessageRead(id);
  if (!message) throw ApiError.notFound('Message not found');

  res.json({ success: true, message: 'Message marked as read', data: message });
});

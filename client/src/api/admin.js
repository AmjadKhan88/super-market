import { api } from './client';

export const fetchAdminStats = async () => (await api.get('/admin/stats')).data;

export const fetchAdminProducts = async (params = {}) =>
  (await api.get('/admin/products', { params })).data;

export const fetchAdminProduct = async (id) =>
  (await api.get(`/admin/products/${id}`)).data;

export const createProductRequest = async (payload) =>
  (await api.post('/products', payload)).data;

export const updateProductRequest = async ({ id, ...payload }) =>
  (await api.patch(`/products/${id}`, payload)).data;

export const deleteProductRequest = async (id) =>
  (await api.delete(`/products/${id}`)).data;

export const fetchAdminOrders = async (params = {}) =>
  (await api.get('/admin/orders', { params })).data;

export const updateOrderStatusRequest = async ({ id, status }) =>
  (await api.patch(`/admin/orders/${id}/status`, { status })).data;

export const fetchAdminMessages = async (params = {}) =>
  (await api.get('/admin/messages', { params })).data;

export const markMessageReadRequest = async (id) =>
  (await api.patch(`/admin/messages/${id}/read`)).data;

export const uploadImagesRequest = async ({ files, type = 'product' }) => {
  const formData = new FormData();
  files.forEach((file) => formData.append('files', file));
  formData.append('type', type);
  return (
    await api.post('/uploads', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  ).data;
};

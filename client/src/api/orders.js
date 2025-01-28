import { api } from './client';

export const createOrderRequest = async (payload) => (await api.post('/orders', payload)).data;
export const fetchMyOrders = async (params = {}) =>
  (await api.get('/orders/mine', { params })).data;
export const fetchOrder = async (id) => (await api.get(`/orders/${id}`)).data;

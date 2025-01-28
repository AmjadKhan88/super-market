import { api } from './client';

export const fetchProducts = async (params = {}) =>
  (await api.get('/products', { params })).data;

export const fetchProduct = async (slug) =>
  (await api.get(`/products/${encodeURIComponent(slug)}`)).data;

export const fetchProductFilters = async (gender) =>
  (await api.get('/products/meta/filters', { params: gender ? { gender } : {} })).data;

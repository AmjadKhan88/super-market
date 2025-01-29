import { api } from './client';

export const subscribeRequest = async (payload) =>
  (await api.post('/newsletter', payload)).data;

export const sendContactRequest = async (payload) =>
  (await api.post('/contact', payload)).data;

export const fetchHealth = async () => (await api.get('/health')).data;

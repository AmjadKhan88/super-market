import { api } from './client';

export const registerRequest = async (payload) => (await api.post('/auth/register', payload)).data;
export const loginRequest = async (payload) => (await api.post('/auth/login', payload)).data;
export const fetchMe = async () => (await api.get('/auth/me')).data;
export const forgotPasswordRequest = async (payload) =>
  (await api.post('/auth/forgot-password', payload)).data;
export const resetPasswordRequest = async ({ token, password }) =>
  (await api.post(`/auth/reset-password/${token}`, { password })).data;
export const updateProfileRequest = async (payload) =>
  (await api.patch('/auth/profile', payload)).data;

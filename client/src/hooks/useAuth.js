import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  forgotPasswordRequest,
  loginRequest,
  registerRequest,
  resetPasswordRequest,
  updateProfileRequest,
} from '@/api/auth';
import { getErrorMessage } from '@/api/client';
import { logout, selectToken, setCredentials, setUser } from '@/features/auth/authSlice';

export function useLogin() {
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: loginRequest,
    onSuccess: (response) => {
      dispatch(setCredentials(response.data));
      toast.success(response.message || 'Welcome back');
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Unable to sign in')),
  });
}

export function useRegister() {
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: registerRequest,
    onSuccess: (response) => {
      dispatch(setCredentials(response.data));
      toast.success(response.message || 'Account created');
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Unable to create your account')),
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: forgotPasswordRequest,
    onSuccess: (response) => toast.success(response.message, { duration: 5000 }),
    onError: (error) => toast.error(getErrorMessage(error, 'Unable to send the reset link')),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: resetPasswordRequest,
    onSuccess: (response) => toast.success(response.message),
    onError: (error) => toast.error(getErrorMessage(error, 'Unable to reset your password')),
  });
}

export function useUpdateProfile() {
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: updateProfileRequest,
    onSuccess: (response) => {
      dispatch(setUser(response.data));
      toast.success(response.message || 'Profile updated');
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Unable to update your profile')),
  });
}

export function useLogout() {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const token = useSelector(selectToken);

  return useCallback(() => {
    dispatch(logout());
    queryClient.removeQueries({ queryKey: ['orders'] });
    queryClient.removeQueries({ queryKey: ['admin'] });
    if (token) toast.success('You are signed out');
  }, [dispatch, queryClient, token]);
}

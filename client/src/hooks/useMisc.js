import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { sendContactRequest, subscribeRequest } from '@/api/misc';
import { getErrorMessage } from '@/api/client';

export function useNewsletter() {
  return useMutation({
    mutationFn: subscribeRequest,
    onSuccess: (response) => toast.success(response.message),
    onError: (error) => toast.error(getErrorMessage(error, 'Unable to subscribe right now')),
  });
}

export function useContact() {
  return useMutation({
    mutationFn: sendContactRequest,
    onSuccess: (response) => toast.success(response.message),
    onError: (error) => toast.error(getErrorMessage(error, 'Unable to send your message')),
  });
}

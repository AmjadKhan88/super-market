import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMe } from '@/api/auth';
import { logout, selectToken, setUser } from '@/features/auth/authSlice';

/**
 * Revalidates the persisted session once per token so a stale or revoked JWT
 * does not leave the UI believing the user is still signed in.
 */
export default function SessionSync() {
  const dispatch = useDispatch();
  const token = useSelector(selectToken);

  useEffect(() => {
    if (!token) return undefined;
    let cancelled = false;

    fetchMe()
      .then((response) => {
        if (!cancelled) dispatch(setUser(response.data));
      })
      .catch((error) => {
        if (cancelled) return;
        if (error?.response?.status === 401) dispatch(logout());
      });

    return () => {
      cancelled = true;
    };
  }, [token, dispatch]);

  return null;
}

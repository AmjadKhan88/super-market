import { configureStore } from '@reduxjs/toolkit';
import authReducer from '@/features/auth/authSlice';
import cartReducer from '@/features/cart/cartSlice';
import uiReducer from '@/features/ui/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    ui: uiReducer,
  },
});

let lastAuth = '';
let lastCart = '';

store.subscribe(() => {
  try {
    const { auth, cart } = store.getState();

    const authJson =
      auth.token && auth.user ? JSON.stringify({ user: auth.user, token: auth.token }) : '';
    if (authJson !== lastAuth) {
      if (authJson) localStorage.setItem('dm_auth', authJson);
      else localStorage.removeItem('dm_auth');
      lastAuth = authJson;
    }

    const cartJson = JSON.stringify(cart.items);
    if (cartJson !== lastCart) {
      localStorage.setItem('dm_cart', cartJson);
      lastCart = cartJson;
    }
  } catch {
    // storage may be unavailable (private mode); the app still works in-memory
  }
});

export default store;

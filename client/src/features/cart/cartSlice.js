import { createSlice } from '@reduxjs/toolkit';

const loadCart = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem('dm_cart') || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) => item && Number.isFinite(Number(item.productId)) && Number(item.quantity) > 0
    );
  } catch {
    return [];
  }
};

const initialState = {
  items: typeof window !== 'undefined' ? loadCart() : [],
};

const sameLine = (item, productId, size) =>
  item.productId === productId && (item.size || null) === (size || null);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem(state, action) {
      const { product, quantity = 1, size = null } = action.payload;
      if (!product?.id) return;

      const normalizedSize = size || (product.sizes?.length === 1 ? product.sizes[0] : null);
      const maxStock = Math.max(1, Number(product.stock) || 1);
      const existing = state.items.find((item) => sameLine(item, product.id, normalizedSize));

      if (existing) {
        existing.quantity = Math.min(maxStock, existing.quantity + quantity);
        existing.stock = product.stock;
        existing.price = product.price;
      } else {
        state.items.push({
          productId: product.id,
          slug: product.slug,
          title: product.title,
          image: product.images?.[0] || null,
          price: product.price,
          comparePrice: product.comparePrice ?? null,
          size: normalizedSize,
          quantity: Math.min(maxStock, quantity),
          stock: product.stock,
        });
      }
    },
    removeItem(state, action) {
      const { productId, size } = action.payload;
      state.items = state.items.filter((item) => !sameLine(item, productId, size));
    },
    setQuantity(state, action) {
      const { productId, size, quantity } = action.payload;
      const item = state.items.find((entry) => sameLine(entry, productId, size));
      if (!item) return;
      const maxStock = Math.max(1, Number(item.stock) || 1);
      item.quantity = Math.min(maxStock, Math.max(1, Number(quantity) || 1));
    },
    replaceCart(state, action) {
      state.items = Array.isArray(action.payload) ? action.payload : [];
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

export const { addItem, removeItem, setQuantity, replaceCart, clearCart } = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = (state) =>
  state.cart.items.reduce((total, item) => total + item.quantity, 0);
export const selectCartSubtotal = (state) =>
  state.cart.items.reduce((total, item) => total + item.price * item.quantity, 0);

export default cartSlice.reducer;

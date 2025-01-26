import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  cartOpen: false,
  mobileNavOpen: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    openCart(state) {
      state.cartOpen = true;
      state.mobileNavOpen = false;
    },
    closeCart(state) {
      state.cartOpen = false;
    },
    toggleCart(state) {
      state.cartOpen = !state.cartOpen;
    },
    openMobileNav(state) {
      state.mobileNavOpen = true;
      state.cartOpen = false;
    },
    closeMobileNav(state) {
      state.mobileNavOpen = false;
    },
    toggleMobileNav(state) {
      state.mobileNavOpen = !state.mobileNavOpen;
    },
    closeOverlays(state) {
      state.cartOpen = false;
      state.mobileNavOpen = false;
    },
  },
});

export const {
  openCart,
  closeCart,
  toggleCart,
  openMobileNav,
  closeMobileNav,
  toggleMobileNav,
  closeOverlays,
} = uiSlice.actions;

export default uiSlice.reducer;

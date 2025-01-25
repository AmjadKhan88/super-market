import { createSlice } from '@reduxjs/toolkit';

const loadAuth = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem('dm_auth') || 'null');
    if (parsed?.token && parsed?.user) return parsed;
  } catch {
    // ignore malformed storage
  }
  return null;
};

const saved = typeof window !== 'undefined' ? loadAuth() : null;

const initialState = {
  user: saved?.user ?? null,
  token: saved?.token ?? null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action) {
      state.user = action.payload.user;
      state.token = action.payload.token;
    },
    setUser(state, action) {
      state.user = action.payload;
    },
    logout(state) {
      state.user = null;
      state.token = null;
    },
  },
});

export const { setCredentials, setUser, logout } = authSlice.actions;

export const selectAuth = (state) => state.auth;
export const selectUser = (state) => state.auth.user;
export const selectToken = (state) => state.auth.token;
export const selectIsAuthenticated = (state) => Boolean(state.auth.token);
export const selectIsAdmin = (state) => state.auth.user?.role === 'admin';

export default authSlice.reducer;

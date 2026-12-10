import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  clearAuthSession,
  loadAuthSession,
  saveAuthSession,
} from '../services/tokenStorage';
import { AuthSession, AuthUser } from '../types/auth.types';

export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isHydrated: boolean;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isHydrated: false,
};

export const hydrateAuth = createAsyncThunk<AuthSession | null>(
  'auth/hydrate',
  async () => {
    return loadAuthSession();
  },
);

export const persistAuthSession = createAsyncThunk<AuthSession, AuthSession>(
  'auth/persistSession',
  async session => {
    await saveAuthSession(session);
    return session;
  },
);

export const logoutUser = createAsyncThunk<void>('auth/logout', async () => {
  await clearAuthSession();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setSession(state, action: PayloadAction<AuthSession>) {
      state.user = action.payload.user;
      state.token = action.payload.token;
    },
    clearSession(state) {
      state.user = null;
      state.token = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(hydrateAuth.fulfilled, (state, action) => {
        if (action.payload) {
          state.user = action.payload.user;
          state.token = action.payload.token;
        }
        state.isHydrated = true;
      })
      .addCase(hydrateAuth.rejected, state => {
        state.isHydrated = true;
      })
      .addCase(persistAuthSession.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(logoutUser.fulfilled, state => {
        state.user = null;
        state.token = null;
      });
  },
});

export const { setSession, clearSession } = authSlice.actions;
export default authSlice.reducer;


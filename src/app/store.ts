import { configureStore } from '@reduxjs/toolkit';
import { authApi } from '../features/auth/api/authApi';
import authReducer from '../features/auth/store/authSlice';
import favouritesReducer from '../features/favourites/store/favouritesSlice';
import { sportsApi } from '../features/sports/api/sportsApi';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    [authApi.reducerPath]: authApi.reducer,
    [sportsApi.reducerPath]: sportsApi.reducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware().concat(authApi.middleware, sportsApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;


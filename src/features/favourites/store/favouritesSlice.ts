import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { SportTeam } from '../../sports/types/sports.types';
import {
  clearStoredFavourites,
  loadFavourites,
  saveFavourites,
} from '../services/favouritesStorage';

export interface FavouritesState {
  items: SportTeam[];
  isHydrated: boolean;
}

const initialState: FavouritesState = {
  items: [],
  isHydrated: false,
};

export const hydrateFavourites = createAsyncThunk<SportTeam[]>(
  'favourites/hydrate',
  async () => {
    return loadFavourites();
  },
);

export const toggleFavouriteAndPersist = createAsyncThunk<
  SportTeam[],
  SportTeam,
  { state: { favourites: FavouritesState } }
>('favourites/toggleAndPersist', async (team, { getState }) => {
  const current = getState().favourites.items;
  const exists = current.some(item => item.id === team.id);
  const nextItems = exists
    ? current.filter(item => item.id !== team.id)
    : [team, ...current];
  await saveFavourites(nextItems);
  return nextItems;
});

export const removeFavouriteAndPersist = createAsyncThunk<
  SportTeam[],
  string,
  { state: { favourites: FavouritesState } }
>('favourites/removeAndPersist', async (teamId, { getState }) => {
  const nextItems = getState().favourites.items.filter(
    item => item.id !== teamId,
  );
  await saveFavourites(nextItems);
  return nextItems;
});

export const clearFavouritesAndPersist = createAsyncThunk<void>(
  'favourites/clearAndPersist',
  async () => {
    await clearStoredFavourites();
  },
);

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    toggleFavourite(state, action: PayloadAction<SportTeam>) {
      const exists = state.items.some(item => item.id === action.payload.id);
      if (exists) {
        state.items = state.items.filter(item => item.id !== action.payload.id);
      } else {
        state.items.unshift(action.payload);
      }
    },
    removeFavourite(state, action: PayloadAction<string>) {
      state.items = state.items.filter(item => item.id !== action.payload);
    },
    setFavourites(state, action: PayloadAction<SportTeam[]>) {
      state.items = action.payload;
    },
    clearFavourites(state) {
      state.items = [];
    },
  },
  extraReducers: builder => {
    builder
      .addCase(hydrateFavourites.fulfilled, (state, action) => {
        state.items = action.payload;
        state.isHydrated = true;
      })
      .addCase(hydrateFavourites.rejected, state => {
        state.isHydrated = true;
      })
      .addCase(toggleFavouriteAndPersist.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(removeFavouriteAndPersist.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(clearFavouritesAndPersist.fulfilled, state => {
        state.items = [];
      });
  },
});

export const {
  toggleFavourite,
  removeFavourite,
  setFavourites,
  clearFavourites,
} = favouritesSlice.actions;

export const selectFavourites = (state: { favourites: FavouritesState }) =>
  state.favourites.items;

export const selectIsFavourite = (
  state: { favourites: FavouritesState },
  teamId: string,
) => state.favourites.items.some(item => item.id === teamId);

export const selectFavouritesCount = (state: { favourites: FavouritesState }) =>
  state.favourites.items.length;

export default favouritesSlice.reducer;


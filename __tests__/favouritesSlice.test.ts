jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

import favouritesReducer, {
  clearFavourites,
  FavouritesState,
  hydrateFavourites,
  removeFavourite,
  selectFavourites,
  selectFavouritesCount,
  selectIsFavourite,
  setFavourites,
  toggleFavourite,
} from '../src/features/favourites/store/favouritesSlice';
import { SportTeam } from '../src/features/sports/types/sports.types';

const sriLankaCricket: SportTeam = {
  id: '135001',
  name: 'Sri Lanka',
  sport: 'Cricket',
  league: 'International Cricket',
  country: 'Sri Lanka',
  stadium: 'R. Premadasa Stadium',
};

const colomboStrikers: SportTeam = {
  id: '135002',
  name: 'Colombo Strikers',
  sport: 'Cricket',
  league: 'Lanka Premier League',
  country: 'Sri Lanka',
};

describe('favouritesSlice reducer and selectors', () => {
  const initialState: FavouritesState = {
    items: [],
    isHydrated: false,
  };

  it('adds a team on toggleFavourite when not yet saved', () => {
    const next = favouritesReducer(
      initialState,
      toggleFavourite(sriLankaCricket),
    );

    expect(next.items).toHaveLength(1);
    expect(next.items[0]).toEqual(sriLankaCricket);
    expect(selectIsFavourite({ favourites: next }, sriLankaCricket.id)).toBe(
      true,
    );
    expect(selectFavouritesCount({ favourites: next })).toBe(1);
  });

  it('removes a team on toggleFavourite when already saved', () => {
    const seeded: FavouritesState = {
      items: [sriLankaCricket, colomboStrikers],
      isHydrated: true,
    };

    const next = favouritesReducer(seeded, toggleFavourite(sriLankaCricket));

    expect(next.items).toEqual([colomboStrikers]);
    expect(selectIsFavourite({ favourites: next }, sriLankaCricket.id)).toBe(
      false,
    );
  });

  it('removes a specific team by ID with removeFavourite', () => {
    const seeded: FavouritesState = {
      items: [sriLankaCricket, colomboStrikers],
      isHydrated: true,
    };

    const next = favouritesReducer(seeded, removeFavourite(colomboStrikers.id));

    expect(selectFavourites({ favourites: next })).toEqual([sriLankaCricket]);
  });

  it('replaces and clears favourites cleanly', () => {
    const populated = favouritesReducer(
      initialState,
      setFavourites([sriLankaCricket, colomboStrikers]),
    );
    expect(populated.items).toHaveLength(2);

    const cleared = favouritesReducer(populated, clearFavourites());
    expect(cleared.items).toEqual([]);
  });

  it('marks state hydrated when hydrateFavourites fulfills or rejects', () => {
    const fulfilled = favouritesReducer(
      initialState,
      hydrateFavourites.fulfilled([sriLankaCricket], 'req-1'),
    );
    expect(fulfilled.isHydrated).toBe(true);
    expect(fulfilled.items).toEqual([sriLankaCricket]);

    const rejected = favouritesReducer(
      initialState,
      hydrateFavourites.rejected(new Error('Storage error'), 'req-2'),
    );
    expect(rejected.isHydrated).toBe(true);
  });
});


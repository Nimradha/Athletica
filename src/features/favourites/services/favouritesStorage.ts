import AsyncStorage from '@react-native-async-storage/async-storage';
import { SportTeam } from '../../sports/types/sports.types';

const FAVOURITES_STORAGE_KEY = '@athletica/favourites_v1';

/**
 * Loads persisted favourite teams from AsyncStorage.
 * Note: AsyncStorage is used exclusively for non-sensitive favourites data;
 * auth tokens are stored securely via react-native-keychain.
 */
export async function loadFavourites(): Promise<SportTeam[]> {
  try {
    const raw = await AsyncStorage.getItem(FAVOURITES_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SportTeam[]) : [];
  } catch {
    return [];
  }
}

/**
 * Persists the current list of favourite teams to AsyncStorage.
 */
export async function saveFavourites(items: SportTeam[]): Promise<void> {
  await AsyncStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(items));
}

/**
 * Clears all persisted favourites from AsyncStorage.
 */
export async function clearStoredFavourites(): Promise<void> {
  await AsyncStorage.removeItem(FAVOURITES_STORAGE_KEY);
}


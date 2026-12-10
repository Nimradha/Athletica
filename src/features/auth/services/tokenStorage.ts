import * as Keychain from 'react-native-keychain';
import { AuthSession } from '../types/auth.types';

const AUTH_SERVICE = 'com.athletica.auth.session';
const SESSION_ACCOUNT = 'athletica_user_session';

/**
 * Persists the auth token and user session securely in the device Keychain (iOS)
 * or Keystore (Android). Tokens are never stored in AsyncStorage or MMKV.
 */
export async function saveAuthSession(session: AuthSession): Promise<void> {
  await Keychain.setGenericPassword(SESSION_ACCOUNT, JSON.stringify(session), {
    service: AUTH_SERVICE,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

/**
 * Loads the persisted auth session from secure storage if present.
 */
export async function loadAuthSession(): Promise<AuthSession | null> {
  try {
    const credentials = await Keychain.getGenericPassword({
      service: AUTH_SERVICE,
    });
    if (!credentials) {
      return null;
    }
    const parsed = JSON.parse(credentials.password) as Partial<AuthSession>;
    if (parsed.token && parsed.user) {
      return { token: parsed.token, user: parsed.user };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Clears the stored auth token and session on logout.
 */
export async function clearAuthSession(): Promise<void> {
  await Keychain.resetGenericPassword({ service: AUTH_SERVICE });
}


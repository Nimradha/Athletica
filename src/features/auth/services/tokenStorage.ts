import * as Keychain from 'react-native-keychain';
import { AuthSession, AuthUser } from '../types/auth.types';

const AUTH_SERVICE = 'com.athletica.auth.session';
const SESSION_ACCOUNT = 'athletica_user_session';
const REGISTERED_USERS_SERVICE = 'com.athletica.auth.registered_users';
const REGISTERED_USERS_ACCOUNT = 'athletica_registered_users';

interface RegisteredAccount {
  user: AuthUser;
  password: string;
}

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

async function loadRegisteredAccounts(): Promise<RegisteredAccount[]> {
  try {
    const credentials = await Keychain.getGenericPassword({
      service: REGISTERED_USERS_SERVICE,
    });
    if (!credentials) {
      return [];
    }
    const parsed = JSON.parse(credentials.password);
    return Array.isArray(parsed) ? (parsed as RegisteredAccount[]) : [];
  } catch {
    return [];
  }
}

/**
 * Stores a newly registered user securely in Keychain after DummyJSON POST /users/add
 * succeeds, since DummyJSON simulates registration without persisting new users server-side.
 */
export async function saveRegisteredAccount(
  user: AuthUser,
  password: string,
): Promise<void> {
  const existing = await loadRegisteredAccounts();
  const normalizedUsername = user.username.trim().toLowerCase();
  const filtered = existing.filter(
    entry => entry.user.username.trim().toLowerCase() !== normalizedUsername,
  );
  const updated: RegisteredAccount[] = [...filtered, { user, password }];

  await Keychain.setGenericPassword(
    REGISTERED_USERS_ACCOUNT,
    JSON.stringify(updated),
    {
      service: REGISTERED_USERS_SERVICE,
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    },
  );
}

/**
 * Looks up a locally registered user in Keychain when DummyJSON login does not
 * recognize a simulated newly registered account.
 */
export async function findRegisteredAccount(
  username: string,
  password: string,
): Promise<AuthUser | null> {
  const accounts = await loadRegisteredAccounts();
  const normalizedUsername = username.trim().toLowerCase();
  const match = accounts.find(
    entry =>
      entry.user.username.trim().toLowerCase() === normalizedUsername &&
      entry.password === password,
  );
  return match ? match.user : null;
}


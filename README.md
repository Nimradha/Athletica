# Athletica

A cross-platform **React Native CLI (TypeScript)** sports discovery application powered by **TheSportsDB** and **DummyJSON**.

## Assignment Topic (Index `234064`)
- **Domain (Last digit `4`):** **Sports** — Browse **Sri Lanka** sports teams and leagues (Sri Lanka national teams, Lanka Premier League, cricket, soccer, rugby, and more), view detailed team profiles, and save favourites.
- **Twist (2nd-last digit `6`):** **Smart Search** — Debounced search (`400 ms` delay so API calls and filtering never fire on every keystroke), interactive sport filter chips, and contextual empty states with one-tap filter reset.

---

## Core Features
1. **Authentication & Secure Token Storage**
   - Registration (`POST https://dummyjson.com/users/add` → redirects to Login) and Sign In (`POST https://dummyjson.com/auth/login`) with **React Hook Form + Zod** validation.
   - Auth tokens and sessions are stored exclusively in native secure storage (**iOS Keychain / Android Keystore** via `react-native-keychain`)—never in `AsyncStorage` or `MMKV`.
   - Displays the signed-in user's name in the Home header and clears the Keychain session on logout.
2. **Typed Navigation (React Navigation)**
   - Separate `AuthNavigator` (`Login` ↔ `Register`) and `MainTabNavigator` (`Discover` and `Favourites` bottom tabs with Feather icons).
   - Nested `HomeStackNavigator` (`Home` → `Details`), passing strictly typed `{ itemId: string }` params to `Details`.
3. **Sports Discovery & Smart Search**
   - Curated multi-league feed and live search via **TheSportsDB** (`v1/json/123`).
   - Debounced `SearchBar`, horizontal `FilterChips`, responsive 1/2-column `SportCard` grid, pull-to-refresh, and unified **Loading**, **Error (with Retry)**, and **Empty** states.
4. **Team Details Screen**
   - Receives only `itemId`, independently fetches team details via `lookupteam.php?id=<id>`, displays quick facts, stadium info, biography, website link, and favourite toggle.
5. **Favourites & Persistence**
   - Add/remove favourites from both the discovery list and Details screen, browse them in the Favourites tab, and persist across restarts using `@react-native-async-storage/async-storage`.
6. **Consistent Design System & Accessibility**
   - Centralized theme tokens (`colors`, `spacing`, `radii`, `typography`, `touchTarget = 48`) under `src/theme/`.
   - **Feather icons** (`react-native-vector-icons/Feather`) used across the entire app, with minimum `48 dp` (`>= 44 pt`) touch targets.

---

## State Management Architecture & Rationale

**Choice:** **Redux Toolkit** combining **RTK Query** (for remote server state) and **Async Thunks (`createAsyncThunk`)** (for native device storage & local client state).

### Why RTK Query + Async Thunks over Redux-Saga or Manual Thunks?
1. **Server State belongs in RTK Query (`authApi`, `sportsApi`):**
   - Remote HTTP requests to DummyJSON and TheSportsDB benefit directly from RTK Query's built-in **caching**, **request deduplication**, **response normalization** (`transformResponse` / `mapTeamDto`), and automatic **`isLoading` / `isFetching` / `isError` / `refetch`** flags.
   - Writing manual `loading`/`error` reducers for every endpoint (or generator sagas) adds boilerplate and increases the risk of stale state bugs.
   - Because `DetailsScreen` receives only `{ itemId }`, `useGetTeamByIdQuery(itemId)` fetches independently while caching visited teams automatically.
2. **Client & Device-Persisted State belongs in RTK Slices + Thunks (`authSlice`, `favouritesSlice`):**
   - Native asynchronous storage (`react-native-keychain` for auth tokens and `AsyncStorage` for favourites) is not HTTP server state. `createAsyncThunk` cleanly encapsulates side effects (`hydrateAuth`, `persistAuthSession`, `logoutUser`, `hydrateFavourites`, `toggleFavouriteAndPersist`) while keeping the slice reducers pure, synchronous, and straightforward to unit-test with Jest.
3. **Why not Redux-Saga?**
   - Redux-Saga excels at complex, long-running multi-step event orchestrations (e.g., WebSocket channels, competing race conditions, or cancellable background workflows). For a discovery app with REST endpoints and straightforward Keychain/AsyncStorage persistence, RTK Query + `createAsyncThunk` delivers stronger TypeScript inference, less boilerplate, and cleaner maintainability.

---

## Project Structure

```text
src/
├── app/                      # App entry, Redux store, typed hooks
│   ├── App.tsx
│   ├── hooks.ts
│   └── store.ts
├── features/
│   ├── auth/                 # DummyJSON auth, Zod schemas, Keychain storage, authSlice
│   ├── sports/               # TheSportsDB RTK Query API, useDebounce, Home & Details screens
│   └── favourites/           # AsyncStorage persistence, favouritesSlice, FavouritesScreen
├── navigation/               # Typed Auth, Bottom Tabs, Home stack, and Root navigators
├── shared/                   # Reusable accessible components (AppButton, IconButton, StateView) & utils
└── theme/                    # Centralized design tokens (colors, spacing, typography)
```

---

## Getting Started

### Prerequisites
- Node.js `>= 22.11`
- Java JDK 17–21 & Android Studio / Android SDK (`ANDROID_HOME` configured)
- *(iOS)* macOS with Xcode & CocoaPods (`cd ios && pod install`)

### Install & Run
```bash
npm install
npm run android   # or: npm run ios (macOS)
```

### Demo Credentials (DummyJSON)
- **Username:** `emilys`
- **Password:** `emilyspass`
*(You can also tap the demo account helper on the Sign In screen, or test the Register flow first.)*

---

## Quality Checks & Testing
```bash
npx tsc --noEmit  # TypeScript type-check (0 errors)
npm run lint      # ESLint (0 errors)
npm test          # Jest unit tests
```

### Included Jest Test Suites (`__tests__/`)
- `authSchemas.test.ts` — Zod validation rules for login & registration forms.
- `favouritesSlice.test.ts` — Redux Toolkit favourites reducer, selectors, and hydration states.
- `useDebounce.test.ts` — Debounced smart-search timing & timer cancellation with Jest fake timers.
- `filterHelpers.test.ts` — Sri Lanka team matching, sport chip + query filtering, truncation, and display-name helpers.
- `components.test.tsx` — React Native Testing Library component tests (`SportCard`, `SearchBar`, `FilterChips`, `StateView`, and persisted `ThemeProvider`).

---

## Bonus Features Implemented
1. **Persisted Dark Mode Toggle:** Toggle between Light and Dark themes from the top-right menu on the Discover screen. The selected theme updates every screen, card, header, bottom tab, and `StatusBar` immediately and is persisted across app restarts via `AsyncStorage` (`src/theme/ThemeContext.tsx`).
2. **Component Tests (React Native Testing Library):** Full UI interaction and theme persistence tests in `__tests__/components.test.tsx`, in addition to the 4 core unit test suites.

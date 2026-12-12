# Athletica

A cross-platform **React Native CLI (TypeScript)** sports discovery application powered by **TheSportsDB** and **DummyJSON**.

## Assignment Topic (Index `234064K`)
- **Domain (Last digit `4`):** **Sports** — Browse **Sri Lanka** sports teams and leagues (Sri Lanka national teams, Lanka Premier League, cricket, soccer, rugby, and more), view detailed team profiles, and save favourites.
- **Twist (2nd-last digit `6`):** **Smart Search** — Debounced search (`400 ms` delay so API calls and filtering never fire on every keystroke), interactive sport filter chips, and contextual empty states with one-tap filter reset.

---

## Core Features
1. **Authentication & Secure Token Storage**
   - Registration (`POST https://dummyjson.com/users/add` → redirects to Login) and Sign In (`POST https://dummyjson.com/auth/login`) with **React Hook Form + Zod** validation.
   - Because DummyJSON simulates `POST /users/add` without persisting new users server-side, newly registered accounts are saved securely in **Keychain/Keystore**; Sign In authenticates against DummyJSON first and falls back to Keychain for newly registered users.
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

## Screenshots

### Core Screens
| Login | Home (Light Mode) | Team Details | Favourites |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/Login%20screen.png" width="210" alt="Login Screen" /> | <img src="docs/screenshots/Homescreen_light%20mode.png" width="210" alt="Home Screen Light Mode" /> | <img src="docs/screenshots/details%20screen.png" width="210" alt="Team Details Screen" /> | <img src="docs/screenshots/Favourites.png" width="210" alt="Favourites Screen" /> |

### Twist: Smart Search & Bonus: Persisted Dark Mode
| Smart Search & Filter Chips | Empty Search State | Dark Mode Toggle Menu | Home (Dark Mode) |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/smart-search.png" width="210" alt="Smart Search" /> | <img src="docs/screenshots/smart-search-empty.png" width="210" alt="Smart Search Empty State" /> | <img src="docs/screenshots/darkMode_lightMode%20toggle.png" width="210" alt="Dark Mode Toggle Menu" /> | <img src="docs/screenshots/Homescreen_dark%20mode.png" width="210" alt="Home Screen Dark Mode" /> |

---

## Key Decisions

### 1. State Management: Redux Toolkit with RTK Query + Async Thunks
I chose **Redux Toolkit** combining **RTK Query** for remote API calls (`authApi`, `sportsApi`) and **`createAsyncThunk`** for device-persisted state (`authSlice`, `favouritesSlice`), rather than Redux-Saga or manual fetch thunks for everything:
- **Server state belongs in RTK Query:** Calls to DummyJSON and TheSportsDB automatically gain response caching, request deduplication, DTO-to-domain mapping (`mapTeamDto`), and built-in `isLoading`, `isFetching`, `isError`, and `refetch` flags. Because `DetailsScreen` receives only `{ itemId }`, `useGetTeamByIdQuery(itemId)` loads data independently while caching visited teams automatically.
- **Device storage belongs in RTK Slices + Thunks:** `react-native-keychain` (auth session) and `AsyncStorage` (favourites) are local async APIs, not HTTP caches. `createAsyncThunk` isolates those side effects cleanly while keeping reducers pure and easy to unit-test in Jest.
- **Why not Redux-Saga?** Redux-Saga is most valuable for complex event-driven workflows (e.g., WebSocket streams or competing race conditions). For REST discovery plus local persistence, RTK Query + thunks provides stronger TypeScript inference, far less boilerplate, and easier maintenance.

### 2. Feature-Based Folder Structure & Decoupled Architecture
I organized `src/` around vertical feature slices (`src/features/auth`, `src/features/sports`, `src/features/favourites`) alongside cross-cutting layers (`src/app`, `src/navigation`, `src/shared`, `src/theme`):
- Each feature separates its **network layer** (`api/`), **state** (`store/`), **native storage** (`services/`), **validation** (`schemas/`), **custom hooks** (`hooks/`), **components**, and **screens**.
- UI screens never call `fetch`, `Keychain`, or `AsyncStorage` directly—making validation schemas, reducers, hooks, and filtering helpers independently testable without mocking the whole app.

### 3. How the Twist Works: Smart Search (Index `234064` — Digit `6`)
Smart Search combines **debounced querying**, **sport filter chips**, and **contextual empty states**:
- Typing in `SearchBar` updates local input state immediately for snappy typing, while `useDebounce(searchInput, 400)` waits `400 ms` after the user pauses before triggering `useSearchTeamsQuery` or filtering—preventing API spam on every keystroke.
- Horizontal `FilterChips` (`All`, `Cricket`, `Soccer`, `Rugby`, `Basketball`, plus any additional Sri Lankan sports returned by TheSportsDB) compose cleanly with the search query.
- Both browse and live search results pass through `isSriLankaTeam()` so results stay strictly focused on Sri Lanka, and when a search + chip combination yields zero results, `StateView` displays a tailored empty message with a one-tap **Clear Filters** button.

### 4. Security & Storage Separation (Keychain vs. AsyncStorage)
- **Sensitive credentials (auth tokens & sessions):** Stored exclusively in native encrypted storage (**iOS Keychain / Android Keystore**) via `react-native-keychain` (`src/features/auth/services/tokenStorage.ts`) and wiped on logout.
- **Non-sensitive preferences (favourites & Dark Mode):** Stored via `@react-native-async-storage/async-storage` (`favouritesStorage.ts` and `ThemeContext.tsx`) and hydrated automatically on app startup so user preferences survive restarts.

---

## Architecture Overview

Athletica follows a **unidirectional, feature-based architecture** with strict separation between UI, state management, network APIs, and native storage:

```text
Screens (UI) ──► Redux Toolkit Store ──► Remote APIs (RTK Query: DummyJSON, TheSportsDB)
     │                   │
     │                   └──► Native Storage (Thunks: Keychain for tokens, AsyncStorage for favourites)
     └──► ThemeContext (Light / Dark tokens persisted in AsyncStorage)
```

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
└── theme/                    # Centralized design tokens (colors, spacing, typography, ThemeContext)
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
*(You can sign in with the DummyJSON test account above, or create a new account on the Register screen and sign in directly.)*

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

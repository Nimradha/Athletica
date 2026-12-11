# AI Usage Disclosure (`AI_USAGE.md`)

This document describes how AI assistance was used during the development of 'Athletica' (Index `234064K` — Sports domain + Smart Search twist), along with specific instances where AI-generated output was reviewed, corrected, or changed based on live testing and design decisions.

---

## What AI Was Used For
- **Project setup & scaffolding:** Designing the feature-based folder structure (`src/app`, `src/features/*`, `src/navigation`, `src/shared`, `src/theme`), setting up React Navigation TypeScript parameter types, and configuring Android/iOS native font linking for Feather icons.
- **Boilerplate & component drafting:** Generating initial TypeScript DTO interfaces, Redux Toolkit slices/RTK Query endpoints, Zod validation schemas, responsive theme tokens, and React Native screens.
- **Troubleshooting build & tooling errors:** Diagnosing Windows Android SDK/Gradle configuration issues, React Native 0.89 TypeScript strictness changes, and Jest ESM transform configuration.
- **Testing support:** Drafting Jest unit test suites and React Native Testing Library component tests, then verifying all suites pass cleanly.

---

## Cases Where AI Output Was Corrected or Changed

### 1. TheSportsDB Deprecated API Key (`3` → `123`) & Scoping Content to Sri Lanka
- **What AI generated:** The initial `sportsApi.ts` used TheSportsDB's older public key `/api/v1/json/3/` and fetched global leagues (`English Premier League`, `NBA`, `NFL`, `MLB`) in parallel via `Promise.all`.
- **What went wrong / why I changed it:**
  1. When I ran the app on the Android emulator, the Home screen failed to load sports data because TheSportsDB permanently deprecated public key `3` in favour of `123`, and firing multiple parallel requests on the shared free key risked rate-limit (`429`) errors.
  2. Rather than showing generic US/UK leagues, I wanted the app focused specifically on **Sri Lanka** sports teams and leagues.
- **How it was fixed:** Switched the base URL to `/api/v1/json/123/`, changed featured requests to sequential calls targeting Sri Lanka endpoints (`searchteams.php?t=Sri%20Lanka`, `Lanka Premier League`, and Sri Lanka Cricket/Soccer/Rugby), added an `isSriLankaTeam()` guard so search results stay strictly Sri Lanka-focused, and updated the filter chips to Sri Lankan sports (`Cricket`, `Soccer`, `Rugby`, `Basketball`).

### 2. Login Screen UI Polish & Signing In with Newly Registered Accounts
- **What AI generated:** The initial `LoginScreen.tsx` rendered a generic Feather icon inside a navy square badge, a `log-in` icon inside the Sign In button, a visible "Use DummyJSON demo account" helper button, a bordered Sign In card on a grey background, and a DummyJSON-specific registration banner. After registering a new account (`POST /users/add`), attempting to sign in with those credentials returned `"Invalid credentials"` because DummyJSON simulates registration without saving new users on its server.
- **Why I changed it:** Reviewing the live emulator build, the extra demo button and icon cluttered the Sign In card, the registration message felt too technical, and failing to log in right after registering created a confusing user experience.
- **How it was fixed:**
  - Replaced the icon badge with a custom transparent **Athletica** logo (white background removed cleanly), introduced a light-blue `authBackground` theme token (`#E0F2FE`), removed the card border, removed the extra demo button and Sign In icon, and simplified the success banner copy.
  - Updated the registration flow so that after DummyJSON `POST /users/add` succeeds, the registered account is stored securely in `react-native-keychain`—allowing newly registered users to sign in smoothly if DummyJSON doesn't recognize them, while still authenticating against DummyJSON `POST /auth/login` first.

### 3. Home Header Navigation & Logout Placement
- **What AI generated:** A bright red Logout icon button placed directly in the top-right corner of the Home header.
- **Why I changed it:** Having a destructive Logout button directly on the main discovery header made accidental taps too easy and left no natural place for app preferences like Dark Mode.
- **How it was fixed:** Replaced the direct logout button with a 3-line Feather `menu` icon that opens a dropdown modal containing the user's display name/handle, a persisted **Dark Mode** switch, and the **Logout** option (with a confirmation dialog).

### 4. Android Build & Bundling Fixes (AsyncStorage v3 KSP & Zod v4 Babel Transform)
- **What AI generated:** Initial dependency installation pulled `@react-native-async-storage/async-storage@3.1.1` and `zod@4.6.7` with the default `babel.config.js`.
- **What went wrong:**
  1. AsyncStorage v3 uses Kotlin KSP with a version table that did not support React Native `0.89`'s Kotlin `2.3.21`, causing Gradle `:kspDebugKotlin` to fail.
  2. Metro failed with a 500 `TransformError` on Zod v4's `export * as core from ...` syntax.
- **How it was fixed:** Downgraded `@react-native-async-storage/async-storage` to `2.2.0` (which requires no KSP and works cleanly with RN's New Architecture) and added `@babel/plugin-transform-export-namespace-from` to `babel.config.js`.

### 5. Component Test Assertion Refinement
- **What AI generated:** In `__tests__/components.test.tsx`, the `SportCard` test fixture used `'Sri Lanka'` for both `team.name` and `team.country`, causing `screen.getByText('Sri Lanka')` to fail due to matching multiple text nodes.
- **How it was fixed:** Updated the test fixture to `'Colombo Strikers'` (`country: 'Sri Lanka'`) so the test asserts both the team title and country label unambiguously.


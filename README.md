# MapScribe

A mobile app for saving places on a map, organizing them into custom lists, and planning trips — built with Expo and React Native.

## Features

- **Map markers** — long-press anywhere on Google Maps to save a place with a custom name, category, and notes
- **Custom lists** — organize places into built-in (Favorites, Want to go, etc.) or user-created lists with custom icons, emojis, and colors
- **Trip planning** — create trips with date ranges and add saved places as ordered stops
- **Photo gallery** — attach up to 5 photos per place from the camera or photo library, stored locally
- **Progress tracking** — mark places as "Not visited", "Planned", or "Visited" with one tap
- **Map filters** — filter visible markers by list category and visit status
- **Search** — full-text search across place names and personal notes
- **Offline-first** — all data stored locally in SQLite; no account or internet required

## Architecture

```
app/index.tsx          → Entry point, tab navigation, panel animations
src/types/domain.ts    → TypeScript type definitions (single source of truth)
src/models/            → Pure business logic (no React, no native deps — fully testable)
src/api/               → Storage I/O (SQLite via expo-sqlite, file system for photos)
src/hooks/             → React hooks bridging models + API + component state
src/components/        → 25 UI components (map, modals, lists, trips, pickers)
src/constants/         → Theme tokens, layout config, UI strings, domain constants
tests/                 → Unit tests using Node.js built-in test runner
```

**Key design decisions:**

- **Layered separation of concerns** — domain models are pure functions that accept a `SavedMarkerStorage` interface, making them testable without React or native modules
- **Storage abstraction** — the `SavedMarkerStorage` type decouples business logic from SQLite, so tests use a simple in-memory mock instead of a database
- **JSDoc + TypeScript** — `checkJs: true` in `tsconfig.json` provides type safety across `.js`/`.jsx` files via JSDoc annotations, with shared types defined in `domain.ts`
- **Zero-dependency testing** — `node:test` (Node.js built-in) runs 32 unit tests in ~300ms with no test framework overhead
- **All UI strings centralized** — `messages.mjs` contains every user-facing string, making future i18n straightforward

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Framework | Expo SDK 58, React Native 0.88 | Cross-platform mobile runtime |
| Language | TypeScript 6, JSDoc | Type safety without full TS migration |
| Navigation | Expo Router | File-based routing |
| Database | expo-sqlite | Local SQLite with schema migrations |
| Maps | react-native-maps (Google) | Map rendering, markers, user location |
| Location | expo-location | Foreground geolocation permissions |
| Photos | expo-image-picker, expo-file-system | Camera/library access, local file storage |
| Animations | React Native Animated API | Panel sliding, tab switching |
| Gestures | React Native PanResponder | Swipe-to-dismiss panel |
| Testing | node:test, node:assert | Built-in Node.js test runner |
| Linting | ESLint (eslint-config-expo) | Code quality |

## Getting Started

### Prerequisites

- Node.js 20+
- Android Studio with an emulator or a physical Android device
- A [Google Maps API key](https://developers.google.com/maps/documentation/android-sdk/get-api-key)

### Installation

```bash
git clone https://github.com/nicetomeetyou1/MapScribe.git
cd MapScribe
npm install
```

Create a `.env` file in the project root:

```env
GOOGLE_MAPS_API_KEY=your_api_key_here
```

### Running

```bash
# Start the Expo dev server
npm start

# Run on Android (requires emulator or connected device)
npm run android
```

### Testing

```bash
# Run all unit tests
npm test

# Run the full check pipeline (lint → typecheck → tests)
npm run check
```

## Project Structure

```
MapScribe/
├── app/
│   └── index.tsx                  # Main screen with map + tab bar
├── src/
│   ├── api/
│   │   ├── database.js            # SQLite schema, CRUD, migrations
│   │   ├── databaseUtils.mjs      # Error handling wrapper
│   │   └── placePhotos.js         # Photo file management
│   ├── components/                # 25 React Native components
│   ├── constants/
│   │   ├── theme.js               # Colors, spacing, typography tokens
│   │   ├── mapConfig.js           # Map and layout constants
│   │   ├── messages.mjs           # All user-facing strings
│   │   └── ...                    # Domain constants (categories, icons, etc.)
│   ├── hooks/
│   │   ├── useSavedMarkers.ts     # Central state hook (markers, lists, trips)
│   │   ├── useMapLocation.js      # Geolocation with permission handling
│   │   └── ...                    # Panel drag, delete dialogs, editor state
│   ├── models/
│   │   ├── savedMarkers.mjs       # Business logic (CRUD, validation, trips)
│   │   └── savedListFilters.mjs   # Filtering and grouping logic
│   └── types/
│       └── domain.ts              # Shared TypeScript type definitions
├── tests/                         # 32 unit tests (node:test)
├── android/                       # Native Android project (Expo prebuild)
└── assets/                        # App icons and splash screen
```

## Roadmap

- [ ] Full TypeScript migration (`.js`/`.jsx` → `.ts`/`.tsx`)
- [ ] Export/import saved places (JSON backup)
- [ ] Multi-language support (i18n — string layer is already centralized)
- [ ] Dark mode theme
- [ ] Component tests with React Native Testing Library
- [ ] CI pipeline (GitHub Actions: lint → typecheck → test)

## License

[MIT](LICENSE) © Dmytro Voronkov

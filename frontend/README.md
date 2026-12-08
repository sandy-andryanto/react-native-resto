# Resto Mobile (React Native · Expo Router)

Restaurant POS client for the Express + PostgreSQL backend (`backend.zip`).
Rebuilt on the structure of `example-react-native` (Expo SDK 57, Expo Router, `src/` services, SecureStore).

## Run

```bash
cp .env.example .env        # set EXPO_PUBLIC_API_URL (no trailing /api)
npm install
npx expo start              # press a / i / w
```

| Where the app runs | `EXPO_PUBLIC_API_URL` |
|---|---|
| Android emulator | `http://10.0.2.2:8000` |
| iOS simulator / web | `http://localhost:8000` |
| Physical device | `http://<computer LAN IP>:8000` |

Release builds on Android block plain `http://` — use HTTPS or add `expo-build-properties` with `usesCleartextTraffic`.

## Structure
```
app/            routes: index (boot+ping), (auth)/login|forgot|reset, (app)/(tabs)/home|history|menu|profile,
                create-order, current-order, checkout/[id], change-password
src/services    apiClient (timeout, 401 handling, error flattening), storage (SecureStore), one service per API area
src/components  ui/ (buttons, fields, cards, skeleton, lottie), orders/ (OrderEditor shared by create + checkout)
src/utils       cart (pure, immutable), validators (mirror backend rules), format, errors
tests/          npm test — unit tests for cart/validators/error parsing
```

## What was broken and how it was fixed
| Problem | Fix |
|---|---|
| `localStorage` used everywhere (doesn't exist in React Native) | `expo-secure-store` (web falls back to localStorage) |
| Header key `"Authorization "` had a trailing space → server never saw the token | `Authorization` |
| `process.env.APP_BACKEND_URL` / `APP_TITLE` are undefined at runtime | `EXPO_PUBLIC_API_URL` / `EXPO_PUBLIC_APP_TITLE` |
| Prices read as `price['$numberDecimal']` (MongoDB) — backend is PostgreSQL now | numeric parsing, tolerant of both |
| `/order/save` never sent `total_paid` / `checkout` → revenue 0, ratings never bumped | sent on every save |
| Dine In table dropdown *showed* table 1 but state was `""` → "Table number is required" | first free table pre-selected |
| Web-only libs: `react-shimmer`, `@lottiefiles/react-lottie-player`, `react-native-dotenv` plugin | `Skeleton`, `lottie-react-native`, Expo env vars |
| Screens declared inline in `component={() => …}` + navigators created in render → remounts, lost state | file-based Expo Router |
| Nested `NavigationContainer`, hard-coded FAB `left: 165` | tabs layout, centred FAB |
| History "load more" used a stale `page` (only page 2 ever loaded); search fired stale requests | `FlatList` infinite scroll, debounced search, request sequencing |
| Cart mutated state objects in place and shared them with the menu list | immutable cart module (unit-tested) |
| Login required 8+ chars/letter/digit though backend allows 6–30 | login rules mirror backend; strength rules only for *new* passwords |
| Profile submit wrote error text into the email field; backend `{error:{field:[…]}}` objects were rendered in `<Text>` (crash) | fixed; errors flattened to text |
| Expired token silently ignored | global 401 → clear session, toast, go to Login |
| Dependency set mixed SDK 52 / RN 0.76 with babel-preset 0.79, UI-Kitten, axios, moment… | SDK 57 set from the example; unused packages removed |

Not carried over: avatar upload (the backend has no `/profile/upload` route).

# WebMarket Mobile — TD-TP 5 (WAMD)

- **Student:** Nefissi Mohamed Youcef
- **Course:** ENSTA — SS/IA, Module WAMD, TD-TP 5 (Mobile application)
- **App:** WebMarket Mobile (Expo / React Native, JavaScript)
- **Android package:** `com.ensta.webmarket`
- **Installable APK:** [webmarket-mobile-1.0.0.apk](https://github.com/youyounefissi16-lang/mobileapp/releases/download/v1.0.0/webmarket-mobile-1.0.0.apk)

## Application description

WebMarket Mobile is a React Native (Expo) e-commerce application built for TD-TP 5.
It is the mobile companion of the WebMarket web storefront and reuses the **existing**
Node.js / Express / MongoDB backend from TD-TP 3–4 — no new backend or database was
created. A verbatim copy of that backend is included in `backend/` so the whole lab
can be run from this single repository.

The app browses the same MongoDB catalog as the web app (16 seeded products). Anyone
can browse, search, filter and fill a cart without an account. Signing in with the
existing JWT system unlocks full product management: create, edit and delete products
through the protected API endpoints. All HTTP calls go through Axios with the JWT sent
as a `Bearer` token on writes, and the UI handles loading skeletons, network/API
errors with retry, and empty states.

Prices are stored in USD by the API and displayed in Algerian Dinars (DA), exactly
like the web storefront (rate: 1 USD = 135 DA).

## Screenshots

| Product list | Product details | Cart | Login |
|---|---|---|---|
| <img src="screenshots/01-product-list.png" width="180"> | <img src="screenshots/02-product-details.png" width="180"> | <img src="screenshots/03-cart.png" width="180"> | <img src="screenshots/04-login.png" width="180"> |

| Register | Signed-in account | Add product |
|---|---|---|
| <img src="screenshots/05-register.png" width="180"> | <img src="screenshots/06-account.png" width="180"> | <img src="screenshots/07-add-product.png" width="180"> |

All screenshots were captured on the Android emulator (`overlord_test`, 1080×2340)
running the app against the local backend.

## Main features

- **Catalog (public, no login required)** — product grid synced from `GET /api/products`,
  live search, category chips filter, pull-to-refresh, loading skeletons.
- **Product details** — full description, price, stock badge, quantity selector,
  add-to-cart with confirmation; edit/delete actions when signed in.
- **Cart** — quantities, remove/clear, subtotal + delivery (free over the threshold),
  persisted on-device with AsyncStorage and a tab-bar badge.
- **Authentication** — register and login against the existing API, JWT persisted
  across restarts, session restore, sign-out with confirmation.
- **Authenticated CRUD** — add a product (`+` in the header or Account → Seller tools),
  edit and delete from the details screen, with form validation and server errors shown inline.
- **Error handling** — friendly messages for offline/timeout/4xx/5xx, retry buttons,
  and the last catalog stays visible if a refresh fails.
- **Configurable API server** — the base URL auto-detects (Expo Go LAN IP, emulator
  `10.0.2.2`, or `EXPO_PUBLIC_API_URL`) and can be changed at runtime in
  Account → API server, which is how the release APK is pointed at a PC or hosted backend.

### Screens implemented

| Screen | Route (`mobile/src/app/`) | Notes |
|---|---|---|
| Products (catalog) | `(tabs)/index.jsx` | search, category filter, pull-to-refresh |
| Product details | `product/[id].jsx` | add to cart, edit/delete when signed in |
| Cart | `(tabs)/cart.jsx` | quantities, delivery, persisted |
| Account | `(tabs)/account.jsx` | session, API server settings, seller tools |
| Login | `login.jsx` | JWT login |
| Register | `register.jsx` | creates account + JWT |
| Product form | `product-form.jsx` | create/edit with validation |

## Technologies used

### Mobile app (`mobile/`)

| Technology | Purpose |
|---|---|
| Expo SDK 58 / React Native 0.88.2 / React 19.3 | Mobile runtime (JavaScript, no TypeScript) |
| Expo Router | File-based navigation (`src/app/`) |
| Redux Toolkit + React Redux | State: auth, products, cart |
| Axios | HTTP client with interceptors and typed `ApiError` mapping |
| `@react-native-async-storage/async-storage` | JWT, cart and API-URL persistence |
| `@expo/vector-icons` (Ionicons), `expo-linear-gradient` | Icons and UI polish |
| `expo-build-properties`, `expo-font`, `expo-constants` | Native config (cleartext HTTP for the local lab API), fonts, host-IP detection |

### Backend (`backend/`, reused from TD-TP 3–4)

| Technology | Purpose |
|---|---|
| Node.js + Express 5 | REST API server |
| MongoDB + Mongoose | Products and users storage |
| JSON Web Tokens (`jsonwebtoken`) | Authentication for protected writes |
| bcryptjs | Password hashing |
| cors, dotenv, express-rate-limit | CORS, env config, rate limiting |

## API used

Base URL: `http://<host>:3000/api` — auto-detected in Expo Go, `http://10.0.2.2:3000/api`
on the Android emulator, or set with `EXPO_PUBLIC_API_URL` / in the Account tab.

| Method | Endpoint | Access | Used by the mobile app for |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create account, returns JWT |
| POST | `/api/auth/login` | Public (rate limited) | Sign in, returns JWT |
| GET | `/api/products` | Public | Catalog list |
| GET | `/api/products/:id` | Public | Product details / edit form |
| POST | `/api/products` | JWT required | Create product |
| PUT | `/api/products/:id` | JWT required | Edit product |
| DELETE | `/api/products/:id` | JWT required | Delete product |

Protected requests send the header `Authorization: Bearer <JWT>`. The seed script
(`backend/seed.js`) inserts the 16 demo products; users are created through the
register screen or `POST /api/auth/register` (login is rate limited to 5 tries / 15 min).

## Repository contents

```
mobileapp/
├── mobile/        Expo (React Native) app — TD-TP 5 deliverable
├── backend/       Existing Node/Express/MongoDB API (verbatim reuse, TD-TP 3–4)
├── screenshots/   Real emulator screenshots shown above
└── README.md
```

## Run instructions

### 1. Start the backend (reuse — unchanged)

```bash
cd backend
copy .env.example .env        # Windows; edit MONGO_URI and JWT_SECRET
npm install
node seed.js                  # optional: seeds the 16 demo products
npm run dev                   # API on http://localhost:3000  (GET /health → ok)
```

### 2. Run the mobile app

```bash
cd mobile
npm install                   # if a peer-dependency conflict appears: npm install --legacy-peer-deps
npx expo start
```

Then scan the QR code with **Expo Go** (SDK 58) on a physical phone, or press `a`
to open the Android emulator and select it when prompted. The app auto-detects the
PC's LAN IP from Expo Go, so phone and PC only need to share the same Wi-Fi.

- On the **emulator**, the release APK defaults to `http://10.0.2.2:3000/api`.
- On a **physical phone with the APK**, open Account → API server, set the base URL
  to your PC's LAN address (e.g. `http://192.168.1.20:3000/api`) and tap **Save & test**.
- Optionally create `mobile/.env` from `mobile/.env.example` with `EXPO_PUBLIC_API_URL`.

Create an account from the Register screen to unlock product management; browsing
and the cart work without signing in.

### 3. Installable Android APK

A ready-to-install release APK is attached to the GitHub release:

**[⬇ Download webmarket-mobile-1.0.0.apk](https://github.com/youyounefissi16-lang/mobileapp/releases/download/v1.0.0/webmarket-mobile-1.0.0.apk)**

To build it locally instead (JDK 17 + Android SDK required):

```bash
cd mobile
npx expo prebuild --platform android
cd android
.\gradlew.bat assembleRelease   # APK: android/app/build/outputs/apk/release/app-release.apk
```

`android.usesCleartextTraffic` is enabled via `expo-build-properties` because the
lab backend serves plain HTTP on the local network — fine for the emulator/LAN lab
setup, not for production deployments.

### Environment variables

| File | Variable | Purpose |
|---|---|---|
| `backend/.env` | `PORT` | API port (default `3000`) |
| `backend/.env` | `MONGO_URI` | MongoDB connection string (`mongodb://127.0.0.1:27017/webmarket`) |
| `backend/.env` | `JWT_SECRET` | Secret used to sign/verify JWTs |
| `backend/.env` | `CLIENT_ORIGIN` | Allowed CORS origin |
| `mobile/.env` (optional) | `EXPO_PUBLIC_API_URL` | Backend base URL; otherwise auto-detected |

Both `.env` files are git-ignored; `backend/.env.example` and `mobile/.env.example`
document the expected values.

### Quality checks

```bash
cd mobile
npx expo lint
npx expo-doctor
```

## Notes

- The login endpoint is rate limited (5 requests / 15 min per IP); restart the
  backend to reset the limiter during testing.
- The cart and the JWT are stored only on the device (AsyncStorage); the backend
  database remains the single source of truth for products and accounts.

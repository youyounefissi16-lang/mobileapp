# Postman / Thunder Client — TD-TP 4

Importable tests for every endpoint the lab requires, with assertions and automatic
token handling.

| File | Purpose |
|---|---|
| `WebMarket.postman_collection.json` | 14 requests: auth, public reads, protected CRUD, security cases |
| `WebMarket.postman_environment.json` | `baseUrl`, `token`, `productId` |

## Import

1. Open Postman → **Import** (top-left) → **Files**.
2. Select **both** JSON files from this folder.
3. Choose the **WebMarket — Local** environment in the top-right selector.
4. Start the API (`npm start --prefix backend`) and make sure MongoDB is running.

Thunder Client (VS Code) can also import a Postman collection: **Collections → ⋯ →
Import → Postman**.

## Run

**Collection Runner:** select the collection → **Run** → **Run WebMarket API — TD-TP 4**.

The requests are ordered and share variables:

- **Register a new user** generates a fresh email (`authEmail`) before every run, so it
  always returns **201**.
- **Login** saves the JWT into the environment's `token` variable.
- **Create product** saves the new `_id` into `productId`, used by the update/delete
  requests.

Expected: **14 passed, 0 failed**. The rate-limit probe is the one exception — it is
expected to return 401 until the limit is exceeded, then 429; the test accepts both.

## Screenshots

Open each request, send it, and capture the response. Save the images in
[`docs/screenshots/`](../../docs/screenshots/) with these names:

| File | Request |
|---|---|
| `01-register-201.png` | Register a new user → 201 |
| `02-login-200.png` | Login → 200 |
| `03-create-201.png` | Create product → 201 |
| `04-update-200.png` | Update product → 200 |
| `05-delete-200.png` | Delete product → 200 |
| `06-unauthorized-401.png` | Create without token → 401 |
| `07-rate-limit-429.png` | Rate limit probe → 429 |

For `07`, send the probe six times in a row: the sixth returns **429**.

## Troubleshooting

- **429 on Login** — the login limiter allows 5 attempts per 15 minutes per IP.
  Restart the API (the counters live in memory) or wait.
- **401 on protected requests** — run **Login** again; the token may have expired
  (1-day lifetime) or the environment was not selected.
- **400 on Register** — `authEmail` is empty. Run **Register a new user** first; it
  sets the variable used by Login.
- **Connection refused** — the API is not running on port 3000, or `baseUrl` in the
  environment does not match.

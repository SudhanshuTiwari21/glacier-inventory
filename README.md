# Glacier Inventory (CSN301)

Full-stack web application for inventory management based on the provided SRS and architecture.

## Tech stack

- **Frontend:** Next.js (App Router), React, Axios
- **Backend:** Node.js, Express.js, Mongoose, JWT
- **Database:** MongoDB

## Project structure

- `backend/` — Express REST API
- `frontend/` — Next.js web client

## Prerequisites

- **Node.js** 18+ (backend tests recommend **Node 20+** because `mongodb-memory-server` declares `engines.node >= 20.19`)
- **MongoDB** for local development (Atlas or local `mongod`). Automated API tests **do not** require a running MongoDB instance.

## Run locally

### Backend

1. Copy `backend/.env.example` to `backend/.env`
2. Set `MONGO_URI`, `JWT_SECRET`, and optional `JWT_EXPIRES_IN`, `PORT`
3. From `backend/`:

```bash
npm install
npm run dev
```

Default API base: `http://localhost:5001` (see `PORT` in `.env`). On macOS, **port 5000 is often used by AirPlay Receiver**; this project defaults to **5001** to avoid conflicts.

### Frontend

1. Copy `frontend/.env.example` to `frontend/.env.local`
2. Set `NEXT_PUBLIC_API_URL` (e.g. `http://localhost:5001/api`)
3. From `frontend/`:

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:3000`).

### Production-style checks

From `frontend/`:

```bash
npm run build
npm run start
```

## Tests

### Backend (recommended — maps to SRS **TC-xx** IDs)

Integration tests use **Jest**, **Supertest**, and an **in-memory MongoDB replica set** so purchase/sale code paths that use transactions can run in CI without Atlas.

From `backend/`:

```bash
npm test
```

Watch mode:

```bash
npm run test:watch
```

**Where TC IDs are mapped:** `backend/tests/srs-test-cases.integration.test.js` (each `describe("TC-…")` matches a test case ID from the report). See also `backend/tests/README.md`.

### Frontend (scaffold)

Lightweight Jest setup for future UI/component or E2E work. From `frontend/`:

```bash
npm test
```

Primary quality gate for the UI today:

```bash
npm run lint
```

## Test case index (TC IDs ↔ automated tests)

Automated coverage is implemented in **`backend/tests/srs-test-cases.integration.test.js`**. Blocks include:

| TC ID   | Requirement (from report) | Covered in suite |
|--------|---------------------------|------------------|
| TC-U01 | FR-U01 Register user      | Yes |
| TC-U02 | FR-U01 Duplicate email    | Yes |
| TC-U03 | FR-U02 Valid login        | Yes |
| TC-U04 | FR-U02 Wrong password     | Yes |
| TC-U06 | FR-U05 No token on API    | Yes |
| TC-P01 | FR-P01 Add product        | Yes |
| TC-P02 | FR-P01 Duplicate SKU      | Yes (expects error response; duplicate key may surface as 500 until API maps to 400) |
| TC-P03 | FR-P02 Edit product       | Yes |
| TC-P04 | FR-P03 Delete product     | Yes |
| TC-P06 | FR-P05 Low stock threshold | Yes |
| TC-S01 | FR-S01 Add supplier       | Yes |
| TC-S02 | FR-S01 Missing name       | Yes (expects error; validation may surface as 500 until API maps to 400) |
| TC-PU01 | FR-PU01 Record purchase | Yes |
| TC-SA01 | FR-SA01 Record sale     | Yes |
| TC-SA02 | FR-SA02 Insufficient stock | Yes |

**Not yet automated in Jest:** TC-U05 (logout — client/session), TC-P07 (multi-step stock math), and many supplier/purchase/sale/alert list-order cases — extend the same file with additional `describe` blocks as you implement assertions.

## Implemented features (summary)

- JWT auth APIs (`register`, `login`, `me`)
- Products CRUD + low-stock endpoint
- Suppliers CRUD + linked-product delete guard
- Purchases / sales with stock updates
- Dashboard summary endpoint
- Frontend: login, dashboard, CRUD-style pages for products, suppliers, purchases, sales, alerts

## Next steps

- Map remaining TC rows to new `describe` blocks or split suites by module
- Optional: Playwright/Cypress E2E for TC-U05 and full UI flows
- Optional: refine error handler to return **400** for Mongoose validation / duplicate key (tests already allow 4xx/5xx where noted)

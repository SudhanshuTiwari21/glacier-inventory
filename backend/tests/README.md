# Backend tests (SRS / TC IDs)

- **Runner:** Jest + Supertest (`npm test` from `backend/`).
- **Database:** In-memory MongoDB **replica set** via `MongoMemoryReplSet` so Mongoose **transactions** used by purchase/sale routes behave like production.
- **Main suite:** `srs-test-cases.integration.test.js` — each `describe(...)` block is named after a **TC-xx** ID from the project report (e.g. `TC-U01`, `TC-P01`).

To add a case: copy an existing `describe` block, set the FR / TC comment, and assert HTTP status + body fields.

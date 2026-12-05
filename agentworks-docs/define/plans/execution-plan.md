# Execution Plan

## Detailed Analysis Summary

### Change Impact Assessment
- **User-facing changes**: Yes. A new store (home, product, cart, checkout, confirmation) and admin (products, orders).
- **Structural changes**: Yes. New repo layout: root npm workspace, `backend/` FastAPI app, `frontend/` React app, `e2e/`.
- **Data model changes**: Yes. New SQLite schema: `products`, `orders`, `order_lines` (locked below).
- **API changes**: Yes. New JSON API under `/api` plus static photos under `/images` (locked below).
- **NFR impact**: Low. Local single-user app; the stack is fixed.

### Risk Assessment
- **Risk Level**: Medium. The risk is the 90-minute budget, not the technology.
- **Rollback Complexity**: Easy. Greenfield, git commits after each working part.
- **Testing Complexity**: Moderate. Three runners (Vitest, pytest, Playwright) behind one `npm test`.

## Workflow Visualization

```mermaid
flowchart TD
    Start(["User Request"])

    subgraph DEFINE["DEFINE PHASE"]
        WS["Workspace Scan<br/><b>COMPLETED</b>"]
        CA["Codebase Analysis<br/><b>SKIP</b>"]
        RA["Requirements Analysis<br/><b>COMPLETED</b>"]
        US["User Stories<br/><b>SKIP</b>"]
        DP["Delivery Planning<br/><b>COMPLETED</b>"]
        SolDesign["Solution Design<br/><b>SKIP</b>"]
        WorkBrk["Work Breakdown<br/><b>SKIP</b>"]
    end

    subgraph DELIVER["DELIVER PHASE"]
        FD["Functional Design<br/><b>SKIP</b>"]
        NFRQ["Non-Functional Requirements<br/><b>SKIP</b>"]
        NFRDS["Non-Functional Requirements Design<br/><b>SKIP</b>"]
        ID["Infrastructure Design<br/><b>SKIP</b>"]
        IMPL["Implementation<br/>(Planning + Generation)<br/><b>EXECUTE</b>"]
        BV["Build and Verify<br/><b>EXECUTE</b>"]
    end

    subgraph OPERATE["OPERATE PHASE"]
        OPR["Operate<br/><b>PLACEHOLDER</b>"]
    end

    Start --> WS
    WS --> RA
    RA --> DP
    DP --> IMPL
    IMPL --> BV
    BV -.-> OPR
    BV --> End(["Complete"])

    style WS fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RA fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style DP fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style IMPL fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style BV fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style CA fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style US fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style SolDesign fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style WorkBrk fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style FD fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style NFRQ fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style NFRDS fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style ID fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style OPR fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style DEFINE fill:#BBDEFB,stroke:#1565C0,stroke-width:3px,color:#000
    style DELIVER fill:#C8E6C9,stroke:#2E7D32,stroke-width:3px,color:#000
    style OPERATE fill:#FFF59D,stroke:#F57F17,stroke-width:3px,color:#000
    style Start fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style End fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000

    linkStyle default stroke:#333,stroke-width:2px
```

### Text Alternative
```
Phase 1: DEFINE
- Workspace Scan (COMPLETED)
- Codebase Analysis (SKIP - greenfield)
- Requirements Analysis (COMPLETED - Lean)
- User Stories (SKIP)
- Delivery Planning (COMPLETED - this document)
- Solution Design (SKIP - contract below covers it)
- Work Breakdown (SKIP - one unit)
Phase 2: DELIVER (one unit: take-ownership-shop)
- Functional Design (SKIP)
- Non-Functional Requirements (SKIP)
- Non-Functional Requirements Design (SKIP)
- Infrastructure Design (SKIP)
- Implementation (EXECUTE - scaffold done, rest after approval)
- Build and Verify (EXECUTE)
Phase 3: OPERATE
- Operate (PLACEHOLDER)
```

## Phases to Execute

### DEFINE PHASE
- [x] Workspace Scan (COMPLETED)
- [x] Codebase Analysis (SKIPPED) - greenfield, no code to analyze
- [x] Requirements Analysis (COMPLETED) - Lean, `define/requirements/requirements.md`
- [x] User Stories (SKIPPED) - user's choice; requirements already list every screen and rule
- [x] Delivery Planning (COMPLETED)
- [ ] Solution Design - SKIP
  - **Rationale**: The components are fixed by `.kiro/steering/structure.md`; the API contract and data model below are the only design that matters and are locked here.
- [ ] Work Breakdown - SKIP
  - **Rationale**: One unit of work (`take-ownership-shop`), per the user.

### DELIVER PHASE
- [ ] Functional Design - SKIP
  - **Rationale**: The two business rules (shipping, stock) are fully specified in BR-3 and BR-4; the contract below fixes their behavior.
- [ ] Non-Functional Requirements - SKIP
  - **Rationale**: User's choice; the stack is fixed in `docs/TECH_STACK.md`.
- [ ] Non-Functional Requirements Design - SKIP
  - **Rationale**: No NFR stage to design from.
- [ ] Infrastructure Design - SKIP
  - **Rationale**: User's choice; local app, no deployment.
- [ ] Implementation - EXECUTE (ALWAYS)
  - **Rationale**: Step 1 (scaffold) done on the user's request; steps 2 to 14 after approval. Plan: `deliver/plans/take-ownership-shop-implementation-plan.md`.
- [ ] Build and Verify - EXECUTE (ALWAYS)
  - **Rationale**: `npm test` green and a check of the 8 success criteria.

### OPERATE PHASE
- [ ] Operate - PLACEHOLDER

## Locked contract

This section is the seam between backend and frontend. Changing it after the UI work starts needs a note in `audit.md`.

### Conventions
- All JSON keys are `snake_case`. Money is an integer number of VND. Dates are ISO 8601 UTC strings ending in `Z`.
- Codes, not labels, travel over the API. The frontend maps codes to labels.
  - `category`: `laptop` | `dien-thoai` | `may-tinh-bang` | `phu-kien` (Laptop, Phone, Tablet, Accessory)
  - `grade`: `A` | `B` | `C` | `Parts`
  - `status`: `new` | `shipping` | `completed` | `cancelled`
- Validation errors return FastAPI's default `422` body (`{"detail": [...]}`).
- Business errors return `409` with `{"detail": {"code": "<error>", "product_id": "<id>", "available": <int>}}`, where `<error>` is `sold_out`, `over_stock` or `not_found`.
- Missing resources return `404` with `{"detail": "Not found"}`.
- The frontend calls relative URLs (`/api/...`, `/images/...`); Vite proxies both to the backend.

### Data model (SQLAlchemy Core, `backend/app/models.py`)

**products**

| Column | Type | Rules |
|---|---|---|
| `id` | String, PK | Seed ids kept (`d01`..`d10`); new ids are `d` + next number, zero-padded to 2 (`d11`) |
| `name` | String, not null | Non-empty |
| `category` | String, not null | One of the category codes |
| `grade` | String, not null | One of the grade codes |
| `battery` | Integer, nullable | 0..100; required unless `category = phu-kien`; must be null for `phu-kien` |
| `price` | Integer, not null | >= 0, VND |
| `stock` | Integer, not null | >= 0 |
| `description` | Text, not null | May be empty |
| `image` | String, nullable | Path relative to `seed/`, one of `images/*.jpg`, or null |

**orders**

| Column | Type | Rules |
|---|---|---|
| `id` | Integer, PK autoincrement | Internal |
| `code` | String, unique, not null | `TO-` + id zero-padded to 6 (`TO-000001`) |
| `customer_name` | String, not null | Non-empty after trimming |
| `customer_phone` | String, not null | Non-empty after trimming |
| `customer_email` | String, not null | Non-empty after trimming |
| `customer_address` | String, not null | Non-empty after trimming |
| `subtotal` | Integer, not null | Sum of line totals |
| `shipping_fee` | Integer, not null | From `rules.shipping_fee` |
| `total` | Integer, not null | `subtotal + shipping_fee` |
| `status` | String, not null | Starts as `new` |
| `created_at` | String, not null | ISO 8601 UTC |

**order_lines**

| Column | Type | Rules |
|---|---|---|
| `id` | Integer, PK autoincrement | Internal |
| `order_id` | Integer, FK `orders.id`, not null | |
| `product_id` | String, FK `products.id`, not null | |
| `product_name` | String, not null | Snapshot at order time |
| `quantity` | Integer, not null | >= 1 |
| `unit_price` | Integer, not null | Snapshot of `products.price` at order time |

### Rules (`backend/app/rules.py`, tested in `backend/tests/test_rules.py`)
- `shipping_fee(subtotal) -> int`: `0` if `subtotal >= 500_000`, else `30_000`.
- `order_totals(line_totals) -> (subtotal, shipping_fee, total)`: an empty cart gives `(0, 0, 0)`.
- `stock_error(quantity, stock) -> None | "sold_out" | "over_stock"`: `sold_out` when `stock == 0`, `over_stock` when `quantity > stock`.

### Shared JSON shapes

`Product`
```json
{
  "id": "d01",
  "name": "MacBook Air M1",
  "category": "laptop",
  "grade": "A",
  "battery": 92,
  "price": 14900000,
  "stock": 4,
  "description": "8 GB RAM, 256 GB SSD, màu bạc. Gần như không có vết xước.",
  "image": "images/macbook-air-m1.jpg",
  "image_url": "/images/macbook-air-m1.jpg",
  "sold_out": false
}
```
`image_url` is `null` when `image` is `null`. `sold_out` is `stock == 0`.

`ProductInput` (admin create and update; `id` is never in the body)
```json
{
  "name": "Google Pixel 7",
  "category": "dien-thoai",
  "grade": "B",
  "battery": 90,
  "price": 6500000,
  "stock": 2,
  "description": "",
  "image": null
}
```

`Customer`
```json
{ "name": "Nguyễn Văn A", "phone": "0901234567", "email": "a@example.com", "address": "12 Lê Lợi, Quận 1" }
```

`CartLineInput`
```json
{ "product_id": "d01", "quantity": 2 }
```
`quantity` is an integer >= 1.

`Order`
```json
{
  "code": "TO-000001",
  "customer": { "name": "Nguyễn Văn A", "phone": "0901234567", "email": "a@example.com", "address": "12 Lê Lợi, Quận 1" },
  "lines": [
    { "product_id": "d09", "product_name": "Sạc USB-C 20 W", "quantity": 2, "unit_price": 190000, "line_total": 380000 }
  ],
  "subtotal": 380000,
  "shipping_fee": 30000,
  "total": 410000,
  "status": "new",
  "created_at": "2026-12-05T03:40:00Z"
}
```

### Endpoints

| Method and path | Used by | Request | Success | Errors |
|---|---|---|---|---|
| `GET /api/health` | tests | | `200 {"status": "ok"}` | |
| `GET /api/meta` | home filters, admin form | | `200 {"categories": [{"slug", "name"}], "grades": [{"code", "name"}], "statuses": ["new", ...], "images": ["images/airpods-pro.jpg", ...]}` | |
| `GET /api/products?q=&category=&grade=` | home, admin products | all query params optional; `q` matches name, case-insensitive (Unicode casefold) | `200 Product[]` ordered by `id` | `422` unknown category or grade |
| `GET /api/products/{id}` | product page | | `200 Product` | `404` |
| `POST /api/cart/quote` | cart, checkout | `{"lines": CartLineInput[]}` | `200 Quote` (below) | `422` malformed body |
| `POST /api/orders` | checkout | `{"customer": Customer, "lines": CartLineInput[]}` (at least 1 line; duplicate `product_id` lines are merged) | `201 Order`; stock lowered in the same transaction | `422` empty or missing field; `409` `sold_out`, `over_stock`, `not_found` (nothing is saved) |
| `GET /api/orders/{code}` | confirmation | | `200 Order` | `404` |
| `GET /api/admin/orders` | admin orders | | `200 Order[]`, newest first | |
| `POST /api/admin/products` | admin products | `ProductInput` | `201 Product` | `422` (BR-2 battery rule, codes, price/stock < 0, unknown image, empty name) |
| `PUT /api/admin/products/{id}` | admin products | `ProductInput` | `200 Product` | `404`, `422` as above |
| `GET /images/{file}` | every photo | | the file from `seed/images/` | `404` |

`Quote` (the cart never computes totals itself)
```json
{
  "lines": [
    { "product_id": "d09", "name": "Sạc USB-C 20 W", "image_url": "/images/usb-c-charger-20w.jpg", "unit_price": 190000, "quantity": 2, "line_total": 380000, "stock": 30, "error": null }
  ],
  "subtotal": 380000,
  "shipping_fee": 30000,
  "total": 410000,
  "can_order": true
}
```
`error` is `null`, `sold_out`, `over_stock` or `not_found` (then `name`, `image_url` and `unit_price` are `null` and `line_total` is `0`). `can_order` is `false` when any line has an error or there are no lines.

## Package layout and commands
- Root `package.json`: npm workspace `frontend`; scripts `postinstall` (`uv sync`), `dev` (backend on port 8000 and Vite on 5173 via `concurrently`), `seed` (`uv run python backend/seed.py`), `test` (pytest, then Vitest, then Playwright).
- Root `pyproject.toml` + `uv.lock`: Python 3.12, FastAPI, uvicorn, SQLAlchemy; dev group pytest, httpx.
- Database file: `backend/data/shop.db` by default, overridable with `TO_DB_PATH`. `TO_RESET_DB=1` reseeds at startup (used by the e2e test). pytest uses a temporary file per test.
- Playwright: `playwright.config.ts` at the root, `testDir: e2e`, Chrome channel, starts its own backend (port 8100, own DB) and Vite (port 5180).

## Estimated Timeline
- **Total Stages**: 5 executed (Workspace Scan, Requirements Analysis, Delivery Planning, Implementation, Build and Verify)
- **Estimated Duration**: 90 minutes

| Minutes | Work | Commit |
|---|---|---|
| 0 - 15 | Define docs, contract, scaffold with four commands green | `Define: requirements and plan`, `Build: scaffold` |
| 15 - 30 | Backend rules, store API, orders, admin API, pytest | `Build: backend API` |
| 30 - 55 | Store UI: home, product, cart, checkout, confirmation | `Build: store` |
| 55 - 70 | Admin products and orders | `Build: admin` |
| 70 - 82 | Playwright order test, Build and Verify against success criteria | `Test: ...` |
| 82 - 90 | `SUBMISSION.md`, push | `Deploy: submission` |

## Success Criteria
- **Primary Goal**: success criteria 1 to 8 in `docs/requirements.md`, with 1, 3, 4 and 5 first if time runs short.
- **Key Deliverables**: working store and admin; `npm install`, `npm run dev`, `npm run seed`, `npm test`; `SUBMISSION.md`.
- **Quality Gates**: `npm test` green; pytest covers shipping and stock; no browser console errors; brand fonts and colors applied.

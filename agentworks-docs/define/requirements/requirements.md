# Requirements: Take Ownership web shop

Detail level: **Lean**. The source of truth is `docs/requirements.md`; this file records the intent check, the requirement IDs used in the plans, and the decisions taken for this build.

## Intent check

| Item | Value |
|---|---|
| User request | Build the Take Ownership web shop (store + admin) from `docs/requirements.md`, with the stack in `docs/TECH_STACK.md`, the brand in `docs/BRAND.md` and the data in `seed/seed-products.json`, in 90 minutes, solo |
| Request type | New Project (greenfield) |
| Scope estimate | Multiple components: one FastAPI backend, one React + Vite frontend, one SQLite file, tests |
| Complexity estimate | Moderate: plain CRUD plus two business rules (shipping, stock) and a transactional checkout |
| Clarity | Clear. One open UI point, see `requirement-verification-questions.md` |

## Functional requirements (required part)

### Store
- **FR-1 Home**: grid of products with photo, name, price, grade badge and battery as a number. Search by name (case-insensitive), filter by category and by grade. Sold-out devices show "Sold out".
- **FR-2 Product page**: photo, description, price, grade with its meaning, battery bar, stock, quantity picker, add to cart. Cannot add a sold-out device or more than the stock.
- **FR-3 Cart**: header always shows the item count (sum of quantities). Change quantity, remove a line, see subtotal, shipping and total as computed by the backend.
- **FR-4 Checkout**: name, phone, email, address, all required. An empty field shows an error and creates no order. No online payment.
- **FR-5 Confirmation**: shows the order code and total.

### Admin
- **FR-6 Products**: table with grade and battery; add and edit products. A product may have no photo or one of the files in `seed/images/`.
- **FR-7 Orders**: table, newest first, with order code, customer, total and status.

### Rules
- **BR-1 Grade**: A, B, C, Parts, each with its meaning and its own badge color.
- **BR-2 Battery**: integer 0 to 100, required for laptop, phone and tablet; must be empty for accessories.
- **BR-3 Money**: integer VND, shown as `190.000 ₫`. Shipping is 0 when subtotal is at least 500.000 ₫, otherwise 30.000 ₫. Total = subtotal + shipping.
- **BR-4 Stock**: a sold-out device or a quantity above stock cannot be bought. Placing an order lowers stock in the same transaction. A new order has status New.

### Data
- **DR-1**: A new database loads the 10 devices from `seed/seed-products.json` with id, name, category, grade, battery, price and stock unchanged. No orders.
- **DR-2**: Data is stored server-side in one SQLite file and survives refresh and restart. `npm run seed` resets products and deletes every order.

## Non-functional requirements
- **NFR-1 Stack**: fixed by `docs/TECH_STACK.md` (Node 22.12+, React + Vite + TypeScript; Python 3.12 + uv + FastAPI; SQLite via SQLAlchemy Core, no raw SQL).
- **NFR-2 Commands**: `npm install`, `npm run dev`, `npm run seed`, `npm test` work from the repo root on Mac, Linux and Windows.
- **NFR-3 Tests**: Vitest (frontend), pytest including shipping and stock, one Playwright test that places an order in installed Chrome. Tests use their own database.
- **NFR-4 Offline**: runs with no internet, except Google Fonts.
- **NFR-5 Brand**: fonts, colors, surfaces and tone from `docs/BRAND.md`. No errors in the browser console.
- **NFR-6 Source of truth**: the backend owns prices, stock and totals. The frontend formats money but never computes a total that gets saved.

## Decisions for this build
- Addons: Security Essentials off, Property Testing off (user's choice).
- No sign-in for admin (not required).
- Category, grade and status values in the API are the codes from the seed file (`laptop`, `dien-thoai`, `may-tinh-bang`, `phu-kien`; `A`, `B`, `C`, `Parts`) and `new`, `shipping`, `completed`, `cancelled`. Labels belong to the frontend.
- The cart lives in frontend memory. Cart totals come from a backend quote endpoint.
- UI language: **Vietnamese by default** until question 1 is answered. Only labels change with the answer; the API does not.

## Out of scope
Everything under "Extras, if there's time": sorting, cart persistence across refresh, phone/email format checks, product delete, order status changes, order lookup, admin overview, own feature. Also everything listed as "Not needed" in `docs/requirements.md`.

## Summary
A two-part web shop (store and admin) over one JSON API. The work that carries risk is the checkout transaction (stock check and decrement, shipping, total) and keeping the four npm commands working on every OS. Everything else is simple CRUD and UI.

# Implementation Plan: take-ownership-shop (one unit)

This plan is the single source of truth for Implementation. It follows the contract in `agentworks-docs/define/plans/execution-plan.md` (section "Locked contract").

## Unit context
- **Delivers**: FR-1 to FR-7, BR-1 to BR-4, DR-1, DR-2 (`define/requirements/requirements.md`)
- **Depends on**: nothing outside this repo
- **Owns**: tables `products`, `orders`, `order_lines`
- **Offers**: the JSON API under `/api` and photos under `/images`
- **Code locations**: `backend/`, `frontend/`, `e2e/`, root config files (never `agentworks-docs/`)

## Steps

- [x] **Step 1 - Project skeleton** (NFR-1, NFR-2, NFR-3, DR-1, DR-2): root `package.json` with `frontend` workspace and the four scripts; `pyproject.toml` + `uv.lock`; `backend/app/{main,db,models}.py` with app factory, tables, seed on a new database, `/images` static mount, `GET /api/health`, `GET /api/products`; `backend/seed.py`; Vite + React + TS app shell; one smoke test per runner (pytest, Vitest, Playwright). All four commands run.
- [ ] **Step 2 - Rules** (BR-3, BR-4): `backend/app/rules.py` (`shipping_fee`, `order_totals`, `stock_error`) with `backend/tests/test_rules.py`.
- [ ] **Step 3 - Store API** (FR-1, FR-2, FR-3): `GET /api/meta`, `GET /api/products` with `q`/`category`/`grade`, `GET /api/products/{id}`, `POST /api/cart/quote`, with pytest.
- [ ] **Step 4 - Orders API** (FR-4, FR-5, BR-4): `POST /api/orders` in one transaction with stock decrement, `GET /api/orders/{code}`, with pytest (stock lowered, sold-out and over-stock refused, empty field refused, nothing saved on error).
- [ ] **Step 5 - Admin API** (FR-6, FR-7, BR-2): `POST /api/admin/products`, `PUT /api/admin/products/{id}`, `GET /api/admin/orders`, with pytest for the battery rule.
- [ ] **Step 6 - Frontend foundation**: `types.ts`, `api.ts` (TanStack Query), labels, brand CSS and fonts, router, cart context, components (Header with cart count, GradeBadge, BatteryBar, Money), Vitest for money format and cart count.
- [ ] **Step 7 - Home page** (FR-1).
- [ ] **Step 8 - Product page** (FR-2).
- [ ] **Step 9 - Cart page** (FR-3).
- [ ] **Step 10 - Checkout and Confirmation** (FR-4, FR-5), form with react-hook-form.
- [ ] **Step 11 - Admin products** (FR-6), table plus add/edit form.
- [ ] **Step 12 - Admin orders** (FR-7).
- [ ] **Step 13 - End-to-end test**: `e2e/place-order.spec.ts` replaces the smoke test: add to cart, change quantity, place the order, see the code, check stock went down and the order is in admin.
- [ ] **Step 14 - Code summary**: `agentworks-docs/deliver/take-ownership-shop/code/summary.md`.

UI elements get `data-testid` attributes named `{component}-{element-role}`.

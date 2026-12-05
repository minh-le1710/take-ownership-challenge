# SUBMISSION: Take Ownership web shop

Web shop bán laptop, điện thoại, máy tính bảng đã tân trang. Mỗi thiết bị hiện rõ **hạng tình trạng** (A, B, C, Parts) và **pin** (0–100 %). Hai phần: **cửa hàng** cho khách và **admin** cho chủ shop. Giao diện tiếng Việt, tiền dạng `190.000 ₫`.

## Thành viên

Đội 1 người: **Minh**.

## Mở app

- URL cửa hàng: **http://127.0.0.1:5173**
- Admin: http://127.0.0.1:5173/admin (sản phẩm) và /admin/orders (đơn)

## Cách chạy

Cần: Node.js 22.12+, Python 3.12, [uv](https://docs.astral.sh/uv/), và Google Chrome (cho test e2e).

Chạy từ gốc repo:

| Lệnh | Việc |
|---|---|
| `npm install` | Cài cả frontend và backend (`postinstall` chạy `uv sync`) |
| `npm run dev` | Chạy backend (cổng 8000) và frontend (cổng 5173) cùng lúc |
| `npm run seed` | Đặt lại DB về 10 máy mẫu, xóa mọi đơn |
| `npm test` | Chạy pytest + Vitest + 2 e2e Playwright; đỏ nếu có test nào hỏng |

`npm install` rồi `npm run dev` là đủ, không có bước thủ công ẩn. DB tự tạo và tự nạp seed ở lần chạy đầu.

## Kiến trúc

- **Backend**: FastAPI + SQLAlchemy Core (không raw SQL), SQLite. Code trong `backend/app/`: `models.py` (3 bảng), `rules.py` (ship + tồn kho), `routes/` (products, cart, orders, admin).
- **Frontend**: React + TypeScript + Vite, TanStack Query, React Router, react-hook-form. Code trong `frontend/src/`.
- Backend là nguồn sự thật cho giá, tồn kho và tổng tiền. Frontend gọi `/api/...`; Vite proxy `/api` và `/images` sang backend.
- API contract khóa trong `agentworks-docs/define/plans/execution-plan.md` (mục "Locked contract").

## Đối chiếu 8 tiêu chí (docs/requirements.md)

1. **`npm install` + `npm run dev`, trang chủ hiện 10 máy đúng ảnh/giá/hạng/pin** — Đạt. Trang chủ `frontend/src/pages/Home.tsx` + `ProductCard.tsx`; ảnh qua `/images/{file}` (backend `main.py` mount `seed/images`); e2e `e2e/smoke.spec.ts` kiểm 10 card, giá `14.900.000 ₫`, pin 92%, hạng A, 2 máy "Hết hàng".
2. **Tìm theo tên + lọc danh mục + lọc hạng** — Đạt. Backend `GET /api/products?q=&category=&grade=` (`routes/products.py`, tìm không phân biệt hoa/thường kể cả tiếng Việt qua hàm `casefold`); test `backend/tests/test_products_api.py`; kiểm UI trong `smoke.spec.ts`.
3. **Mua end-to-end: thêm giỏ → đổi số lượng → đặt đơn → mã đơn; trừ kho; hiện trong admin** — Đạt. `pages/Product.tsx`, `Cart.tsx`, `Checkout.tsx`, `Confirmation.tsx`; backend `POST /api/orders` (trừ kho trong 1 transaction); e2e `e2e/place-order.spec.ts` kiểm toàn bộ (mã `TO-000001`, kho 30→27, đơn hiện trong admin).
4. **Ship + tổng đúng; chặn mua quá tồn/hết hàng** — Đạt. `backend/app/rules.py` (ship miễn phí từ 500.000 ₫, ngược lại 30.000 ₫); test `backend/tests/test_rules.py` (shipping) + `test_cart_and_orders.py` (stock: sold_out, over_stock, trừ kho). Giỏ/checkout lấy tổng từ `POST /api/cart/quote`.
5. **Admin thêm/sửa sản phẩm (gồm hạng + pin); store cập nhật ngay** — Đạt. `pages/AdminProducts.tsx`; backend `POST`/`PUT /api/admin/products` với luật pin BR-2 (bắt buộc cho laptop/phone/tablet, cấm cho phụ kiện); test `backend/tests/test_admin_api.py`. Query invalidate để store cập nhật ngay.
6. **Mọi thay đổi còn sau restart; `npm run seed` khôi phục mẫu** — Đạt. Dữ liệu lưu SQLite `backend/data/shop.db`; `backend/seed.py` + `npm run seed` reset về seed. DB bị `.gitignore` bỏ qua.
7. **`npm test` xanh (có test ship + stock); console sạch** — Đạt. `npm test` = 79 pytest + 24 Vitest + 2 Playwright, tất cả xanh. Cả 2 e2e kiểm `console error` rỗng.
8. **Giao diện theo brand (docs/BRAND.md)** — Đạt. `frontend/src/styles.css`, `components/layout.css` và CSS từng trang trong `pages/`: màu Sea Green/Marigold/Coral/Cerulean/Raspberry, nền #F0F4F5, panel trắng bo góc không viền; font Instrument Sans + Instrument Serif + JetBrains Mono (Google Fonts trong `index.html`); logo SVG + favicon; header 2 tầng + footer nhiều cột.

## Extras đã làm

Có giao diện:

- **Giỏ sống qua refresh**: giỏ lưu `localStorage` (`frontend/src/cart.tsx`); test `frontend/tests/cart.test.tsx`.
- **Validate checkout**: SĐT 10 số bắt đầu bằng `0`, email `name@domain.com`; sai thì báo lỗi và không tạo đơn (`pages/Checkout.tsx`). (Tiêu chí gốc chỉ bắt 4 field không trống; đây là validate định dạng — extra.)
- **Giao diện kiểu shop điện máy**: header 2 tầng, footer nhiều cột, logo/favicon SVG (ngoài yêu cầu cơ bản).

- **Giao diện kiểu Amazon** theo canvas thiết kế (https://claude.ai/artifact/WxNC9h5eRBHKaAm7MF39ph): trang chủ có banner + thẻ danh mục, lọc thì hiện kết quả ngay kèm breadcrumb; admin có layout riêng.

Sáu extra có cả API, giao diện và test (backend `backend/tests/test_extras.py`, frontend `frontend/tests/*-extras*`, `admin-*.test.tsx`, `order-lookup.test.tsx`):

| Extra | Giao diện | Endpoint |
|---|---|---|
| Sắp xếp theo giá / pin | Trang chủ: ô "Sắp xếp theo" (`Home.tsx`) | `GET /api/products?sort=price_asc\|price_desc\|battery_asc\|battery_desc` |
| Lọc pin, khoảng giá, còn hàng | Trang chủ: cột Bộ lọc, chip bỏ lọc (`Home.tsx`) | `GET /api/products?battery_min=&price_min=&price_max=&in_stock=true` |
| Xóa sản phẩm | Admin sản phẩm: nút xóa, xác nhận ngay trên dòng; báo lỗi khi máy đã có trong đơn (`AdminProducts.tsx`) | `DELETE /api/admin/products/{id}` → `204`; `409 has_orders` |
| Đổi trạng thái đơn, hủy thì hoàn kho | Admin đơn: nút Giao hàng / Đã giao / Hủy đơn, tab lọc theo trạng thái (`AdminOrders.tsx`) | `PATCH /api/admin/orders/{code}`; đơn `completed`/`cancelled` không đổi được (`409 invalid_transition`) |
| Tra cứu đơn theo SĐT | Trang `/orders/lookup`, link từ header, footer và trang đặt hàng thành công (`OrderLookup.tsx`) | `GET /api/orders/lookup?phone=0901234567` |
| Tổng quan admin | 5 ô số liệu (gồm doanh thu) và thẻ tồn kho thấp (`AdminProducts.tsx`) | `GET /api/admin/overview`; `GET /api/admin/products/low-stock?max=3` |

Sửa lỗi thêm: `POST /api/cart/quote` chỉ cộng tiền và phí ship cho dòng mua được; giỏ không có dòng nào mua được thì tổng là 0.

## Phần chưa làm

- Không có: đăng nhập, thanh toán online, mã giảm giá, layout điện thoại, dark mode (đề không yêu cầu).

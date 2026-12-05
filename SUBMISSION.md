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
| `npm test` | Chạy pytest + Vitest + 1 e2e Playwright; đỏ nếu có test nào hỏng |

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
7. **`npm test` xanh (có test ship + stock); console sạch** — Đạt. `npm test` = 48 pytest + 11 Vitest + 2 Playwright, tất cả xanh. Cả 2 e2e kiểm `console error` rỗng.
8. **Giao diện theo brand (docs/BRAND.md)** — Đạt. `frontend/src/styles.css`: màu Sea Green/Marigold/Coral/Cerulean/Raspberry, nền #F0F4F5, panel trắng bo góc không viền; font Instrument Sans + Instrument Serif + JetBrains Mono (Google Fonts trong `index.html`); logo SVG + favicon; header 2 tầng + footer nhiều cột.

## Extras đã làm

- **Giỏ sống qua refresh**: giỏ lưu `localStorage` (`frontend/src/cart.tsx`); test `frontend/tests/cart.test.tsx`.
- **Validate checkout**: SĐT 10 số bắt đầu bằng `0`, email `name@domain.com`; sai thì báo lỗi và không tạo đơn (`pages/Checkout.tsx`). (Tiêu chí gốc chỉ bắt 4 field không trống; đây là validate định dạng — extra.)
- **Header kiểu shop điện máy + footer nhiều cột + logo/favicon SVG** (ngoài yêu cầu cơ bản).

## Phần chưa làm

- Các extra còn lại trong requirements chưa làm do giới hạn thời gian: sắp xếp theo giá/pin, xóa sản phẩm trong admin, đổi trạng thái đơn (hoàn kho khi hủy), order lookup theo SĐT, admin overview doanh thu.
- Không có: đăng nhập, thanh toán online, mã giảm giá, layout điện thoại, dark mode (đề không yêu cầu).

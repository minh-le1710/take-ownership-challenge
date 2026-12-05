# Bàn giao cho crew: backend mở rộng + nối giao diện mới

Ngày bàn giao: 2026-12-05. Người bàn giao: Minh (qua Claude Code).

## 1. Hiện trạng

- **Giao diện mới đã xong** theo canvas thiết kế kiểu Amazon: https://claude.ai/artifact/WxNC9h5eRBHKaAm7MF39ph (7 màn: Trang chủ, Tìm kiếm & lọc, Chi tiết sản phẩm, Giỏ hàng, Thanh toán, Đặt hàng thành công, Admin).
- Code frontend đã viết lại toàn bộ phần giao diện, **giữ nguyên** logic, API, data-testid và luật validate.
- `npm test` xanh: 67 pytest, 11 Vitest, 2 Playwright (mua hàng end-to-end, trang chủ + bộ lọc). Console sạch.
- Lúc bàn giao, các thay đổi frontend **chưa được commit** (nằm trong working tree). Commit trước khi bắt đầu.

### Bản đồ file frontend

| File | Nội dung |
|---|---|
| `frontend/src/styles.css` | Token màu, font, class dùng chung (`.container`, `.card`, `.btn-yellow`, `.btn-coral`, `.input`, `.select`, `.field-error`, huy hiệu hạng, thanh pin, thẻ sản phẩm) |
| `frontend/src/components/Header.tsx` + `layout.css` | Header 2 tầng, ô tìm kiếm có chọn danh mục (điều hướng `/?q=&category=`), menu danh mục/hạng |
| `frontend/src/components/Footer.tsx` | Footer 4 cột, link trỏ tới các mục `#home-grades`, `#home-promise` |
| `frontend/src/pages/Home.tsx` + `Home.css` | Banner + thẻ danh mục (khi không lọc); khi có `q`/`category`/`grade` thì hiện kết quả ngay, có breadcrumb; cột lọc bên trái + lưới sản phẩm |
| `frontend/src/pages/Product.tsx` + `.css` | Gallery, khung mua cố định khi cuộn, sản phẩm tương tự, câu hỏi thường gặp |
| `frontend/src/pages/Cart.tsx` + `.css` | Dòng giỏ, nút −/+, thanh tiến độ miễn phí giao hàng, tóm tắt |
| `frontend/src/pages/Checkout.tsx` + `.css` | 3 bước; nút `checkout-submit` nằm ngoài form, dùng `form="checkout-form"` |
| `frontend/src/pages/Confirmation.tsx` + `.css` | Mã đơn, thanh theo dõi 4 bước, tóm tắt |
| `frontend/src/pages/AdminLayout.tsx`, `AdminProducts.tsx`, `AdminOrders.tsx`, `Admin.css` | Layout admin riêng (không có header cửa hàng), ô số liệu, bảng, form sửa |

## 2. Luật bắt buộc (không được phá)

1. Theo đúng quy ước trong "Locked contract" của `agentworks-docs/define/plans/execution-plan.md`: key `snake_case`, tiền là số nguyên VND, dùng mã (code) chứ không dùng nhãn, lỗi validate trả `422`, lỗi nghiệp vụ trả `409 {"detail":{"code",...}}`, không tìm thấy trả `404`.
2. Không đổi shape của các endpoint đang có; chỉ **thêm** query param tùy chọn hoặc endpoint mới.
3. Backend dùng SQLAlchemy Core, không raw SQL. Luật nghiệp vụ đặt trong `backend/app/rules.py` và có test.
4. Giữ mọi `data-testid` hiện có. Thêm testid mới cho phần mới.
5. Mỗi endpoint mới phải có pytest. Xong việc chạy `npm test`, phải xanh hết.
6. Cập nhật bảng Endpoints trong "Locked contract" và ghi một mục vào `agentworks-docs/audit.md` khi đổi hợp đồng API.

## 3. Việc backend (giao crew)

Thứ tự đề xuất: B1 → B2 → B3 → B4 → B5 → B6. B1 và B2 cùng sửa `routes/products.py` nên một người làm; các việc còn lại làm song song được.

### B1. Sắp xếp sản phẩm
- `GET /api/products?sort=price_asc|price_desc|battery_desc`
- Không có `sort` thì giữ thứ tự theo `id` như hiện tại. Giá trị lạ → `422`.
- `battery_desc`: máy có pin đứng trước, phụ kiện (pin `null`) xếp cuối.
- Test: mỗi kiểu sort cho đúng thứ tự trên 10 máy seed; `sort=abc` → 422.

### B2. Lọc thêm theo pin, giá, tồn kho
- `GET /api/products` thêm `battery_min` (0..100), `price_min`, `price_max` (≥ 0), `in_stock=true`.
- `battery_min` loại phụ kiện (pin `null`). `price_min > price_max` → `422`.
- Kết hợp được với `q`, `category`, `grade`, `sort`.
- Test: `battery_min=90` → d01, d07; `in_stock=true` → 8 máy; `price_max=5000000` → d05, d06, d09, d10.

### B3. Xóa sản phẩm (admin)
- `DELETE /api/admin/products/{id}` → `204`.
- Không có → `404`. Sản phẩm đã nằm trong đơn → `409 {"detail":{"code":"has_orders","product_id":"..."}}` (giữ lịch sử đơn).
- Test: xóa d03 (chưa có đơn) ok và `GET /api/products/d03` → 404; xóa sản phẩm đã đặt → 409.

### B4. Đổi trạng thái đơn (admin) + hoàn kho khi hủy
- `PATCH /api/admin/orders/{code}` body `{"status": "shipping|completed|cancelled"}` → `200 Order`.
- Chuyển hợp lệ: `new → shipping|cancelled`, `shipping → completed|cancelled`. `completed` và `cancelled` là trạng thái cuối; chuyển tiếp từ đó → `409 {"code":"invalid_transition"}`.
- Chuyển sang `cancelled`: cộng lại `quantity` của từng dòng vào `products.stock`, **trong cùng 1 transaction** với việc đổi trạng thái.
- Luật chuyển trạng thái đặt trong `rules.py` (hàm `can_transition(from, to)`), có test riêng.
- Test: hủy đơn 3 cái sạc → kho 27 → 30; hủy 2 lần → 409; `code` không có → 404.

### B5. Tra cứu đơn theo số điện thoại
- `GET /api/orders/lookup?phone=0901234567` → `200 Order[]`, mới nhất trước; không có đơn → `[]`.
- SĐT phải đúng 10 số, bắt đầu bằng `0` (giống validate ở checkout) → sai thì `422`.
- Khai báo route này **trước** `GET /api/orders/{code}` để `lookup` không bị hiểu là mã đơn.

### B6. Số liệu tổng quan (admin)
- `GET /api/admin/overview` → `{"on_sale": 8, "sold_out": 2, "total_stock": 65, "new_orders": 0, "revenue": 0}` (số mẫu theo seed).
- `revenue` = tổng `total` của các đơn không bị `cancelled`. `new_orders` = số đơn có `status = new`.
- Test với seed + 1 đơn đặt + 1 đơn hủy.

## 4. Việc frontend sau khi có backend

Mỗi việc dưới đây chỉ làm sau khi endpoint tương ứng đã merge. Thêm hàm vào `frontend/src/api.ts` và type vào `types.ts`.

| Việc | Endpoint | Chỗ sửa | Gợi ý theo canvas |
|---|---|---|---|
| F1. Ô "Sắp xếp theo" | B1 | `Home.tsx`, thanh kết quả | `<select>` Nổi bật / Giá thấp đến cao / Giá cao đến thấp / Pin cao nhất; lưu vào URL `?sort=` |
| F2. Lọc pin, giá, còn hàng | B2 | `Home.tsx`, cột lọc | Radio "Từ 90% / 80% / 70% / Bất kỳ", khoảng giá + nút Áp dụng, checkbox "Chỉ hiện hàng còn"; lưu vào URL |
| F3. Nút xóa sản phẩm | B3 | `AdminProducts.tsx` | Nút trong cột Thao tác, hỏi xác nhận; báo lỗi `has_orders` dễ hiểu |
| F4. Đổi trạng thái đơn | B4 | `AdminOrders.tsx` | `<select>` hoặc nút theo trạng thái hợp lệ; pill màu theo trạng thái |
| F5. Trang tra cứu đơn | B5 | trang mới `/orders/lookup`, link từ header "Đơn hàng & Trả hàng" và footer "Tra cứu đơn hàng" | Ô SĐT + danh sách đơn kiểu thẻ |
| F6. Ô số liệu admin | B6 | `AdminProducts.tsx` | Thay số đang tính ở client bằng `overview`, thêm ô Doanh thu |

Khi làm F5, đổi link "Đơn hàng & Trả hàng" trên header (hiện trỏ tạm về `/admin/orders`) sang trang tra cứu.

## 5. Kiểm tra trước khi giao lại

- `npm test` xanh (pytest + Vitest + Playwright).
- Mở `npm run dev`, bấm thử từng màn: không lỗi console.
- `npm run seed` vẫn đưa DB về 10 máy mẫu.
- Cập nhật mục "Extras đã làm" / "Phần chưa làm" trong `SUBMISSION.md`.

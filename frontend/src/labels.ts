// Every interface label lives here, so switching the UI language is a change to this one file.
import type { CategoryCode, GradeCode, StatusCode } from './types'

export const CATEGORY_LABELS: Record<CategoryCode, string> = {
  laptop: 'Laptop',
  'dien-thoai': 'Điện thoại',
  'may-tinh-bang': 'Máy tính bảng',
  'phu-kien': 'Phụ kiện',
}

export const GRADE_LABELS: Record<GradeCode, string> = {
  A: 'Như mới',
  B: 'Trầy nhẹ',
  C: 'Trầy rõ',
  Parts: 'Lấy linh kiện',
}

export const STATUS_LABELS: Record<StatusCode, string> = {
  new: 'Mới',
  shipping: 'Đang giao',
  completed: 'Hoàn tất',
  cancelled: 'Đã hủy',
}

export const CATEGORY_CODES = Object.keys(CATEGORY_LABELS) as CategoryCode[]
export const GRADE_CODES = Object.keys(GRADE_LABELS) as GradeCode[]

export const t = {
  store: 'Cửa hàng',
  admin: 'Quản trị',
  cart: 'Giỏ hàng',
  tagline: 'Máy cũ đã kiểm tra, ghi rõ tình trạng và pin.',
  homeTitle: 'Thiết bị đã qua kiểm tra',
  searchLabel: 'Tìm theo tên',
  searchPlaceholder: 'Ví dụ: MacBook, iPhone',
  categoryLabel: 'Danh mục',
  allCategories: 'Tất cả danh mục',
  gradeLabel: 'Hạng',
  allGrades: 'Tất cả hạng',
  grade: 'Hạng',
  battery: 'Pin',
  noBattery: 'Không dùng pin',
  soldOut: 'Hết hàng',
  noPhoto: 'Chưa có ảnh',
  resultCount: (n: number) => `${n} sản phẩm`,
  noResults: 'Không tìm thấy sản phẩm phù hợp.',
  loading: 'Đang tải…',
  loadError: 'Không tải được dữ liệu. Hãy thử tải lại trang.',
  notFoundTitle: 'Không tìm thấy trang',
  backToStore: 'Về cửa hàng',
  photoCredits: 'Ảnh thiết bị: Wikimedia Commons, xem nguồn và giấy phép',

  // Product page
  description: 'Mô tả',
  stock: 'Tồn kho',
  inStock: (n: number) => `Còn ${n} máy`,
  quantity: 'Số lượng',
  addToCart: 'Thêm vào giỏ',
  added: 'Đã thêm vào giỏ',
  gradeMeaning: 'Nghĩa của hạng',

  // Cart
  cartTitle: 'Giỏ hàng',
  cartEmpty: 'Giỏ hàng đang trống.',
  unitPrice: 'Đơn giá',
  lineTotal: 'Thành tiền',
  remove: 'Xóa',
  subtotal: 'Tạm tính',
  shipping: 'Phí vận chuyển',
  freeShipping: 'Miễn phí',
  total: 'Tổng cộng',
  checkout: 'Thanh toán',
  continueShopping: 'Tiếp tục mua',
  cartHasErrors: 'Vài sản phẩm vượt tồn kho hoặc đã hết. Hãy chỉnh lại giỏ.',

  // Checkout
  checkoutTitle: 'Thông tin đặt hàng',
  customerName: 'Họ và tên',
  customerPhone: 'Số điện thoại',
  customerEmail: 'Email',
  customerAddress: 'Địa chỉ',
  placeOrder: 'Đặt hàng',
  required: 'Bắt buộc nhập.',
  invalidPhone: 'Số điện thoại gồm 10 chữ số, bắt đầu bằng 0.',
  invalidEmail: 'Email không hợp lệ.',
  orderFailed: 'Không đặt được đơn. Hãy kiểm tra lại giỏ hàng.',
  orderSummary: 'Đơn hàng',

  // Confirmation
  confirmTitle: 'Đặt hàng thành công',
  orderCode: 'Mã đơn',
  confirmThanks: 'Cảm ơn bạn. Chúng tôi sẽ liên hệ để giao hàng.',

  // Admin
  adminProducts: 'Sản phẩm',
  adminOrders: 'Đơn hàng',
  newProduct: 'Thêm sản phẩm',
  editProduct: 'Sửa sản phẩm',
  save: 'Lưu',
  cancel: 'Hủy',
  name: 'Tên',
  price: 'Giá (VND)',
  image: 'Ảnh',
  noImage: 'Không có ảnh',
  edit: 'Sửa',
  orderCustomer: 'Khách hàng',
  orderStatus: 'Trạng thái',
  orderCreated: 'Ngày tạo',
  noOrders: 'Chưa có đơn hàng.',
  saved: 'Đã lưu.',
  saveFailed: 'Lưu không thành công. Hãy kiểm tra lại các trường.',
}

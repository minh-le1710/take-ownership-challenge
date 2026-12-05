// JSON shapes from the locked API contract (agentworks-docs/define/plans/execution-plan.md).

export type CategoryCode = 'laptop' | 'dien-thoai' | 'may-tinh-bang' | 'phu-kien'
export type GradeCode = 'A' | 'B' | 'C' | 'Parts'
export type StatusCode = 'new' | 'shipping' | 'completed' | 'cancelled'

export interface Product {
  id: string
  name: string
  category: CategoryCode
  grade: GradeCode
  battery: number | null
  price: number
  stock: number
  description: string
  image: string | null
  image_url: string | null
  sold_out: boolean
}

export interface Meta {
  categories: { slug: CategoryCode; name: string }[]
  grades: { code: GradeCode; name: string }[]
  statuses: StatusCode[]
  images: string[]
}

export interface ProductFilters {
  q?: string
  category?: CategoryCode
  grade?: GradeCode
}

export interface ProductInput {
  name: string
  category: CategoryCode
  grade: GradeCode
  battery: number | null
  price: number
  stock: number
  description: string
  image: string | null
}

export interface Customer {
  name: string
  phone: string
  email: string
  address: string
}

export interface CartLineInput {
  product_id: string
  quantity: number
}

export interface QuoteLine {
  product_id: string
  name: string | null
  image_url: string | null
  unit_price: number | null
  quantity: number
  line_total: number
  stock: number
  error: 'sold_out' | 'over_stock' | 'not_found' | null
}

export interface Quote {
  lines: QuoteLine[]
  subtotal: number
  shipping_fee: number
  total: number
  can_order: boolean
}

export interface OrderLine {
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
  line_total: number
}

export interface Order {
  code: string
  customer: Customer
  lines: OrderLine[]
  subtotal: number
  shipping_fee: number
  total: number
  status: StatusCode
  created_at: string
}

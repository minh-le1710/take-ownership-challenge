// Calls to the backend's JSON API. URLs are relative; Vite proxies /api and /images to the backend.
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  CartLineInput,
  Customer,
  Meta,
  Order,
  Overview,
  Product,
  ProductFilters,
  ProductInput,
  Quote,
  StatusCode,
} from './types'

export class ApiError extends Error {
  constructor(
    public status: number,
    public body: unknown,
  ) {
    super(`API error ${status}`)
  }
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new ApiError(res.status, await res.json().catch(() => null))
  return res.json() as Promise<T>
}

async function sendJson<T>(url: string, method: 'POST' | 'PUT' | 'PATCH', body: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new ApiError(res.status, await res.json().catch(() => null))
  return res.json() as Promise<T>
}

export function productsUrl(filters: ProductFilters = {}): string {
  const params = new URLSearchParams()
  const q = filters.q?.trim()
  if (q) params.set('q', q)
  if (filters.category) params.set('category', filters.category)
  if (filters.grade) params.set('grade', filters.grade)
  if (filters.sort) params.set('sort', filters.sort)
  if (filters.battery_min !== undefined) params.set('battery_min', String(filters.battery_min))
  if (filters.price_min !== undefined) params.set('price_min', String(filters.price_min))
  if (filters.price_max !== undefined) params.set('price_max', String(filters.price_max))
  if (filters.in_stock) params.set('in_stock', 'true')
  const query = params.toString()
  return query ? `/api/products?${query}` : '/api/products'
}

export function useProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () => getJson<Product[]>(productsUrl(filters)),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  })
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: ['product', id],
    queryFn: () => getJson<Product>(`/api/products/${encodeURIComponent(id)}`),
  })
}

export function useMeta() {
  return useQuery({
    queryKey: ['meta'],
    queryFn: () => getJson<Meta>('/api/meta'),
    staleTime: Infinity,
  })
}

export function useQuote(lines: CartLineInput[]) {
  return useQuery({
    queryKey: ['quote', lines],
    queryFn: () => sendJson<Quote>('/api/cart/quote', 'POST', { lines }),
    enabled: lines.length > 0,
    placeholderData: keepPreviousData,
  })
}

export function usePlaceOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: { customer: Customer; lines: CartLineInput[] }) =>
      sendJson<Order>('/api/orders', 'POST', body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] })
      qc.invalidateQueries({ queryKey: ['product'] })
      qc.invalidateQueries({ queryKey: ['admin-overview'] })
      qc.invalidateQueries({ queryKey: ['admin-orders'] })
    },
  })
}

export function useOrder(code: string) {
  return useQuery({
    queryKey: ['order', code],
    queryFn: () => getJson<Order>(`/api/orders/${encodeURIComponent(code)}`),
  })
}

export function useAdminOrders() {
  return useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => getJson<Order[]>('/api/admin/orders'),
  })
}

export function useSaveProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string | null; input: ProductInput }) =>
      id
        ? sendJson<Product>(`/api/admin/products/${id}`, 'PUT', input)
        : sendJson<Product>('/api/admin/products', 'POST', input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] })
      qc.invalidateQueries({ queryKey: ['product'] })
      qc.invalidateQueries({ queryKey: ['admin-overview'] })
    },
  })
}

async function sendDelete(url: string): Promise<void> {
  const res = await fetch(url, { method: 'DELETE', headers: { Accept: 'application/json' } })
  if (!res.ok) throw new ApiError(res.status, await res.json().catch(() => null))
}

// Admin: delete a product. 409 {"detail": {"code": "has_orders"}} when it is in an order.
export function useDeleteProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => sendDelete(`/api/admin/products/${encodeURIComponent(id)}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] })
      qc.invalidateQueries({ queryKey: ['product'] })
      qc.invalidateQueries({ queryKey: ['admin-overview'] })
    },
  })
}

// Admin: move an order to a new status. Cancelling restocks; completed and cancelled are final (409 invalid_transition).
export function useChangeOrderStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ code, status }: { code: string; status: StatusCode }) =>
      sendJson<Order>(`/api/admin/orders/${encodeURIComponent(code)}`, 'PATCH', { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] })
      qc.invalidateQueries({ queryKey: ['admin-overview'] })
      qc.invalidateQueries({ queryKey: ['order'] })
      qc.invalidateQueries({ queryKey: ['order-lookup'] })
      qc.invalidateQueries({ queryKey: ['products'] })
      qc.invalidateQueries({ queryKey: ['product'] })
    },
  })
}

// Customer: orders placed with this phone number, newest first. Phone must be 10 digits starting with 0 (else 422).
export function useOrderLookup(phone: string) {
  return useQuery({
    queryKey: ['order-lookup', phone],
    queryFn: () => getJson<Order[]>(`/api/orders/lookup?phone=${encodeURIComponent(phone)}`),
    enabled: /^0\d{9}$/.test(phone),
  })
}

// Admin dashboard numbers: on sale, sold out, total stock, new orders, revenue (non-cancelled), low stock.
export function useAdminOverview() {
  return useQuery({
    queryKey: ['admin-overview'],
    queryFn: () => getJson<Overview>('/api/admin/overview'),
  })
}

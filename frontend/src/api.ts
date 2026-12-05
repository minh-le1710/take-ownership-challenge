// Calls to the backend's JSON API. URLs are relative; Vite proxies /api and /images to the backend.
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  CartLineInput,
  Customer,
  Meta,
  Order,
  Product,
  ProductFilters,
  ProductInput,
  Quote,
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

async function sendJson<T>(url: string, method: 'POST' | 'PUT', body: unknown): Promise<T> {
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
    },
  })
}

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, test, vi } from 'vitest'
import AdminProducts from '../src/pages/AdminProducts'
import type { Overview, Product } from '../src/types'

const products: Product[] = [
  {
    id: 'd01', name: 'MacBook Air M1', category: 'laptop', grade: 'A', battery: 92, price: 14900000,
    stock: 4, description: '', image: null, image_url: null, sold_out: false,
  },
  {
    id: 'd03', name: 'Dell XPS 13', category: 'laptop', grade: 'C', battery: 78, price: 7500000,
    stock: 2, description: '', image: null, image_url: null, sold_out: false,
  },
]

const overview: Overview = {
  on_sale: 7, sold_out: 1, total_stock: 42, new_orders: 3, revenue: 22400000, order_count: 5,
  low_stock_count: 1, low_stock: [products[1]],
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

function renderPage(deleteResponse: () => Response) {
  const fetchMock = vi.fn(async (input: string, init?: RequestInit) => {
    if (init?.method === 'DELETE') return deleteResponse()
    if (input.startsWith('/api/meta')) return json({ categories: [], grades: [], statuses: [], images: [] })
    if (input.startsWith('/api/admin/overview')) return json(overview)
    if (input.startsWith('/api/admin/orders')) return json([])
    return json(products)
  })
  vi.stubGlobal('fetch', fetchMock)
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <AdminProducts />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return fetchMock
}

test('KPI tiles show the server overview numbers', async () => {
  renderPage(() => new Response(null, { status: 204 }))
  await waitFor(() => expect(screen.getByTestId('admin-kpi-on-sale').textContent).toBe('7'))
  expect(screen.getByTestId('admin-kpi-revenue').textContent).toBe('22.400.000 ₫')
  expect(screen.getByTestId('admin-kpi-stock').textContent).toBe('42')
  expect(screen.getByTestId('admin-kpi-new-orders').textContent).toBe('3')
  expect(screen.getByText('trên 5 đơn')).toBeDefined()
})

test('delete asks inline, then sends DELETE for that product', async () => {
  const fetchMock = renderPage(() => new Response(null, { status: 204 }))
  const rows = await screen.findAllByTestId('admin-product-row')
  const dell = rows.find((r) => r.getAttribute('data-product-id') === 'd03')!
  fireEvent.click(within(dell).getByRole('button', { name: 'Xóa Dell XPS 13' }))
  fireEvent.click(within(dell).getByTestId('admin-delete-confirm'))
  await waitFor(() =>
    expect(fetchMock.mock.calls.some(([url, init]) => url === '/api/admin/products/d03' && init?.method === 'DELETE')).toBe(true),
  )
  expect(screen.queryByTestId('admin-delete-error')).toBeNull()
})

test('a 409 has_orders answer shows the cannot-delete message', async () => {
  renderPage(() => json({ detail: { code: 'has_orders', product_id: 'd03' } }, 409))
  const rows = await screen.findAllByTestId('admin-product-row')
  const dell = rows.find((r) => r.getAttribute('data-product-id') === 'd03')!
  fireEvent.click(within(dell).getByTestId('admin-delete-product'))
  fireEvent.click(within(dell).getByTestId('admin-delete-confirm'))
  const error = await screen.findByTestId('admin-delete-error')
  expect(error.textContent).toContain('Không xóa được: sản phẩm đã có trong đơn hàng.')
})

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, test, vi } from 'vitest'
import AdminOrders from '../src/pages/AdminOrders'
import type { Order, StatusCode } from '../src/types'

function makeOrder(code: string, status: StatusCode): Order {
  return {
    code,
    customer: { name: 'Nguyễn Văn A', phone: '0901234567', email: 'a@example.com', address: '1 Lê Lợi, Q1' },
    lines: [{ product_id: 'd01', product_name: 'MacBook Air M1', quantity: 1, unit_price: 14900000, line_total: 14900000 }],
    subtotal: 14900000,
    shipping_fee: 0,
    total: 14900000,
    status,
    created_at: '2026-12-01T10:00:00Z',
  } as Order
}

function renderOrders(orders: Order[]) {
  const fetchMock = vi.fn(async (input: string, init?: RequestInit) => {
    if (init?.method === 'PATCH') {
      const { status } = JSON.parse(String(init.body)) as { status: StatusCode }
      return new Response(JSON.stringify({ ...orders[0], status }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    }
    return new Response(JSON.stringify(orders), { status: 200, headers: { 'Content-Type': 'application/json' } })
  })
  vi.stubGlobal('fetch', fetchMock)
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/admin/orders']}>
        <AdminOrders />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return fetchMock
}

afterEach(() => {
  vi.unstubAllGlobals()
})

test('cancelling a new order asks inline and sends PATCH with status cancelled', async () => {
  const fetchMock = renderOrders([makeOrder('TO-000001', 'new')])
  const row = await screen.findByTestId('admin-order-row')
  expect(row.textContent).toContain('TO-000001')
  expect(row.textContent).toContain('Nguyễn Văn A')
  expect(row.textContent).toContain('14.900.000 ₫')
  expect(within(row).getByTestId('admin-order-status').textContent).toBe('Mới')
  expect(within(row).getByTestId('admin-order-ship')).toBeDefined()

  fireEvent.click(within(row).getByTestId('admin-order-cancel'))
  fireEvent.click(within(row).getByTestId('admin-order-cancel-confirm'))

  await waitFor(() => {
    const patch = fetchMock.mock.calls.find((c) => c[1]?.method === 'PATCH')
    expect(patch).toBeDefined()
    expect(patch![0]).toBe('/api/admin/orders/TO-000001')
    expect(JSON.parse(String(patch![1]!.body))).toEqual({ status: 'cancelled' })
  })
})

test('a completed order shows no action buttons', async () => {
  renderOrders([makeOrder('TO-000002', 'completed')])
  const row = await screen.findByTestId('admin-order-row')
  expect(within(row).getByTestId('admin-order-status').textContent).toBe('Hoàn tất')
  expect(within(row).queryByTestId('admin-order-ship')).toBeNull()
  expect(within(row).queryByTestId('admin-order-complete')).toBeNull()
  expect(within(row).queryByTestId('admin-order-cancel')).toBeNull()
  expect(row.textContent).toContain('Đã chốt')
})

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, expect, test, vi } from 'vitest'
import OrderLookup from '../src/pages/OrderLookup'
import type { Order } from '../src/types'

const order: Order = {
  code: 'DH-20261205-0001',
  customer: { name: 'Nguyễn Văn A', phone: '0901234567', email: 'a@example.com', address: '1 Lê Lợi, Q1' },
  lines: [{ product_id: 'd01', product_name: 'MacBook Air M1', quantity: 1, unit_price: 14900000, line_total: 14900000 }],
  subtotal: 14900000,
  shipping_fee: 0,
  total: 14900000,
  status: 'new',
  created_at: '2026-12-05T08:00:00Z',
}

function renderLookup(url: string) {
  const fetchMock = vi.fn(async (_input: string) =>
    new Response(JSON.stringify([order]), { status: 200, headers: { 'Content-Type': 'application/json' } }),
  )
  vi.stubGlobal('fetch', fetchMock)
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <Routes>
          <Route path="/orders/lookup" element={<OrderLookup />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return fetchMock
}

afterEach(() => {
  vi.unstubAllGlobals()
})

test('looks up orders for the phone in the URL and lists them', async () => {
  const fetchMock = renderLookup('/orders/lookup?phone=0901234567')
  const card = await screen.findByTestId('lookup-order')
  expect(fetchMock).toHaveBeenCalledWith('/api/orders/lookup?phone=0901234567', expect.anything())
  expect(within(card).getByText(order.code)).toBeTruthy()
  expect(screen.getByTestId('lookup-count').textContent).toBe('1 đơn hàng')
  expect((screen.getByTestId('lookup-phone') as HTMLInputElement).value).toBe('0901234567')
})

test('rejects an invalid phone without sending a lookup request', () => {
  const fetchMock = renderLookup('/orders/lookup')
  fireEvent.change(screen.getByTestId('lookup-phone'), { target: { value: '123' } })
  fireEvent.click(screen.getByTestId('lookup-submit'))
  expect(screen.getByTestId('lookup-phone-error').textContent).toBe('Số điện thoại gồm 10 số, bắt đầu bằng 0.')
  expect(fetchMock).not.toHaveBeenCalled()
  expect(screen.queryByTestId('lookup-order')).toBeNull()
})

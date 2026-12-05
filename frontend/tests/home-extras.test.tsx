import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, test, vi } from 'vitest'
import Home from '../src/pages/Home'
import type { Product } from '../src/types'

const products: Product[] = [
  {
    id: 'd01', name: 'MacBook Air M1', category: 'laptop', grade: 'A', battery: 92, price: 14900000,
    stock: 4, description: '', image: 'images/macbook-air-m1.jpg', image_url: '/images/macbook-air-m1.jpg', sold_out: false,
  },
]

function renderHome(url = '/') {
  const fetchMock = vi.fn(async (input: string) => {
    const body = input.startsWith('/api/meta')
      ? { categories: [{ slug: 'laptop', name: 'Laptop' }], grades: [{ code: 'A', name: 'Như mới' }], statuses: [], images: [] }
      : products
    return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } })
  })
  vi.stubGlobal('fetch', fetchMock)
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <Home />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return fetchMock
}

const productUrls = (fetchMock: ReturnType<typeof renderHome>) =>
  fetchMock.mock.calls.map((c) => c[0] as string).filter((u) => u.startsWith('/api/products'))

test('sends sort, battery, price and stock filters from the URL to the API', async () => {
  const fetchMock = renderHome('/?sort=price_desc&battery_min=80&price_max=5000000&in_stock=true&sort=bogus')
  await screen.findAllByTestId('product-card')
  expect(productUrls(fetchMock)).toContain('/api/products?sort=price_desc&battery_min=80&price_max=5000000&in_stock=true')

  expect((screen.getByTestId('home-sort-select') as HTMLSelectElement).value).toBe('price_desc')
  expect((screen.getByRole('radio', { name: 'Từ 80% trở lên' }) as HTMLInputElement).checked).toBe(true)
  expect((screen.getByRole('radio', { name: '2 – 5 triệu' }) as HTMLInputElement).checked).toBe(false)
  expect((screen.getByTestId('home-in-stock') as HTMLInputElement).checked).toBe(true)
  expect((screen.getByTestId('home-price-max') as HTMLInputElement).value).toBe('5000000')

  // Chips for the active filters; sort has no chip.
  expect(screen.getByText(/Pin từ 80%/)).toBeDefined()
  expect(screen.getByText(/Đến 5\.000\.000 ₫/)).toBeDefined()
  expect(screen.getByText(/Còn hàng/)).toBeDefined()
})

test('drops an unknown sort and non-numeric values, clamps out-of-range numbers', async () => {
  const fetchMock = renderHome('/?sort=bogus&battery_min=150&price_min=abc&price_max=-5&in_stock=yes')
  await screen.findAllByTestId('product-card')
  expect(productUrls(fetchMock)).toContain('/api/products?battery_min=100&price_max=0')
  expect(productUrls(fetchMock).some((u) => u.includes('sort=') || u.includes('in_stock') || u.includes('price_min'))).toBe(false)
  expect((screen.getByTestId('home-sort-select') as HTMLSelectElement).value).toBe('')
})

test('ignores a reversed price range from the URL instead of sending it', async () => {
  const fetchMock = renderHome('/?price_min=9000000&price_max=1000000')
  await screen.findAllByTestId('product-card')
  expect(productUrls(fetchMock).some((u) => u.includes('price_'))).toBe(false)
})

test('changing the sort select refetches with the sort param', async () => {
  const fetchMock = renderHome('/?q=mac')
  await screen.findAllByTestId('product-card')
  fireEvent.change(screen.getByTestId('home-sort-select'), { target: { value: 'battery_desc' } })
  await waitFor(() => expect(productUrls(fetchMock)).toContain('/api/products?q=mac&sort=battery_desc'))
})

test('price form refuses min > max and applies a valid range', async () => {
  const fetchMock = renderHome('/')
  await screen.findAllByTestId('product-card')

  fireEvent.change(screen.getByTestId('home-price-min'), { target: { value: '8000000' } })
  fireEvent.change(screen.getByTestId('home-price-max'), { target: { value: '3000000' } })
  fireEvent.click(screen.getByTestId('home-price-apply'))
  expect((await screen.findByRole('alert')).textContent).toBe('Giá từ phải nhỏ hơn giá đến')
  expect(productUrls(fetchMock).some((u) => u.includes('price_'))).toBe(false)

  fireEvent.change(screen.getByTestId('home-price-min'), { target: { value: '3000000' } })
  fireEvent.change(screen.getByTestId('home-price-max'), { target: { value: '' } })
  fireEvent.click(screen.getByTestId('home-price-apply'))
  await waitFor(() => expect(productUrls(fetchMock)).toContain('/api/products?price_min=3000000'))
})

test('battery radio and in-stock checkbox write the URL filters', async () => {
  const fetchMock = renderHome('/')
  await screen.findAllByTestId('product-card')
  fireEvent.click(screen.getByRole('radio', { name: 'Từ 90% trở lên' }))
  await waitFor(() => expect(productUrls(fetchMock)).toContain('/api/products?battery_min=90'))
  fireEvent.click(screen.getByTestId('home-in-stock'))
  await waitFor(() => expect(productUrls(fetchMock)).toContain('/api/products?battery_min=90&in_stock=true'))
})

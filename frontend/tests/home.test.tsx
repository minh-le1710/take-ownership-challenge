import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, test, vi } from 'vitest'
import Home from '../src/pages/Home'
import type { Product } from '../src/types'

const products: Product[] = [
  {
    id: 'd01', name: 'MacBook Air M1', category: 'laptop', grade: 'A', battery: 92, price: 14900000,
    stock: 4, description: '', image: 'images/macbook-air-m1.jpg', image_url: '/images/macbook-air-m1.jpg', sold_out: false,
  },
  {
    id: 'd03', name: 'Dell XPS 13', category: 'laptop', grade: 'C', battery: 78, price: 7500000,
    stock: 0, description: '', image: null, image_url: null, sold_out: true,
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

test('shows each product with price, grade, battery number and sold-out state', async () => {
  renderHome()
  const cards = await screen.findAllByTestId('product-card')
  expect(cards).toHaveLength(2)

  const mac = within(cards[0])
  expect(mac.getByTestId('product-card-name').textContent).toBe('MacBook Air M1')
  expect(mac.getByTestId('product-card-price').textContent).toBe('14.900.000 ₫')
  expect(mac.getByTestId('product-card-battery').textContent).toContain('92%')
  expect(mac.getByTestId('product-card-grade').textContent).toContain('A')
  expect(mac.queryByTestId('product-card-sold-out')).toBeNull()

  const dell = within(cards[1])
  expect(dell.getByTestId('product-card-sold-out').textContent).toBe('Hết hàng')
  expect(dell.getByText('Chưa có ảnh')).toBeDefined()
  expect(screen.getByTestId('home-result-count').textContent).toBe('2 sản phẩm')
})

test('sends the filters from the URL to the API and ignores unknown values', async () => {
  const fetchMock = renderHome('/?q=mac&category=laptop&grade=X')
  await screen.findAllByTestId('product-card')
  const urls = fetchMock.mock.calls.map((c) => c[0])
  expect(urls).toContain('/api/products?q=mac&category=laptop')
  expect((screen.getByTestId('home-search-input') as HTMLInputElement).value).toBe('mac')
})

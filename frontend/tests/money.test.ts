import { expect, test } from 'vitest'
import { productsUrl } from '../src/api'
import { formatVnd } from '../src/money'

test('formats VND with dot thousands and the dong sign', () => {
  expect(formatVnd(190000)).toBe('190.000 ₫')
  expect(formatVnd(14900000)).toBe('14.900.000 ₫')
  expect(formatVnd(30000)).toBe('30.000 ₫')
  expect(formatVnd(0)).toBe('0 ₫')
})

test('builds the product list URL from the filters', () => {
  expect(productsUrl()).toBe('/api/products')
  expect(productsUrl({ q: '  ' })).toBe('/api/products')
  expect(productsUrl({ q: 'thế hệ', category: 'phu-kien', grade: 'B' })).toBe(
    '/api/products?q=th%E1%BA%BF+h%E1%BB%87&category=phu-kien&grade=B',
  )
})

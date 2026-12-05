import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { CartProvider, useCart } from '../src/cart'

beforeEach(() => localStorage.clear())
afterEach(() => localStorage.clear())

function setup() {
  return renderHook(() => useCart(), { wrapper: CartProvider })
}

test('count sums every unit, not the number of lines', () => {
  const { result } = setup()
  act(() => result.current.add('d01', 2))
  act(() => result.current.add('d09', 3))
  expect(result.current.count).toBe(5)
  expect(result.current.lines).toHaveLength(2)
})

test('adding the same product merges into one line', () => {
  const { result } = setup()
  act(() => result.current.add('d01', 1))
  act(() => result.current.add('d01', 2))
  expect(result.current.lines).toEqual([{ product_id: 'd01', quantity: 3 }])
})

test('setQuantity to zero removes the line', () => {
  const { result } = setup()
  act(() => result.current.add('d01', 2))
  act(() => result.current.setQuantity('d01', 0))
  expect(result.current.lines).toHaveLength(0)
})

test('the cart survives a reload via localStorage', () => {
  const first = setup()
  act(() => first.result.current.add('d05', 2))
  first.unmount()
  const second = setup()
  expect(second.result.current.count).toBe(2)
})

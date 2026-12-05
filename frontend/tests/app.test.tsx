import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import App from '../src/App'

test('renders the shop name in the header', () => {
  render(<App />)
  expect(screen.getByText('Take Ownership')).toBeDefined()
})

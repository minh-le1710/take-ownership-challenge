import { expect, test } from '@playwright/test'

// Home page check. place-order.spec.ts is added in Implementation step 13.
test('the home page shows the 10 sample devices and the filters work', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))

  await page.goto('/')
  await expect(page.getByTestId('header-brand-link')).toHaveText('Take Ownership')

  const cards = page.getByTestId('product-card')
  await expect(cards).toHaveCount(10)

  const mac = cards.filter({ hasText: 'MacBook Air M1' })
  await expect(mac.getByTestId('product-card-price')).toHaveText('14.900.000 ₫')
  await expect(mac.getByTestId('product-card-battery')).toContainText('92%')
  await expect(mac.getByTestId('product-card-grade')).toContainText('A')
  await expect(mac.locator('img')).toHaveJSProperty('complete', true)
  expect(await mac.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)

  await expect(page.getByTestId('product-card-sold-out')).toHaveCount(2)

  await page.getByTestId('home-search-input').fill('THẾ HỆ')
  await expect(cards).toHaveCount(2)
  await page.getByTestId('home-search-input').fill('')
  await expect(cards).toHaveCount(10)

  await page.getByTestId('home-category-select').selectOption('dien-thoai')
  await expect(cards).toHaveCount(3)
  await page.getByTestId('home-grade-select').selectOption('Parts')
  await expect(cards).toHaveCount(1)
  await expect(cards.first()).toContainText('Fairphone 4')

  expect(errors).toEqual([])
})

import { expect, test } from '@playwright/test'

// Scaffold check. Replaced by place-order.spec.ts in Implementation step 13.
test('the app starts and the API serves the 10 seed products through the frontend', async ({ page, request }) => {
  await page.goto('/')
  await expect(page.getByText('Take Ownership')).toBeVisible()

  const res = await request.get('/api/products')
  expect(res.ok()).toBe(true)
  expect(await res.json()).toHaveLength(10)

  const photo = await request.get('/images/pixel-6.jpg')
  expect(photo.headers()['content-type']).toBe('image/jpeg')
})

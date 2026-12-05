import { expect, test } from '@playwright/test'

// End-to-end: browse, add to cart, change quantity, place an order, see the code,
// then confirm stock went down and the order shows in admin. No console errors allowed.
test('a customer buys end to end and the order reaches admin', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))

  // The USB-C charger (d09): price 190.000, stock 30.
  await page.goto('/products/d09')
  await expect(page.getByTestId('product-detail-name')).toHaveText('Sạc USB-C 20 W')
  await expect(page.getByTestId('product-detail-stock')).toContainText('30')

  await page.getByTestId('product-detail-quantity').fill('2')
  await page.getByTestId('product-detail-add').click()

  // Lands on the cart with 2 units and a shipping fee (subtotal 380.000 < 500.000).
  await expect(page).toHaveURL(/\/cart$/)
  await expect(page.getByTestId('header-cart-count')).toHaveText('2')
  await expect(page.getByTestId('cart-subtotal')).toHaveText('380.000 ₫')
  await expect(page.getByTestId('cart-shipping')).toHaveText('30.000 ₫')
  await expect(page.getByTestId('cart-total')).toHaveText('410.000 ₫')

  // Change quantity to 3 in the cart; totals and the header count follow.
  await page.getByTestId('cart-row-quantity').fill('3')
  await expect(page.getByTestId('header-cart-count')).toHaveText('3')
  await expect(page.getByTestId('cart-subtotal')).toHaveText('570.000 ₫')
  await expect(page.getByTestId('cart-shipping')).toHaveText('Miễn phí')
  await expect(page.getByTestId('cart-total')).toHaveText('570.000 ₫')

  await page.getByTestId('cart-checkout').click()

  // Empty form is refused: no order created, we stay on checkout.
  await expect(page).toHaveURL(/\/checkout$/)
  await page.getByTestId('checkout-submit').click()
  await expect(page.getByTestId('checkout-name-error')).toBeVisible()
  await expect(page).toHaveURL(/\/checkout$/)

  // Fill the four required fields and place the order.
  await page.getByTestId('checkout-name').fill('Nguyễn Văn A')
  await page.getByTestId('checkout-phone').fill('0901234567')
  await page.getByTestId('checkout-email').fill('a@example.com')
  await page.getByTestId('checkout-address').fill('12 Lê Lợi, Quận 1')
  await page.getByTestId('checkout-submit').click()

  // Confirmation shows the order code and total.
  await expect(page).toHaveURL(/\/confirmation\//)
  await expect(page.getByTestId('confirmation-code')).toHaveText('TO-000001')
  await expect(page.getByTestId('confirmation-total')).toHaveText('570.000 ₫')

  // The cart is cleared after ordering.
  await expect(page.getByTestId('header-cart-count')).toHaveText('0')

  // Stock dropped from 30 to 27.
  await page.goto('/products/d09')
  await expect(page.getByTestId('product-detail-stock')).toContainText('27')

  // The order shows in admin, newest first.
  await page.goto('/admin/orders')
  const rows = page.getByTestId('admin-order-row')
  await expect(rows).toHaveCount(1)
  await expect(rows.first()).toContainText('TO-000001')
  await expect(rows.first()).toContainText('Nguyễn Văn A')
  await expect(rows.first()).toContainText('570.000 ₫')

  expect(errors).toEqual([])
})

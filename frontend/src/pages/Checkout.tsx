import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { usePlaceOrder, useQuote } from '../api'
import Money from '../components/Money'
import { useCart } from '../cart'
import { t } from '../labels'
import type { Customer } from '../types'

const PHONE_RE = /^0\d{9}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Checkout() {
  const { lines, clear } = useCart()
  const navigate = useNavigate()
  const quote = useQuote(lines)
  const placeOrder = usePlaceOrder()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Customer>({ defaultValues: { name: '', phone: '', email: '', address: '' } })

  if (lines.length === 0 && !placeOrder.isSuccess) return <Navigate to="/cart" replace />

  async function onSubmit(customer: Customer) {
    const order = await placeOrder.mutateAsync({ customer, lines })
    clear()
    navigate(`/confirmation/${order.code}`, { replace: true })
  }

  const data = quote.data

  return (
    <section className="checkout">
      <h1>{t.checkoutTitle}</h1>
      <div className="checkout-grid">
        <form className="panel checkout-form" onSubmit={handleSubmit(onSubmit)} noValidate data-testid="checkout-form">
          <label className="field">
            <span>{t.customerName}</span>
            <input {...register('name', { validate: (v) => v.trim().length > 0 || t.required })} data-testid="checkout-name" />
            {errors.name && <span className="error-text" data-testid="checkout-name-error">{errors.name.message}</span>}
          </label>

          <label className="field">
            <span>{t.customerPhone}</span>
            <input
              {...register('phone', {
                validate: (v) => (v.trim().length === 0 ? t.required : PHONE_RE.test(v.trim()) || t.invalidPhone),
              })}
              data-testid="checkout-phone"
            />
            {errors.phone && <span className="error-text" data-testid="checkout-phone-error">{errors.phone.message}</span>}
          </label>

          <label className="field">
            <span>{t.customerEmail}</span>
            <input
              {...register('email', {
                validate: (v) => (v.trim().length === 0 ? t.required : EMAIL_RE.test(v.trim()) || t.invalidEmail),
              })}
              data-testid="checkout-email"
            />
            {errors.email && <span className="error-text" data-testid="checkout-email-error">{errors.email.message}</span>}
          </label>

          <label className="field">
            <span>{t.customerAddress}</span>
            <input {...register('address', { validate: (v) => v.trim().length > 0 || t.required })} data-testid="checkout-address" />
            {errors.address && <span className="error-text" data-testid="checkout-address-error">{errors.address.message}</span>}
          </label>

          {placeOrder.isError && <p className="error-text" data-testid="checkout-error">{t.orderFailed}</p>}

          <div className="cart-actions">
            <Link to="/cart" className="button">
              {t.cart}
            </Link>
            <button type="submit" className="button button-primary" disabled={placeOrder.isPending} data-testid="checkout-submit">
              {t.placeOrder}
            </button>
          </div>
        </form>

        <aside className="panel checkout-summary" data-testid="checkout-summary">
          <h2>{t.orderSummary}</h2>
          {(data?.lines ?? []).map((line) => (
            <div className="summary-row" key={line.product_id}>
              <span>
                {line.name} × {line.quantity}
              </span>
              <Money value={line.line_total} />
            </div>
          ))}
          <div className="summary-row">
            <span>{t.subtotal}</span>
            <Money value={data?.subtotal ?? 0} />
          </div>
          <div className="summary-row">
            <span>{t.shipping}</span>
            {data && data.shipping_fee === 0 ? <span className="free-shipping">{t.freeShipping}</span> : <Money value={data?.shipping_fee ?? 0} />}
          </div>
          <div className="summary-row summary-total">
            <span>{t.total}</span>
            <Money value={data?.total ?? 0} testId="checkout-total" />
          </div>
        </aside>
      </div>
    </section>
  )
}

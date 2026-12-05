import type { SVGProps } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { usePlaceOrder, useProducts, useQuote } from '../api'
import BatteryBar from '../components/BatteryBar'
import GradeBadge from '../components/GradeBadge'
import Money from '../components/Money'
import { useCart } from '../cart'
import { t } from '../labels'
import type { Customer, Product, QuoteLine } from '../types'
import './Checkout.css'

const PHONE_RE = /^0\d{9}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const FORM_ID = 'checkout-form'

function svgBase(props: SVGProps<SVGSVGElement>) {
  return {
    width: '1em',
    height: '1em',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    focusable: false,
    ...props,
  }
}

function LockIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase(props)}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  )
}

function AlertIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5" />
      <path d="M12 16.5h.01" />
    </svg>
  )
}

function CashIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase(props)}>
      <rect x="2.5" y="6" width="19" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.75" />
      <path d="M6 9.5v5" />
      <path d="M18 9.5v5" />
    </svg>
  )
}

function CardIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase(props)}>
      <rect x="2.5" y="5" width="19" height="14" rx="2" />
      <path d="M2.5 10h19" />
      <path d="M6.5 15h4" />
    </svg>
  )
}

function TruckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase(props)}>
      <path d="M3 7h11v9H3z" />
      <path d="M14 10h4l3 3v3h-7" />
      <circle cx="7" cy="17.5" r="1.75" />
      <circle cx="17" cy="17.5" r="1.75" />
    </svg>
  )
}

function CheckCircleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.5 2.75 2.75L16.5 9.5" />
    </svg>
  )
}

function ShieldIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase(props)}>
      <path d="M12 3 4.5 6v5.5c0 4.5 3.2 8 7.5 9.5 4.3-1.5 7.5-5 7.5-9.5V6z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}

function ReturnIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase(props)}>
      <path d="M3 12a9 9 0 0 1 15.5-6.2L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-15.5 6.2L3 16" />
      <path d="M3 21v-5h5" />
    </svg>
  )
}

function ClipboardIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase(props)}>
      <path d="M9 4h6v3H9z" />
      <path d="M15 5.5h2.5v15h-11v-15H9" />
      <path d="m9.5 13 2 2 3.5-3.5" />
    </svg>
  )
}

const COMMITMENTS = [
  { icon: ShieldIcon, title: 'Bảo hành 12 tháng', text: 'Cho mọi máy và phụ kiện' },
  { icon: ReturnIcon, title: 'Đổi trả 7 ngày', text: 'Nếu máy không đúng mô tả' },
  { icon: ClipboardIcon, title: 'Kiểm định 30 điểm', text: 'Pin, màn hình, cảm biến, cổng sạc' },
]

function lineErrorText(line: QuoteLine): string | null {
  if (line.error === 'sold_out') return t.soldOut
  if (line.error === 'over_stock') return `Chỉ còn ${line.stock} máy`
  if (line.error === 'not_found') return 'Sản phẩm không còn'
  return null
}

function StepHead({ n, id, title, active, aside }: { n: number; id: string; title: string; active?: boolean; aside?: string }) {
  return (
    <div className="co-step-head">
      <span className={active ? 'co-step-num is-active' : 'co-step-num'} aria-hidden="true">
        {n}
      </span>
      <h2 id={id} className="co-step-title">
        {title}
      </h2>
      {aside && <span className="co-step-aside">{aside}</span>}
    </div>
  )
}

export default function Checkout() {
  const { lines, count, clear } = useCart()
  const navigate = useNavigate()
  const quote = useQuote(lines)
  const products = useProducts({})
  const placeOrder = usePlaceOrder()
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<Customer>({ defaultValues: { name: '', phone: '', email: '', address: '' } })

  const shipName = watch('name')
  const shipAddress = watch('address')

  if (lines.length === 0 && !placeOrder.isSuccess) return <Navigate to="/cart" replace />

  async function onSubmit(customer: Customer) {
    const order = await placeOrder.mutateAsync({ customer, lines })
    clear()
    navigate(`/confirmation/${order.code}`, { replace: true })
  }

  const data = quote.data
  const byId = new Map<string, Product>((products.data ?? []).map((p) => [p.id, p]))
  const isFree = data !== undefined && data.shipping_fee === 0
  const shipTo = [shipName.trim(), shipAddress.trim()].filter(Boolean).join(', ')

  const inputClass = (invalid: boolean) => (invalid ? 'input co-input is-invalid' : 'input co-input')

  return (
    <div className="co-page container">
      <div className="co-title-row">
        <h1 className="co-title">
          Thanh toán (
          <Link to="/cart" className="co-title-link">
            {count} sản phẩm
          </Link>
          )
        </h1>
        <span className="co-secure">
          <LockIcon className="co-secure-icon" />
          Thanh toán an toàn
        </span>
      </div>

      <div className="co-layout">
        <div className="co-steps">
          {/* Step 1: shipping address (the real form) */}
          <section className="co-card co-step" aria-labelledby="co-step1">
            <StepHead n={1} id="co-step1" title="Địa chỉ giao hàng" active aside="Các ô có dấu * là bắt buộc" />

            <form id={FORM_ID} className="co-form" onSubmit={handleSubmit(onSubmit)} noValidate data-testid="checkout-form">
              <div className="co-field">
                <label htmlFor="co-name" className="co-label">
                  {t.customerName} *
                </label>
                <input
                  id="co-name"
                  type="text"
                  autoComplete="name"
                  className={inputClass(!!errors.name)}
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={errors.name ? 'co-name-error' : undefined}
                  {...register('name', { validate: (v) => v.trim().length > 0 || t.required })}
                  data-testid="checkout-name"
                />
                {errors.name && (
                  <span id="co-name-error" className="co-error" data-testid="checkout-name-error">
                    <AlertIcon className="co-error-icon" />
                    {errors.name.message}
                  </span>
                )}
              </div>

              <div className="co-field">
                <label htmlFor="co-phone" className="co-label">
                  {t.customerPhone} *
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  autoComplete="tel"
                  className={`${inputClass(!!errors.phone)} num`}
                  aria-invalid={errors.phone ? true : undefined}
                  aria-describedby={errors.phone ? 'co-phone-error co-phone-hint' : 'co-phone-hint'}
                  {...register('phone', {
                    validate: (v) => (v.trim().length === 0 ? t.required : PHONE_RE.test(v.trim()) || t.invalidPhone),
                  })}
                  data-testid="checkout-phone"
                />
                <span id="co-phone-hint" className="co-hint">
                  10 số, bắt đầu bằng 0
                </span>
                {errors.phone && (
                  <span id="co-phone-error" className="co-error" data-testid="checkout-phone-error">
                    <AlertIcon className="co-error-icon" />
                    {errors.phone.message}
                  </span>
                )}
              </div>

              <div className="co-field">
                <label htmlFor="co-email" className="co-label">
                  {t.customerEmail} *
                </label>
                <input
                  id="co-email"
                  type="email"
                  autoComplete="email"
                  className={inputClass(!!errors.email)}
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={errors.email ? 'co-email-error co-email-hint' : 'co-email-hint'}
                  {...register('email', {
                    validate: (v) => (v.trim().length === 0 ? t.required : EMAIL_RE.test(v.trim()) || t.invalidEmail),
                  })}
                  data-testid="checkout-email"
                />
                <span id="co-email-hint" className="co-hint">
                  Gửi xác nhận đơn hàng và mã đơn
                </span>
                {errors.email && (
                  <span id="co-email-error" className="co-error" data-testid="checkout-email-error">
                    <AlertIcon className="co-error-icon" />
                    {errors.email.message}
                  </span>
                )}
              </div>

              <div className="co-field co-field-full">
                <label htmlFor="co-address" className="co-label">
                  {t.customerAddress} *
                </label>
                <input
                  id="co-address"
                  type="text"
                  autoComplete="street-address"
                  className={inputClass(!!errors.address)}
                  aria-invalid={errors.address ? true : undefined}
                  aria-describedby={errors.address ? 'co-address-error co-address-hint' : 'co-address-hint'}
                  {...register('address', { validate: (v) => v.trim().length > 0 || t.required })}
                  data-testid="checkout-address"
                />
                <span id="co-address-hint" className="co-hint">
                  Số nhà, ngõ, đường, quận / huyện, tỉnh / thành phố
                </span>
                {errors.address && (
                  <span id="co-address-error" className="co-error" data-testid="checkout-address-error">
                    <AlertIcon className="co-error-icon" />
                    {errors.address.message}
                  </span>
                )}
              </div>
            </form>
          </section>

          {/* Step 2: payment method */}
          <section className="co-card co-step" aria-labelledby="co-step2">
            <StepHead n={2} id="co-step2" title="Phương thức thanh toán" />
            <div className="co-pay" role="radiogroup" aria-labelledby="co-step2">
              <label className="co-pay-option is-selected">
                <input type="radio" name="co-pay" value="cod" defaultChecked className="co-radio" />
                <span className="co-pay-icon">
                  <CashIcon />
                </span>
                <span className="co-pay-text">
                  <span className="co-pay-name">Thanh toán khi nhận hàng (COD)</span>
                  <span className="co-pay-desc">Trả tiền mặt hoặc chuyển khoản khi nhận máy. Không thu thêm phí.</span>
                </span>
              </label>
              <label className="co-pay-option is-disabled">
                <input type="radio" name="co-pay" value="card" disabled className="co-radio" />
                <CardIcon className="co-pay-small-icon" />
                <span className="co-pay-soon">Thẻ tín dụng / ghi nợ — sắp có</span>
              </label>
            </div>
          </section>

          {/* Step 3: review items */}
          <section className="co-card co-step" aria-labelledby="co-step3">
            <StepHead n={3} id="co-step3" title="Xem lại sản phẩm" />
            <div className="co-review">
              <div className="co-delivery">
                <span className="co-delivery-title">
                  <TruckIcon className="co-delivery-icon" />
                  Giao tiêu chuẩn
                </span>
                {data &&
                  (isFree ? (
                    <span className="co-delivery-free">Miễn phí giao hàng</span>
                  ) : (
                    <span className="co-delivery-fee">
                      Phí giao hàng <Money value={data.shipping_fee} />
                    </span>
                  ))}
              </div>
              <p className="co-delivery-note">
                {shipTo ? `Giao đến ${shipTo}` : 'Nhập địa chỉ ở bước 1 để chúng tôi giao hàng.'} Thanh toán khi nhận hàng.
              </p>

              {quote.isError && <p className="co-error">{t.loadError}</p>}
              {quote.isPending && <p className="muted">{t.loading}</p>}

              <ul className="co-items">
                {(data?.lines ?? []).map((line) => {
                  const product = byId.get(line.product_id)
                  const err = lineErrorText(line)
                  return (
                    <li className="co-item" key={line.product_id}>
                      <div className="co-item-photo">
                        {line.image_url ? (
                          <img src={line.image_url} alt={line.name ?? ''} />
                        ) : (
                          <span className="co-item-nophoto">{t.noPhoto}</span>
                        )}
                      </div>
                      <div className="co-item-main">
                        <Link to={`/products/${line.product_id}`} className="co-item-name">
                          {line.name ?? line.product_id}
                        </Link>
                        {product && (
                          <div className="co-item-meta">
                            <GradeBadge grade={product.grade} />
                            {product.battery !== null && <BatteryBar value={product.battery} />}
                          </div>
                        )}
                        <span className="co-item-qty">
                          {t.quantity}: <strong>{line.quantity}</strong>
                          {line.unit_price !== null && line.quantity > 1 && (
                            <>
                              {' · '}
                              <Money value={line.unit_price} /> / cái
                            </>
                          )}
                          {' · '}
                          <Link to="/cart" className="link">
                            Thay đổi
                          </Link>
                        </span>
                        {err && <span className="co-error">{err}</span>}
                      </div>
                      <Money value={line.line_total} className="co-item-total" />
                    </li>
                  )
                })}
              </ul>
            </div>
          </section>

          {/* Bottom place-order bar (secondary submit, no test id) */}
          <div className="co-card co-bottom">
            <button type="submit" form={FORM_ID} className="btn btn-yellow co-submit co-bottom-submit" disabled={placeOrder.isPending}>
              {t.placeOrder}
            </button>
            <div className="co-bottom-text">
              <span className="co-bottom-total">
                Tổng đơn: <Money value={data?.total ?? 0} />
              </span>
              <span className="co-terms-inline">
                Bằng việc đặt hàng, bạn đồng ý với Điều kiện mua hàng và Chính sách đổi trả của Take Ownership.
              </span>
            </div>
          </div>
        </div>

        {/* Right: sticky summary */}
        <aside className="co-aside" aria-label="Tóm tắt đơn hàng">
          <div className="co-card co-summary" data-testid="checkout-summary">
            <button
              type="submit"
              form={FORM_ID}
              className="btn btn-yellow btn-block co-submit"
              disabled={placeOrder.isPending}
              data-testid="checkout-submit"
            >
              {t.placeOrder}
            </button>
            <p className="co-terms">Bằng việc đặt hàng, bạn đồng ý với Điều kiện mua hàng và Chính sách đổi trả.</p>

            {placeOrder.isError && (
              <p className="co-server-error" role="alert" data-testid="checkout-error">
                {t.orderFailed}
              </p>
            )}

            <hr className="co-divider" />
            <h2 className="co-summary-title">Tóm tắt đơn hàng</h2>
            <div className="co-rows">
              <div className="co-row">
                <span className="co-row-label">Sản phẩm ({count}):</span>
                <Money value={data?.subtotal ?? 0} />
              </div>
              <div className="co-row">
                <span className="co-row-label">Phí giao hàng:</span>
                {isFree ? <span className="co-free">{t.freeShipping}</span> : <Money value={data?.shipping_fee ?? 0} />}
              </div>
              <div className="co-row">
                <span className="co-row-label">Thanh toán:</span>
                <span>COD</span>
              </div>
            </div>
            <hr className="co-divider" />
            <div className="co-row co-total">
              <span>{t.total}:</span>
              <Money value={data?.total ?? 0} testId="checkout-total" />
            </div>

            <div className="co-freeship">
              <CheckCircleIcon className="co-freeship-icon" />
              <span>Miễn phí giao hàng cho đơn từ 500.000 ₫</span>
            </div>
          </div>

          <div className="co-card co-commit">
            <h2 className="co-summary-title">Cam kết</h2>
            <ul className="co-commit-list">
              {COMMITMENTS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="co-commit-item">
                  <span className="co-commit-icon">
                    <Icon />
                  </span>
                  <span className="co-commit-text">
                    <span className="co-commit-title">{title}</span>
                    <span className="co-commit-desc">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}

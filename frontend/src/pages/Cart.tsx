import { Link, useNavigate } from 'react-router-dom'
import { useProducts, useQuote } from '../api'
import BatteryBar from '../components/BatteryBar'
import GradeBadge from '../components/GradeBadge'
import { PlusIcon, TrashIcon } from '../components/icons'
import Money from '../components/Money'
import { useCart } from '../cart'
import { t } from '../labels'
import { formatVnd } from '../money'
import type { Product, QuoteLine } from '../types'
import './Cart.css'

// Mirrors backend/app/rules.py: free shipping from a 500.000 VND subtotal, otherwise 30.000 VND.
const FREE_SHIPPING_FROM = 500_000
const SHIPPING_FEE = 30_000
const LOW_STOCK_AT = 5

function lineErrorText(line: QuoteLine): string | null {
  if (line.error === 'sold_out') return t.soldOut
  if (line.error === 'over_stock') return `Chỉ còn ${line.stock} máy`
  if (line.error === 'not_found') return 'Sản phẩm không còn'
  return null
}

function stockStatus(line: QuoteLine): { text: string; className: string } {
  if (line.error === 'sold_out' || line.error === 'not_found' || line.stock <= 0) {
    return { text: t.soldOut, className: 'cartp-stock-out' }
  }
  if (line.stock <= LOW_STOCK_AT) {
    return { text: `Chỉ còn ${line.stock} sản phẩm`, className: 'cartp-stock-low' }
  }
  return { text: 'Còn hàng', className: 'cartp-stock-ok' }
}

function MinusIcon() {
  return (
    <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden="true" focusable="false">
      <path d="M5 12h14" />
    </svg>
  )
}

function CheckCircleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 3 3 5-6" />
    </svg>
  )
}

function TruckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M3 6h11v10H3z" />
      <path d="M14 10h4l3 3v3h-7" />
      <circle cx="7" cy="18" r="1.6" />
      <circle cx="17" cy="18" r="1.6" />
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v6" />
      <path d="M12 16.5v.5" />
    </svg>
  )
}

function EmptyCartIcon() {
  return (
    <svg width="96" height="96" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.1} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <circle cx="9" cy="20" r="1.5" />
      <circle cx="18" cy="20" r="1.5" />
      <path d="M2 3h3l2.5 12h12l2-8H6.5" />
      <path d="M11 10h5" className="cartp-empty-accent" />
    </svg>
  )
}

export default function Cart() {
  const { lines, count, setQuantity, remove } = useCart()
  const navigate = useNavigate()
  const quote = useQuote(lines)
  // Quote lines carry no grade or battery; read them from the (cached) product list.
  const products = useProducts({})

  if (lines.length === 0) {
    return (
      <div className="container cartp">
        <section className="cartp-card cartp-empty" aria-labelledby="cartp-empty-title">
          <div className="cartp-empty-art">
            <EmptyCartIcon />
          </div>
          <div className="cartp-empty-body">
            <h1 id="cartp-empty-title" className="cartp-empty-title">
              Giỏ hàng của bạn đang trống
            </h1>
            <p className="cartp-muted">Máy cũ đã kiểm định 30 điểm, bảo hành 12 tháng, đổi trả 7 ngày.</p>
            <div>
              <Link to="/" className="cartp-btn cartp-btn-yellow">
                Tiếp tục mua sắm
              </Link>
            </div>
          </div>
        </section>
      </div>
    )
  }

  const data = quote.data
  const byId = new Map<string, Product>((products.data ?? []).map((p) => [p.id, p]))
  const subtotal = data?.subtotal ?? 0
  const freeShipping = data ? data.shipping_fee === 0 : false
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_FROM) * 100))
  const remaining = Math.max(0, FREE_SHIPPING_FROM - subtotal)
  const countLabel = `${count} sản phẩm`

  return (
    <div className="container cartp">
      <div className="cartp-layout">
        {/* LEFT: cart lines */}
        <section className="cartp-card cartp-main" aria-labelledby="cartp-title">
          <h1 id="cartp-title" className="cartp-title">
            {t.cartTitle}
          </h1>
          <div className="cartp-head">
            <span className="cartp-muted">{countLabel}</span>
            <span className="cartp-muted">Giá</span>
          </div>
          <div className="cartp-rule" />

          {quote.isError && (
            <div className="cartp-alert" role="alert">
              <AlertIcon />
              <span>{t.loadError}</span>
            </div>
          )}
          {data && !data.can_order && (
            <div className="cartp-alert" role="alert">
              <AlertIcon />
              <span>{t.cartHasErrors}</span>
            </div>
          )}
          {!data && quote.isPending && <p className="cartp-muted cartp-loading">{t.loading}</p>}

          <div className="cartp-list" data-testid="cart-table">
            {(data?.lines ?? []).map((line) => {
              const err = lineErrorText(line)
              const product = byId.get(line.product_id)
              const status = stockStatus(line)
              const name = line.name ?? line.product_id
              const href = `/products/${encodeURIComponent(line.product_id)}`
              const canIncrease = line.quantity < line.stock
              return (
                <article
                  className={err ? 'cartp-row has-error' : 'cartp-row'}
                  data-testid="cart-row"
                  data-product-id={line.product_id}
                  key={line.product_id}
                >
                  {line.name !== null ? (
                    <Link to={href} className="cartp-photo" tabIndex={-1} aria-hidden="true">
                      {line.image_url ? <img src={line.image_url} alt="" /> : <span className="cartp-photo-none">{t.noPhoto}</span>}
                    </Link>
                  ) : (
                    <span className="cartp-photo">
                      <span className="cartp-photo-none">{t.noPhoto}</span>
                    </span>
                  )}

                  <div className="cartp-info">
                    {line.name !== null ? (
                      <Link to={href} className="cartp-name">
                        {name}
                      </Link>
                    ) : (
                      <span className="cartp-name">{name}</span>
                    )}
                    <span className={`cartp-stock ${status.className}`}>{status.text}</span>
                    {err && (
                      <span className="cartp-row-error" data-testid="cart-row-error">
                        {err}
                      </span>
                    )}
                    {product && (
                      <div className="cartp-meta">
                        <GradeBadge grade={product.grade} />
                        <BatteryBar value={product.battery} />
                      </div>
                    )}
                    <span className="cartp-seller">
                      Bán và giao bởi <span className="cartp-seller-name">Take Ownership</span>
                    </span>

                    <div className="cartp-actions">
                      <div className="cartp-qty">
                        {line.quantity <= 1 ? (
                          <button
                            type="button"
                            className="cartp-qty-btn"
                            onClick={() => remove(line.product_id)}
                            aria-label={`${t.remove} ${name}`}
                          >
                            <TrashIcon />
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="cartp-qty-btn"
                            onClick={() => setQuantity(line.product_id, Math.max(1, line.quantity - 1))}
                            aria-label="Giảm số lượng"
                          >
                            <MinusIcon />
                          </button>
                        )}
                        <input
                          type="number"
                          min={1}
                          className="cartp-qty-input num"
                          value={line.quantity}
                          onChange={(e) => setQuantity(line.product_id, Math.max(1, Number(e.target.value) || 1))}
                          data-testid="cart-row-quantity"
                          aria-label={t.quantity}
                        />
                        <button
                          type="button"
                          className="cartp-qty-btn"
                          onClick={() => setQuantity(line.product_id, line.quantity + 1)}
                          disabled={!canIncrease}
                          aria-label="Tăng số lượng"
                        >
                          <PlusIcon />
                        </button>
                      </div>
                      <span className="cartp-sep" aria-hidden="true" />
                      <button
                        type="button"
                        className="cartp-link-btn"
                        onClick={() => remove(line.product_id)}
                        data-testid="cart-row-remove"
                        aria-label={t.remove}
                        title={t.remove}
                      >
                        {t.remove}
                      </button>
                    </div>
                  </div>

                  <div className="cartp-price">
                    <Money value={line.line_total} className="cartp-line-total" testId="cart-row-total" />
                    {line.unit_price !== null && line.quantity > 1 && (
                      <span className="cartp-unit">
                        <Money value={line.unit_price} /> / cái
                      </span>
                    )}
                  </div>
                </article>
              )
            })}
          </div>

          <div className="cartp-foot">
            <Link to="/" className="cartp-link">
              Tiếp tục mua sắm
            </Link>
            <p className="cartp-subtotal-line">
              {t.subtotal} ({countLabel}): <Money value={subtotal} className="cartp-strong" />
            </p>
          </div>
        </section>

        {/* RIGHT: checkout stack */}
        <aside className="cartp-side" aria-label="Thanh toán">
          <div className="cartp-card cartp-buybox">
            {data && (
              <div className="cartp-ship">
                <div
                  className="cartp-ship-track"
                  role="progressbar"
                  aria-label="Tiến độ miễn phí giao hàng"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={freeShipping ? 100 : progress}
                >
                  <span
                    className={freeShipping ? 'cartp-ship-fill is-done' : 'cartp-ship-fill'}
                    style={{ width: `${freeShipping ? 100 : progress}%` }}
                  />
                </div>
                {freeShipping ? (
                  <div className="cartp-ship-msg is-done">
                    <CheckCircleIcon />
                    <span>Đơn của bạn được miễn phí giao hàng.</span>
                  </div>
                ) : (
                  <div className="cartp-ship-msg">
                    <TruckIcon />
                    <span>
                      Mua thêm <strong>{formatVnd(remaining)}</strong> để được miễn phí giao hàng
                    </span>
                  </div>
                )}
              </div>
            )}
            <p className="cartp-buybox-subtotal">
              {t.subtotal} ({countLabel}): <Money value={subtotal} className="cartp-strong" />
            </p>
            <button
              type="button"
              className="cartp-btn cartp-btn-yellow cartp-btn-block"
              disabled={!data?.can_order}
              data-testid="cart-checkout"
              onClick={() => navigate('/checkout')}
            >
              Tiến hành thanh toán
            </button>
            <span className="cartp-cod">Thanh toán khi nhận hàng (COD)</span>
          </div>

          <div className="cartp-card cartp-summary" data-testid="cart-summary">
            <h2 className="cartp-summary-title">Tóm tắt đơn</h2>
            <div className="cartp-summary-rows">
              <div className="cartp-summary-row">
                <span className="cartp-muted">{t.subtotal}</span>
                <Money value={data?.subtotal ?? 0} testId="cart-subtotal" />
              </div>
              <div className="cartp-summary-row">
                <span className="cartp-muted">Phí giao hàng</span>
                {data && data.shipping_fee === 0 ? (
                  <span className="cartp-free" data-testid="cart-shipping">
                    {t.freeShipping}
                  </span>
                ) : (
                  <Money value={data?.shipping_fee ?? 0} testId="cart-shipping" />
                )}
              </div>
              <div className="cartp-rule" />
              <div className="cartp-summary-row cartp-summary-total">
                <span>{t.total}</span>
                <Money value={data?.total ?? 0} testId="cart-total" />
              </div>
            </div>
            <p className="cartp-note">
              Phí giao {formatVnd(SHIPPING_FEE)} cho đơn dưới {formatVnd(FREE_SHIPPING_FROM)}
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}

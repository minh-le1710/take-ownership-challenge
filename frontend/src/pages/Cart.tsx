import { Link, useNavigate } from 'react-router-dom'
import { useQuote } from '../api'
import { TrashIcon } from '../components/icons'
import Money from '../components/Money'
import { useCart } from '../cart'
import { t } from '../labels'
import type { QuoteLine } from '../types'

function lineErrorText(line: QuoteLine): string | null {
  if (line.error === 'sold_out') return t.soldOut
  if (line.error === 'over_stock') return `Chỉ còn ${line.stock} máy`
  if (line.error === 'not_found') return 'Sản phẩm không còn'
  return null
}

export default function Cart() {
  const { lines, setQuantity, remove } = useCart()
  const navigate = useNavigate()
  const quote = useQuote(lines)

  if (lines.length === 0) {
    return (
      <section className="panel empty-state">
        <h1>{t.cartTitle}</h1>
        <p className="muted">{t.cartEmpty}</p>
        <Link to="/" className="button button-primary">
          {t.continueShopping}
        </Link>
      </section>
    )
  }

  const data = quote.data
  return (
    <section className="cart">
      <h1>{t.cartTitle}</h1>

      {quote.isError && <p className="error-text">{t.loadError}</p>}

      <div className="panel cart-table" data-testid="cart-table">
        {(data?.lines ?? []).map((line) => {
          const err = lineErrorText(line)
          return (
            <div className="cart-row" data-testid="cart-row" data-product-id={line.product_id} key={line.product_id}>
              <div className="cart-row-photo">
                {line.image_url ? <img src={line.image_url} alt={line.name ?? ''} /> : <span className="photo-placeholder">{t.noPhoto}</span>}
              </div>
              <div className="cart-row-main">
                <span className="cart-row-name">{line.name ?? line.product_id}</span>
                {line.unit_price !== null && (
                  <span className="muted">
                    {t.unitPrice}: <Money value={line.unit_price} />
                  </span>
                )}
                {err && <span className="error-text" data-testid="cart-row-error">{err}</span>}
              </div>
              <div className="cart-row-qty">
                <input
                  type="number"
                  min={1}
                  value={line.quantity}
                  onChange={(e) => setQuantity(line.product_id, Math.max(1, Number(e.target.value) || 1))}
                  data-testid="cart-row-quantity"
                  aria-label={t.quantity}
                />
              </div>
              <Money value={line.line_total} className="cart-row-total" testId="cart-row-total" />
              <button
                type="button"
                className="link-button icon-button"
                onClick={() => remove(line.product_id)}
                data-testid="cart-row-remove"
                aria-label={t.remove}
                title={t.remove}
              >
                <TrashIcon />
              </button>
            </div>
          )
        })}
      </div>

      <div className="panel cart-summary" data-testid="cart-summary">
        <div className="summary-row">
          <span>{t.subtotal}</span>
          <Money value={data?.subtotal ?? 0} testId="cart-subtotal" />
        </div>
        <div className="summary-row">
          <span>{t.shipping}</span>
          {data && data.shipping_fee === 0 ? (
            <span className="free-shipping" data-testid="cart-shipping">{t.freeShipping}</span>
          ) : (
            <Money value={data?.shipping_fee ?? 0} testId="cart-shipping" />
          )}
        </div>
        <div className="summary-row summary-total">
          <span>{t.total}</span>
          <Money value={data?.total ?? 0} testId="cart-total" />
        </div>

        {data && !data.can_order && <p className="error-text">{t.cartHasErrors}</p>}

        <div className="cart-actions">
          <Link to="/" className="button">
            {t.continueShopping}
          </Link>
          <button
            type="button"
            className="button button-primary"
            disabled={!data?.can_order}
            data-testid="cart-checkout"
            onClick={() => navigate('/checkout')}
          >
            {t.checkout}
          </button>
        </div>
      </div>
    </section>
  )
}

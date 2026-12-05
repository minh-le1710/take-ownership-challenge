import { useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useOrderLookup } from '../api'
import Money from '../components/Money'
import { STATUS_LABELS, t } from '../labels'
import type { Order } from '../types'
import './OrderLookup.css'

const PHONE_RE = /^0\d{9}$/
const PHONE_ERROR = 'Số điện thoại gồm 10 số, bắt đầu bằng 0.'

function formatDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function OrderCard({ order }: { order: Order }) {
  return (
    <article className="lk-order" data-testid="lookup-order" aria-label={`${t.orderCode} ${order.code}`}>
      <header className="lk-order-head">
        <dl className="lk-order-meta">
          <div className="lk-meta">
            <dt>Ngày đặt</dt>
            <dd>{formatDate(order.created_at)}</dd>
          </div>
          <div className="lk-meta">
            <dt>{t.total}</dt>
            <dd>
              <Money value={order.total} />
            </dd>
          </div>
          <div className="lk-meta">
            <dt>Giao đến</dt>
            <dd>{order.customer.name}</dd>
          </div>
        </dl>
        <div className="lk-order-code">
          <span className="lk-code-label">{t.orderCode}</span>
          <Link to={`/confirmation/${order.code}`} className="lk-code num">
            {order.code}
          </Link>
        </div>
      </header>
      <div className="lk-order-body">
        <span className={`lk-status lk-status-${order.status}`}>{STATUS_LABELS[order.status] ?? order.status}</span>
        <ul className="lk-lines">
          {order.lines.map((line) => (
            <li className="lk-line" key={line.product_id}>
              <div className="lk-line-main">
                <Link to={`/products/${line.product_id}`} className="lk-line-name">
                  {line.product_name}
                </Link>
                <span className="lk-line-qty muted">
                  <span className="num">{line.quantity}</span> × <Money value={line.unit_price} />
                </span>
              </div>
              <Money value={line.line_total} className="lk-line-total" />
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}

export default function OrderLookup() {
  const [params, setParams] = useSearchParams()
  const phone = params.get('phone') ?? ''
  const [input, setInput] = useState(phone)
  const [error, setError] = useState('')
  const validPhone = PHONE_RE.test(phone)
  const { data: orders, isPending, isError } = useOrderLookup(validPhone ? phone : '')

  useEffect(() => {
    setInput(phone)
  }, [phone])

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = input.trim()
    if (!PHONE_RE.test(value)) {
      setError(PHONE_ERROR)
      return
    }
    setError('')
    setParams({ phone: value })
  }

  return (
    <div className="lk-page container">
      <h1 className="lk-title">Tra cứu đơn hàng</h1>

      <section className="card lk-form-card" aria-labelledby="lk-form-title">
        <h2 id="lk-form-title" className="sr-only">
          Nhập số điện thoại
        </h2>
        <form className="lk-form" onSubmit={onSubmit} noValidate>
          <div className="field lk-field">
            <label htmlFor="lk-phone">Số điện thoại đặt hàng</label>
            <input
              id="lk-phone"
              className={`input${error ? ' is-invalid' : ''}`}
              data-testid="lookup-phone"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="0901234567"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'lk-phone-error lk-note' : 'lk-note'}
            />
            {error ? (
              <span id="lk-phone-error" className="field-error" data-testid="lookup-phone-error" role="alert">
                {error}
              </span>
            ) : null}
          </div>
          <button type="submit" className="btn btn-yellow lk-submit" data-testid="lookup-submit">
            Tra cứu
          </button>
        </form>
        <p id="lk-note" className="lk-note muted">
          Chỉ hiện đơn đặt bằng đúng số điện thoại này.
        </p>
      </section>

      {validPhone ? (
        <section className="lk-results" aria-live="polite" aria-label="Kết quả tra cứu">
          {isPending ? (
            <p className="muted">{t.loading}</p>
          ) : isError ? (
            <p className="lk-error" role="alert">
              {t.loadError}
            </p>
          ) : orders && orders.length > 0 ? (
            <>
              <p className="lk-count" data-testid="lookup-count">
                <span className="num">{orders.length}</span> đơn hàng
              </p>
              {orders.map((order) => (
                <OrderCard key={order.code} order={order} />
              ))}
            </>
          ) : (
            <>
              <p className="lk-count" data-testid="lookup-count">
                <span className="num">0</span> đơn hàng
              </p>
              <div className="card lk-empty">Không có đơn nào với số này.</div>
            </>
          )}
        </section>
      ) : null}
    </div>
  )
}

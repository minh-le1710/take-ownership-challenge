import { useEffect, useRef, useState, type SVGProps } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useOrder } from '../api'
import Money from '../components/Money'
import { CheckIcon } from '../components/icons'
import { t } from '../labels'
import './Confirmation.css'

function svgBase(props: SVGProps<SVGSVGElement>): SVGProps<SVGSVGElement> {
  return {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
    ...props,
  }
}

function CopyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase(props)}>
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
    </svg>
  )
}

function PinIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase(props)}>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  )
}

function PhoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase(props)}>
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
    </svg>
  )
}

function ReturnIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase(props)}>
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </svg>
  )
}

function ShieldIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase(props)}>
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}

function BoxIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase(props)}>
      <path d="M21 8 12 3 3 8v8l9 5 9-5z" />
      <path d="m3 8 9 5 9-5" />
      <path d="M12 13v8" />
    </svg>
  )
}

function CashIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase(props)}>
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M6 12h.01M18 12h.01" />
    </svg>
  )
}

const STEPS = [
  { label: 'Đã đặt hàng' },
  { label: 'Đang chuẩn bị', note: 'Kiểm tra lần cuối' },
  { label: 'Đang giao' },
  { label: 'Đã giao' },
]

function formatDay(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return `${date.getDate()}/${date.getMonth() + 1}`
}

export default function Confirmation() {
  const { code = '' } = useParams()
  const { data: order, isPending, isError } = useOrder(code)
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )

  if (isPending) return <p className="muted">{t.loading}</p>
  if (isError || !order) return <p className="error-text">{t.loadError}</p>

  const itemCount = order.lines.reduce((sum, line) => sum + line.quantity, 0)
  const placedDay = formatDay(order.created_at)

  function copyCode() {
    if (!order) return
    const clipboard = typeof navigator !== 'undefined' ? navigator.clipboard : undefined
    if (!clipboard || typeof clipboard.writeText !== 'function') return
    clipboard
      .writeText(order.code)
      .then(() => {
        setCopied(true)
        if (timer.current) clearTimeout(timer.current)
        timer.current = setTimeout(() => setCopied(false), 2000)
      })
      .catch(() => {
        /* clipboard permission denied: ignore quietly */
      })
  }

  return (
    <div className="conf-page" data-testid="confirmation">
      <div className="conf-layout">
        <section className="conf-card conf-main" aria-labelledby="conf-title">
          <div className="conf-head">
            <span className="conf-check" aria-hidden="true">
              <CheckIcon width={26} height={26} strokeWidth={2.25} />
            </span>
            <div className="conf-head-text">
              <h1 id="conf-title" className="conf-title">
                Đã đặt hàng, cảm ơn bạn.
              </h1>
              {order.customer.email ? (
                <p className="conf-sub">
                  Xác nhận đã gửi tới <span className="conf-strong">{order.customer.email}</span>.
                </p>
              ) : null}
            </div>
          </div>

          <div className="conf-info">
            <div className="conf-code-box">
              <div className="conf-code-text">
                <span className="conf-code-label">{t.orderCode}</span>
                <span className="conf-code num" data-testid="confirmation-code">
                  {order.code}
                </span>
              </div>
              <button type="button" className="conf-copy" aria-label="Sao chép mã đơn" onClick={copyCode}>
                {copied ? <CheckIcon width={18} height={18} /> : <CopyIcon />}
              </button>
              <span className="conf-sr" role="status">
                {copied ? 'Đã sao chép mã đơn' : ''}
              </span>
            </div>

            <div className="conf-ship">
              <div className="conf-ship-row">
                <PinIcon className="conf-ship-icon" />
                <span>
                  <span className="conf-muted">Giao đến:</span>{' '}
                  <span className="conf-strong">{order.customer.name}</span>, {order.customer.address}
                </span>
              </div>
              <div className="conf-ship-row">
                <PhoneIcon className="conf-ship-icon" />
                <span>
                  <span className="conf-muted">Điện thoại:</span>{' '}
                  <span className="conf-strong num">{order.customer.phone}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="conf-tracker" aria-label="Tiến trình đơn hàng">
            <ol className="conf-steps">
              {STEPS.map((step, index) => {
                const state = index === 0 ? 'done' : index === 1 ? 'next' : 'todo'
                const note = index === 0 ? (placedDay ? `Ngày ${placedDay}` : '') : step.note
                return (
                  <li
                    key={step.label}
                    className={`conf-step conf-step-${state}`}
                    aria-current={index === 0 ? 'step' : undefined}
                  >
                    {index < STEPS.length - 1 ? (
                      <span className={`conf-step-bar${index === 0 ? ' is-done' : ''}`} aria-hidden="true" />
                    ) : null}
                    <span className="conf-step-dot">
                      {index === 0 ? <CheckIcon width={16} height={16} strokeWidth={2.5} /> : index + 1}
                    </span>
                    <span className="conf-step-label">{step.label}</span>
                    {note ? <span className="conf-step-note">{note}</span> : null}
                  </li>
                )
              })}
            </ol>
          </div>

          <div className="conf-items">
            <h2 className="conf-h2">Sản phẩm trong đơn ({itemCount})</h2>
            {order.lines.map((line) => (
              <div className="conf-item" key={line.product_id}>
                <div className="conf-item-body">
                  <Link to={`/products/${line.product_id}`} className="conf-item-name">
                    {line.product_name}
                  </Link>
                  <span className="conf-item-qty">
                    Số lượng: <span className="conf-strong">{line.quantity}</span> × <Money value={line.unit_price} />
                  </span>
                </div>
                <div className="conf-item-price">
                  <Money value={line.line_total} className="conf-item-total" />
                  <span className="conf-item-note">Bảo hành 12 tháng</span>
                </div>
              </div>
            ))}
          </div>

          <div className="conf-pay">
            <span className="conf-pay-label">
              <CashIcon width={22} height={22} className="conf-pay-icon" />
              Thanh toán khi nhận hàng:
            </span>
            <Money value={order.total} className="conf-pay-total" />
          </div>

          <div className="conf-actions">
            <Link to="/" className="conf-btn conf-btn-yellow">
              Tiếp tục mua sắm
            </Link>
            <Link to="/admin/orders" className="conf-btn conf-btn-grey">
              Xem đơn trong admin
            </Link>
          </div>
          <p className="conf-lookup-link">
            <Link to={`/orders/lookup?phone=${encodeURIComponent(order.customer.phone)}`} className="link">
              Tra cứu đơn bằng số điện thoại
            </Link>
          </p>
        </section>

        <aside className="conf-side">
          <section className="conf-card conf-summary" aria-labelledby="conf-sum-title">
            <h2 id="conf-sum-title" className="conf-h2">
              Tóm tắt đơn hàng
            </h2>
            <div className="conf-row">
              <span className="conf-muted">
                {t.subtotal} ({itemCount} sản phẩm)
              </span>
              <Money value={order.subtotal} />
            </div>
            <div className="conf-row">
              <span className="conf-muted">Phí giao hàng</span>
              {order.shipping_fee === 0 ? (
                <span className="conf-free">{t.freeShipping}</span>
              ) : (
                <Money value={order.shipping_fee} />
              )}
            </div>
            <div className="conf-divider" />
            <div className="conf-row conf-row-total">
              <span>{t.total}</span>
              <Money value={order.total} testId="confirmation-total" className="conf-total" />
            </div>
            <div className="conf-method">
              <span className="conf-muted">Phương thức</span>
              <span className="conf-strong">Thanh toán khi nhận hàng</span>
            </div>
            <span className="conf-fine">Đơn từ 500.000 ₫ được miễn phí giao hàng.</span>
          </section>

          <section className="conf-card conf-help" aria-labelledby="conf-help-title">
            <h2 id="conf-help-title" className="conf-h2">
              Cần hỗ trợ?
            </h2>
            <div className="conf-help-row">
              <span className="conf-help-icon">
                <ReturnIcon />
              </span>
              <div className="conf-help-text">
                <span className="conf-strong">Đổi trả trong 7 ngày</span>
                <span className="conf-muted">Nếu máy không đúng hạng tình trạng đã ghi.</span>
              </div>
            </div>
            <div className="conf-help-row">
              <span className="conf-help-icon">
                <ShieldIcon />
              </span>
              <div className="conf-help-text">
                <span className="conf-strong">Bảo hành 12 tháng</span>
                <span className="conf-muted">Áp dụng cho mọi sản phẩm trong đơn.</span>
              </div>
            </div>
          </section>

          <section className="conf-stock" aria-labelledby="conf-stock-title">
            <BoxIcon width={22} height={22} className="conf-stock-icon" />
            <div className="conf-stock-text">
              <h2 id="conf-stock-title" className="conf-stock-title">
                Kho đã được cập nhật
              </h2>
              <p className="conf-stock-body">Số lượng đã trừ khỏi kho khi đơn được tạo.</p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}

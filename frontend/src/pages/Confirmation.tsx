import { Link, useParams } from 'react-router-dom'
import { useOrder } from '../api'
import Money from '../components/Money'
import { t } from '../labels'

export default function Confirmation() {
  const { code = '' } = useParams()
  const { data: order, isPending, isError } = useOrder(code)

  if (isPending) return <p className="muted">{t.loading}</p>
  if (isError || !order) return <p className="error-text">{t.loadError}</p>

  return (
    <section className="panel confirmation" data-testid="confirmation">
      <h1>{t.confirmTitle}</h1>
      <p className="muted">{t.confirmThanks}</p>

      <div className="confirmation-code">
        <span>{t.orderCode}</span>
        <strong className="num" data-testid="confirmation-code">
          {order.code}
        </strong>
      </div>

      <div className="confirmation-lines">
        {order.lines.map((line) => (
          <div className="summary-row" key={line.product_id}>
            <span>
              {line.product_name} × {line.quantity}
            </span>
            <Money value={line.line_total} />
          </div>
        ))}
        <div className="summary-row">
          <span>{t.shipping}</span>
          {order.shipping_fee === 0 ? <span className="free-shipping">{t.freeShipping}</span> : <Money value={order.shipping_fee} />}
        </div>
        <div className="summary-row summary-total">
          <span>{t.total}</span>
          <Money value={order.total} testId="confirmation-total" />
        </div>
      </div>

      <Link to="/" className="button button-primary">
        {t.continueShopping}
      </Link>
    </section>
  )
}

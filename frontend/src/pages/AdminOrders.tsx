import { Link } from 'react-router-dom'
import { useAdminOrders } from '../api'
import Money from '../components/Money'
import { STATUS_LABELS, t } from '../labels'

export default function AdminOrders() {
  const orders = useAdminOrders()

  return (
    <section className="admin">
      <div className="admin-head">
        <h1>{t.adminOrders}</h1>
        <nav className="admin-tabs">
          <Link to="/admin" className="button">
            {t.adminProducts}
          </Link>
          <Link to="/admin/orders" className="button button-primary">
            {t.adminOrders}
          </Link>
        </nav>
      </div>

      {orders.isPending && <p className="muted">{t.loading}</p>}
      {orders.isError && <p className="error-text">{t.loadError}</p>}
      {orders.data && orders.data.length === 0 && <p className="panel empty-state">{t.noOrders}</p>}
      {orders.data && orders.data.length > 0 && (
        <div className="panel admin-table" data-testid="admin-orders-table">
          <table>
            <thead>
              <tr>
                <th>{t.orderCode}</th>
                <th>{t.orderCustomer}</th>
                <th className="num-col">{t.total}</th>
                <th>{t.orderStatus}</th>
                <th>{t.orderCreated}</th>
              </tr>
            </thead>
            <tbody>
              {orders.data.map((o) => (
                <tr key={o.code} data-testid="admin-order-row">
                  <td className="num">{o.code}</td>
                  <td>
                    <div className="order-customer">
                      <strong>{o.customer.name}</strong>
                      <span className="muted">{o.customer.phone}</span>
                    </div>
                  </td>
                  <td className="num-col"><Money value={o.total} /></td>
                  <td>
                    <span className={`status-chip status-${o.status}`}>{STATUS_LABELS[o.status]}</span>
                  </td>
                  <td className="muted">{new Date(o.created_at).toLocaleString('vi-VN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

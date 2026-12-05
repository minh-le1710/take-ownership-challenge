import { Link } from 'react-router-dom'
import { useAdminOrders } from '../api'
import Money from '../components/Money'
import { STATUS_LABELS, t } from '../labels'
import type { Order } from '../types'
import './Admin.css'

function itemCount(o: Order) {
  return (o.lines ?? []).reduce((sum, l) => sum + l.quantity, 0)
}

export default function AdminOrders() {
  const orders = useAdminOrders()
  const list = orders.data ?? []
  const newCount = list.filter((o) => o.status === 'new').length
  const value = list.filter((o) => o.status !== 'cancelled').reduce((sum, o) => sum + o.total, 0)

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <div className="adm-crumbs">
            <Link to="/admin">{t.admin}</Link> <span aria-hidden="true">›</span> {t.adminOrders}
          </div>
          <h1 className="adm-title">{t.adminOrders}</h1>
          {orders.data && (
            <div className="adm-subtitle">
              {list.length} đơn · {newCount} mới · Thanh toán khi nhận hàng
            </div>
          )}
        </div>
      </div>

      {orders.isPending && <p className="adm-muted">{t.loading}</p>}
      {orders.isError && <p className="adm-error">{t.loadError}</p>}

      {orders.data && (
        <div className="adm-kpis adm-kpis-3">
          <div className="adm-kpi">
            <div className="adm-kpi-label">Tổng số đơn</div>
            <div className="adm-kpi-value">{list.length}</div>
            <div className="adm-kpi-note">mới nhất ở trên cùng</div>
          </div>
          <div className="adm-kpi">
            <div className="adm-kpi-label">Đơn mới</div>
            <div className="adm-kpi-value">{newCount}</div>
            <div className="adm-kpi-note">chờ xác nhận</div>
          </div>
          <div className="adm-kpi">
            <div className="adm-kpi-label">Giá trị đơn</div>
            <div className="adm-kpi-value adm-kpi-money"><Money value={value} /></div>
            <div className="adm-kpi-note">không tính đơn đã hủy</div>
          </div>
        </div>
      )}

      {orders.data && orders.data.length === 0 && (
        <div className="adm-card adm-empty">
          <p className="adm-empty-title">{t.noOrders}</p>
          <p className="adm-muted adm-small">Đơn hàng sẽ hiện ở đây ngay khi khách đặt mua.</p>
          <Link to="/" className="adm-btn adm-btn-grey">{t.backToStore}</Link>
        </div>
      )}

      {orders.data && orders.data.length > 0 && (
        <div className="adm-card adm-table-card" data-testid="admin-orders-table">
          <div className="adm-table-scroll">
            <table className="adm-table adm-table-orders">
              <thead>
                <tr>
                  <th scope="col">{t.orderCode}</th>
                  <th scope="col">{t.orderCustomer}</th>
                  <th scope="col">{t.customerPhone}</th>
                  <th scope="col" className="adm-right">Sản phẩm</th>
                  <th scope="col" className="adm-right">{t.total}</th>
                  <th scope="col">{t.orderStatus}</th>
                  <th scope="col">{t.orderCreated}</th>
                </tr>
              </thead>
              <tbody>
                {orders.data.map((o) => (
                  <tr key={o.code} data-testid="admin-order-row">
                    <td className="adm-mono adm-code">{o.code}</td>
                    <td>
                      <div className="adm-name">{o.customer.name}</div>
                      <div className="adm-muted adm-small">{o.customer.address}</div>
                    </td>
                    <td className="adm-mono adm-small">{o.customer.phone}</td>
                    <td className="adm-right adm-small">{itemCount(o)} sản phẩm</td>
                    <td className="adm-right adm-price"><Money value={o.total} /></td>
                    <td>
                      <span className={`adm-tag adm-status-${o.status}`}>{STATUS_LABELS[o.status]}</span>
                    </td>
                    <td className="adm-muted adm-small adm-nowrap">{new Date(o.created_at).toLocaleString('vi-VN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="adm-table-foot">
            <span>Hiển thị {list.length} đơn hàng</span>
            <span>Thanh toán khi nhận hàng (COD)</span>
          </div>
        </div>
      )}
    </div>
  )
}

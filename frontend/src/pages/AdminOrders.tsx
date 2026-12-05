import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError, useAdminOrders, useChangeOrderStatus } from '../api'
import Money from '../components/Money'
import { STATUS_LABELS, t } from '../labels'
import type { Order, StatusCode } from '../types'
import './Admin.css'
import './AdminOrders.css'

type Filter = 'all' | StatusCode

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'new', label: 'Mới' },
  { key: 'shipping', label: 'Đang giao' },
  { key: 'completed', label: 'Đã giao' },
  { key: 'cancelled', label: 'Đã hủy' },
]

function itemCount(o: Order) {
  return (o.lines ?? []).reduce((sum, l) => sum + l.quantity, 0)
}

function isFinal(status: StatusCode) {
  return status === 'completed' || status === 'cancelled'
}

function errorMessage(err: unknown): string {
  if (err instanceof ApiError && err.status === 409) return 'Đơn đã chốt, không đổi được trạng thái.'
  return 'Không đổi được trạng thái. Hãy thử lại.'
}

function OrderRow({ order: o }: { order: Order }) {
  const change = useChangeOrderStatus()
  const [confirming, setConfirming] = useState(false)
  const final = isFinal(o.status)
  const saving = change.isPending

  function setStatus(status: StatusCode) {
    setConfirming(false)
    change.mutate({ code: o.code, status })
  }

  return (
    <tr data-testid="admin-order-row" className={saving ? 'admo-row admo-row-saving' : 'admo-row'} aria-busy={saving}>
      <td className="adm-mono adm-code">{o.code}</td>
      <td>
        <div className="adm-name">{o.customer.name}</div>
        <div className="adm-muted adm-small">{o.customer.address}</div>
      </td>
      <td className="adm-mono adm-small">{o.customer.phone}</td>
      <td className="adm-right adm-small">{itemCount(o)} sản phẩm</td>
      <td className="adm-right adm-price"><Money value={o.total} /></td>
      <td>
        <span className={`admo-pill admo-pill-${o.status}`} data-testid="admin-order-status">
          {STATUS_LABELS[o.status]}
        </span>
      </td>
      <td className="adm-muted adm-small adm-nowrap">{new Date(o.created_at).toLocaleString('vi-VN')}</td>
      <td className="admo-actions-cell">
        {final ? (
          <span className="admo-locked">Đã chốt</span>
        ) : confirming ? (
          <div className="admo-confirm" role="group" aria-label={`Xác nhận hủy đơn ${o.code}`}>
            <span className="admo-confirm-text">Hủy đơn và hoàn kho?</span>
            <button
              type="button"
              className="admo-btn admo-btn-danger"
              data-testid="admin-order-cancel-confirm"
              onClick={() => setStatus('cancelled')}
              disabled={saving}
            >
              Hủy đơn
            </button>
            <button type="button" className="admo-btn admo-btn-grey" onClick={() => setConfirming(false)} disabled={saving}>
              Không
            </button>
          </div>
        ) : (
          <div className="admo-actions">
            {o.status === 'new' && (
              <button
                type="button"
                className="admo-btn admo-btn-yellow"
                data-testid="admin-order-ship"
                onClick={() => setStatus('shipping')}
                disabled={saving}
              >
                Giao hàng
              </button>
            )}
            {o.status === 'shipping' && (
              <button
                type="button"
                className="admo-btn admo-btn-sea"
                data-testid="admin-order-complete"
                onClick={() => setStatus('completed')}
                disabled={saving}
              >
                Đã giao
              </button>
            )}
            <button
              type="button"
              className="admo-btn admo-btn-outline"
              data-testid="admin-order-cancel"
              onClick={() => {
                change.reset()
                setConfirming(true)
              }}
              disabled={saving}
            >
              Hủy đơn
            </button>
          </div>
        )}
        {saving && (
          <div className="admo-saving" role="status">
            Đang lưu…
          </div>
        )}
        {change.isError && (
          <div className="admo-error" role="alert" data-testid="admin-order-error">
            {errorMessage(change.error)}
          </div>
        )}
      </td>
    </tr>
  )
}

export default function AdminOrders() {
  const orders = useAdminOrders()
  const [filter, setFilter] = useState<Filter>('all')
  const list = orders.data ?? []
  const newCount = list.filter((o) => o.status === 'new').length
  const value = list.filter((o) => o.status !== 'cancelled').reduce((sum, o) => sum + o.total, 0)
  const countOf = (f: Filter) => (f === 'all' ? list.length : list.filter((o) => o.status === f).length)
  const visible = filter === 'all' ? list : list.filter((o) => o.status === filter)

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
        <>
          <div className="admo-tabs" role="group" aria-label="Lọc theo trạng thái">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                className={filter === f.key ? 'admo-tab is-active' : 'admo-tab'}
                aria-pressed={filter === f.key}
                onClick={() => setFilter(f.key)}
                data-testid={`admin-order-filter-${f.key}`}
              >
                {f.label}
                <span className="admo-tab-count">{countOf(f.key)}</span>
              </button>
            ))}
          </div>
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
                    <th scope="col">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((o) => (
                    <OrderRow key={o.code} order={o} />
                  ))}
                  {visible.length === 0 && (
                    <tr>
                      <td colSpan={8} className="admo-empty-filter">Không có đơn nào ở trạng thái này.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="adm-table-foot">
              <span>Hiển thị {visible.length} / {list.length} đơn hàng</span>
              <span>Thanh toán khi nhận hàng (COD)</span>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

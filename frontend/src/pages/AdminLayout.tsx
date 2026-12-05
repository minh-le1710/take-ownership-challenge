import type { ReactNode, SVGProps } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAdminOrders } from '../api'
import { t } from '../labels'
import './Admin.css'

// Seller-Central style shell for the admin pages: dark top bar, white sidebar, content on the right.
// It does not render the store Header/Footer (no cart, no search).

function Icon({ children, ...props }: SVGProps<SVGSVGElement> & { children: ReactNode }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  )
}

const OverviewIcon = () => (
  <Icon>
    <rect x="3" y="3" width="7" height="9" rx="1.5" />
    <rect x="14" y="3" width="7" height="5" rx="1.5" />
    <rect x="14" y="12" width="7" height="9" rx="1.5" />
    <rect x="3" y="16" width="7" height="5" rx="1.5" />
  </Icon>
)
const BoxIcon = () => (
  <Icon>
    <path d="M21 8 12 3 3 8v8l9 5 9-5z" />
    <path d="m3 8 9 5 9-5" />
    <path d="M12 13v8" />
  </Icon>
)
const ReceiptIcon = () => (
  <Icon>
    <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
    <path d="M9 8h6" />
    <path d="M9 12h6" />
  </Icon>
)
const LayersIcon = () => (
  <Icon>
    <path d="m12 3 9 5-9 5-9-5z" />
    <path d="m3 13 9 5 9-5" />
  </Icon>
)
const GearIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1" />
  </Icon>
)
const ExternalIcon = () => (
  <Icon width={14} height={14}>
    <path d="M14 4h6v6" />
    <path d="M20 4 10 14" />
    <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </Icon>
)
const RefreshMark = () => (
  <Icon width={20} height={20} strokeWidth={2.25}>
    <path d="M21 12a9 9 0 0 1-15.4 6.4" />
    <path d="M3 12a9 9 0 0 1 15.4-6.4" />
    <path d="M18 2v4h-4" />
    <path d="M6 22v-4h4" />
  </Icon>
)

const navClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'adm-nav is-active' : 'adm-nav')

export default function AdminLayout() {
  const orders = useAdminOrders()
  const newOrders = (orders.data ?? []).filter((o) => o.status === 'new').length

  return (
    <div className="adm-shell">
      <header className="adm-topbar">
        <div className="adm-topbar-inner">
          <Link to="/admin" className="adm-brand">
            <span className="adm-brand-mark">
              <RefreshMark />
            </span>
            <span className="adm-brand-name">Take Ownership</span>
            <span className="adm-brand-pill">{t.admin}</span>
          </Link>
          <Link to="/" className="adm-topbar-link">
            Xem cửa hàng <ExternalIcon />
          </Link>
        </div>
      </header>

      <div className="adm-body">
        <aside className="adm-sidebar">
          <div className="adm-sidebar-title">{t.store}</div>
          <nav aria-label="Điều hướng quản trị" className="adm-nav-list">
            <span className="adm-nav is-disabled" aria-disabled="true" title="Chưa có">
              <OverviewIcon />
              Tổng quan
            </span>
            <NavLink to="/admin" end className={navClass}>
              <BoxIcon />
              {t.adminProducts}
            </NavLink>
            <NavLink to="/admin/orders" className={navClass}>
              <ReceiptIcon />
              <span className="adm-nav-grow">{t.adminOrders}</span>
              {newOrders > 0 && (
                <span className="adm-nav-count" aria-label={`${newOrders} đơn mới`}>
                  {newOrders}
                </span>
              )}
            </NavLink>
            <span className="adm-nav is-disabled" aria-disabled="true" title="Chưa có">
              <LayersIcon />
              Tồn kho
            </span>
            <span className="adm-nav is-disabled" aria-disabled="true" title="Chưa có">
              <GearIcon />
              Cài đặt
            </span>
          </nav>
          <div className="adm-sidebar-foot">Thanh toán khi nhận hàng (COD)</div>
        </aside>

        <main className="adm-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

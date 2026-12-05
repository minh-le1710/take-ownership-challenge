import { Link } from 'react-router-dom'
import { t } from '../labels'
import Logo, { Wordmark } from './Logo'

const COLUMNS: { title: string; links: { label: string; to: string }[] }[] = [
  {
    title: 'Về Take Ownership',
    links: [
      { label: 'Giới thiệu', to: '/#home-promise' },
      { label: 'Quy trình kiểm định', to: '/#home-grades' },
      { label: 'Tuyển dụng', to: '/#home-promise' },
    ],
  },
  {
    title: 'Mua sắm',
    links: [
      { label: 'Bảng hạng tình trạng', to: '/#home-grades' },
      { label: 'Chính sách pin', to: '/#home-grades' },
      { label: 'Bảo hành 12 tháng', to: '/#home-promise' },
    ],
  },
  {
    title: 'Hỗ trợ',
    links: [
      { label: 'Tra cứu đơn hàng', to: '/orders/lookup' },
      { label: 'Đổi trả 7 ngày', to: '/#home-promise' },
      { label: 'Liên hệ', to: '/#home-promise' },
    ],
  },
  {
    title: 'Thanh toán & Giao hàng',
    links: [
      { label: 'Thanh toán khi nhận hàng', to: '/checkout' },
      { label: 'Phí giao hàng', to: '/cart' },
      { label: 'Giao nhanh 2 giờ', to: '/#home-promise' },
    ],
  },
]

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

export default function Footer() {
  return (
    <footer className="ft" data-testid="site-footer">
      <button type="button" className="ft-top" onClick={scrollToTop}>
        Lên đầu trang
      </button>

      <div className="ft-main">
        <div className="ft-columns">
          {COLUMNS.map((col) => (
            <div className="ft-col" key={col.title}>
              <h3>{col.title}</h3>
              <ul>
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="ft-bottom">
        <Link to="/" className="ft-brand">
          <Logo size={30} />
          <Wordmark className="ft-wordmark" />
        </Link>
        <span className="ft-copy">© 2026 Take Ownership. Đồ công nghệ tân trang, kiểm định rõ ràng.</span>
        <a href="/images/CREDITS.md" target="_blank" rel="noreferrer" className="ft-credits">
          {t.photoCredits}
        </a>
      </div>
    </footer>
  )
}

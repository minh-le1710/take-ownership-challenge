import { Link } from 'react-router-dom'
import { HomeIcon, SearchIcon } from '../components/icons'
import { t } from '../labels'

export default function NotFound() {
  return (
    <div className="container nf-wrap">
      <section className="card nf-card">
        <span className="nf-icon" aria-hidden="true">
          <SearchIcon width={32} height={32} strokeWidth={1.75} />
        </span>
        <p className="nf-code num">404</p>
        <h1>{t.notFoundTitle}</h1>
        <p className="muted">
          Trang bạn tìm có thể đã bị đổi địa chỉ hoặc không còn tồn tại. Hãy quay về cửa hàng để xem các
          thiết bị đang bán.
        </p>
        <Link to="/" className="btn btn-yellow nf-btn">
          <HomeIcon width={18} height={18} />
          {t.backToStore}
        </Link>
      </section>
    </div>
  )
}

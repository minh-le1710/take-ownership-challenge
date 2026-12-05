import { Link } from 'react-router-dom'
import { CATEGORY_CODES, CATEGORY_LABELS, t } from '../labels'

const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="site-footer" data-testid="site-footer">
      <div className="footer-columns">
        <div className="footer-col">
          <span className="footer-brand">Take Ownership</span>
          <p className="muted">
            Thiết bị tân trang được kiểm tra kỹ. Ghi rõ tình trạng và pin cho từng máy.
          </p>
        </div>

        <div className="footer-col">
          <h3>{t.categoryLabel}</h3>
          <ul>
            {CATEGORY_CODES.map((code) => (
              <li key={code}>
                <Link to={`/?category=${code}`}>{CATEGORY_LABELS[code]}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h3>Chính sách</h3>
          <ul>
            <li><Link to="/">Về chúng tôi</Link></li>
            <li><Link to="/">Bảo hành</Link></li>
            <li><Link to="/">Cách mua hàng</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>Liên hệ</h3>
          <ul className="footer-contact">
            <li>123 Lê Lợi, Quận 1, TP.HCM</li>
            <li className="num">0901 234 567</li>
            <li>hello@takeownership.vn</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <span className="muted">© {YEAR} Take Ownership. Thiết bị tân trang, minh bạch tình trạng.</span>
        <a href="/images/CREDITS.md" target="_blank" rel="noreferrer" className="muted">
          {t.photoCredits}
        </a>
      </div>
    </footer>
  )
}

import { useState } from 'react'
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom'
import { useCart } from '../cart'
import { CATEGORY_CODES, CATEGORY_LABELS, t } from '../labels'
import { CartIcon, ChevronDownIcon, GlobeIcon, MenuIcon, PinIcon, SearchIcon } from './icons'
import Logo from './Logo'
import './layout.css'

export default function Header() {
  const { count } = useCart()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const urlQ = params.get('q') ?? ''
  const activeCategory = params.get('category') ?? ''
  const activeGrade = params.get('grade') ?? ''

  // The search box mirrors the URL: when q/category change (back button, a category link),
  // the fields follow. Adjusting state during render avoids an effect + extra paint.
  const [term, setTerm] = useState(urlQ)
  const [category, setCategory] = useState(activeCategory)
  const [synced, setSynced] = useState({ q: urlQ, category: activeCategory })
  if (synced.q !== urlQ || synced.category !== activeCategory) {
    setSynced({ q: urlQ, category: activeCategory })
    setTerm(urlQ)
    setCategory(activeCategory)
  }

  function search(e: React.FormEvent) {
    e.preventDefault()
    const next = new URLSearchParams()
    if (term.trim()) next.set('q', term.trim())
    if (category) next.set('category', category)
    navigate(next.toString() ? `/?${next.toString()}` : '/')
  }

  function categoryHref(code: string): string {
    return `/?category=${code}`
  }

  const onHome = !activeCategory && !activeGrade && !urlQ

  return (
    <header className="hd">
      <div className="hd-top">
        <div className="hd-brand">
          <Link to="/" className="hd-block hd-brand-link" data-testid="header-brand-link">
            <Logo size={32} />
            <span className="hd-wordmark">Take Ownership</span>
          </Link>
          <span className="hd-tagline" aria-hidden="true">
            đồ tân trang
          </span>
        </div>

        <div className="hd-block hd-static hd-deliver">
          <PinIcon className="hd-deliver-icon" strokeWidth={1.75} />
          <span className="hd-two-line">
            <span className="hd-small">Giao đến</span>
            <span className="hd-strong">Hà Nội</span>
          </span>
        </div>

        <form className="hd-search" onSubmit={search} role="search">
          <span className="hd-search-cat">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Tìm trong danh mục"
            >
              <option value="">Tất cả</option>
              {CATEGORY_CODES.map((code) => (
                <option key={code} value={code}>
                  {CATEGORY_LABELS[code]}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="hd-search-cat-chev" />
          </span>
          <input
            type="search"
            value={term}
            placeholder="Tìm laptop, điện thoại, máy tính bảng..."
            aria-label="Tìm sản phẩm"
            onChange={(e) => setTerm(e.target.value)}
            data-testid="header-search-input"
          />
          <button type="submit" className="hd-search-btn" aria-label="Tìm">
            <SearchIcon width={20} height={20} strokeWidth={1.75} />
          </button>
        </form>

        <div className="hd-block hd-static hd-lang">
          <GlobeIcon width={16} height={16} strokeWidth={1.75} />
          <span className="hd-strong">VI</span>
        </div>

        <Link to="/admin" className="hd-block hd-two-line hd-account">
          <span className="hd-small">Xin chào</span>
          <span className="hd-strong">
            Tài khoản &amp; Danh sách <ChevronDownIcon className="hd-chev" />
          </span>
        </Link>

        <Link to="/orders/lookup" className="hd-block hd-two-line hd-orders">
          <span className="hd-small">Đơn hàng</span>
          <span className="hd-strong">&amp; Trả hàng</span>
        </Link>

        <NavLink to="/cart" className="hd-block hd-cart" data-testid="header-cart-link">
          <span className="hd-cart-icon">
            <CartIcon width={30} height={30} strokeWidth={1.75} />
            <span className="hd-cart-count num" data-testid="header-cart-count">
              {count}
            </span>
          </span>
          <span className="hd-strong">{t.cart}</span>
        </NavLink>
      </div>

      <nav className="hd-nav" aria-label={t.categoryLabel}>
        <Link
          to="/"
          className={onHome ? 'hd-nav-link hd-nav-all is-active' : 'hd-nav-link hd-nav-all'}
          data-testid="header-cat-all"
        >
          <MenuIcon width={18} height={18} strokeWidth={1.75} />
          Tất cả
        </Link>
        {CATEGORY_CODES.map((code) => (
          <Link
            key={code}
            to={categoryHref(code)}
            className={activeCategory === code ? 'hd-nav-link is-active' : 'hd-nav-link'}
            data-testid="header-cat-link"
            data-category={code}
          >
            {CATEGORY_LABELS[code]}
          </Link>
        ))}
        <Link to="/?grade=A" className={activeGrade === 'A' ? 'hd-nav-link is-active' : 'hd-nav-link'}>
          Hạng A như mới
        </Link>
        <Link to="/?grade=B" className={activeGrade === 'B' ? 'hd-nav-link is-active' : 'hd-nav-link'}>
          Hạng B giá tốt
        </Link>
        <Link to="/?grade=Parts" className={activeGrade === 'Parts' ? 'hd-nav-link is-active' : 'hd-nav-link'}>
          Lấy linh kiện
        </Link>
        <Link to="/#home-grades" className="hd-nav-link">
          Bảng hạng tình trạng
        </Link>
        <NavLink to="/admin" className="hd-nav-link hd-nav-admin" data-testid="header-admin-link">
          {t.admin}
        </NavLink>
        <span className="hd-nav-promo">Miễn phí giao từ 500.000 ₫</span>
      </nav>
    </header>
  )
}
